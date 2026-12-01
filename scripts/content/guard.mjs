// Commit guard against third-party content (FR-87, FR-89; design D3, OD-3). Plain ESM, node
// built-ins only, so the git hook can run it directly.
//
// - Path rules: source PDFs, generated content and local files may never be staged or tracked,
//   whatever their content.
// - Text scan (local only, when content/generated/questions.json is readable): staged or tracked
//   files outside the content folders must not contain a catalogue string (question, option or image
//   description) of >= 20 normalised characters. Output names the path and the question ID, never
//   the matched text.
//
//   node scripts/content/guard.mjs     run as a pre-commit hook in the current repository
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

/** @typedef {{ rule: string, test: (path: string) => boolean }} PathRule */
/** @typedef {{ path: string, rule: string }} PathViolation */
/** @typedef {{ path: string, questionId: string }} TextViolation */
/** @typedef {{ id: string, text?: string, options?: { text?: string, image?: { alt?: string } }[], image?: { alt?: string } }} CatalogueQuestion */

/** @type {PathRule[]} */
export const PATH_RULES = [
  { rule: "docs/input/sources/*.pdf", test: (p) => /^docs\/input\/sources\/.+\.pdf$/i.test(p) },
  { rule: "content/generated/**", test: (p) => p.startsWith("content/generated/") },
  { rule: "content/local/**", test: (p) => p.startsWith("content/local/") },
];

/** Folders whose files are never text-scanned (they are blocked by path or are synthetic). */
const SCAN_EXCLUDED = [/^docs\/input\/sources\//, /^content\/generated\//, /^content\/local\//, /^content\/fixture\//];
const BINARY = /\.(png|jpe?g|gif|webp|ico|pdf|woff2?|ttf|otf|webm|mp4|zip|gz)$/i;
const MAX_SCAN_BYTES = 5 * 1024 * 1024;
export const MIN_SCAN_LENGTH = 20;
export const DATASET = "content/generated/questions.json";

const toPosix = (p) => p.split("\\").join("/");

/**
 * @param {string[]} paths repo-relative paths
 * @returns {PathViolation[]}
 */
export function findPathViolations(paths) {
  /** @type {PathViolation[]} */
  const out = [];
  for (const raw of paths) {
    const path = toPosix(raw);
    const hit = PATH_RULES.find((r) => r.test(path));
    if (hit) out.push({ path, rule: hit.rule });
  }
  return out;
}

/** @param {PathViolation[]} violations */
export function formatPathViolations(violations) {
  if (!violations.length) return "content guard: no protected path is staged or tracked.";
  return [
    `content guard: ${violations.length} protected path(s) must never be committed (FR-87):`,
    ...violations.map((v) => `  ${v.path}   (rule ${v.rule})`),
    "Remove them from the index with `git rm --cached <path>` (or `git reset <path>` before a commit); they stay on disk, git-ignored.",
  ].join("\n");
}

/** Same normalisation as lib/content/normalize.ts (duplicated: this file must stay plain ESM). */
export function normalize(s) {
  return String(s)
    .replace(/\u00ad/g, "")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Index of the catalogue strings (>= 20 normalised characters) by their 20-character prefix.
 * @param {CatalogueQuestion[]} catalogue
 */
function buildIndex(catalogue) {
  /** @type {Map<string, { text: string, id: string }[]>} */
  const index = new Map();
  const add = (text, id) => {
    const t = normalize(text ?? "");
    if (t.length < MIN_SCAN_LENGTH) return;
    const key = t.slice(0, MIN_SCAN_LENGTH);
    const list = index.get(key) ?? [];
    if (!list.some((e) => e.text === t && e.id === id)) list.push({ text: t, id });
    index.set(key, list);
  };
  for (const q of Array.isArray(catalogue) ? catalogue : []) {
    if (!q || typeof q.id !== "string") continue;
    add(q.text, q.id);
    if (q.image) add(q.image.alt, q.id);
    for (const o of Array.isArray(q.options) ? q.options : []) {
      add(o?.text, q.id);
      if (o?.image) add(o.image.alt, q.id);
    }
  }
  return index;
}

/**
 * @param {{ path: string, content: string }[]} files
 * @param {CatalogueQuestion[]} catalogue the parsed content/generated/questions.json
 * @returns {TextViolation[]} path and question ID only — never the matched text
 */
export function findTextViolations(files, catalogue) {
  const index = buildIndex(catalogue);
  /** @type {TextViolation[]} */
  const out = [];
  if (index.size === 0) return out;
  for (const f of files) {
    const text = normalize(f.content);
    const ids = new Set();
    for (let i = 0; i + MIN_SCAN_LENGTH <= text.length; i++) {
      const candidates = index.get(text.slice(i, i + MIN_SCAN_LENGTH));
      if (!candidates) continue;
      for (const c of candidates) if (!ids.has(c.id) && text.startsWith(c.text, i)) ids.add(c.id);
    }
    for (const id of ids) out.push({ path: toPosix(f.path), questionId: id });
  }
  return out;
}

/** @param {TextViolation[]} violations */
export function formatTextViolations(violations) {
  return [
    `content guard: ${violations.length} file(s) contain catalogue text (FR-87; the text is not shown):`,
    ...violations.map((v) => `  ${v.path}   (text of question ${v.questionId})`),
    "Remove the copied catalogue text; use question IDs or the synthetic fixture instead.",
  ].join("\n");
}

/**
 * Loads the local dataset for the text scan.
 * @param {string} cwd
 * @returns {{ state: "skipped" } | { state: "not-run", reason: string } | { state: "run", catalogue: CatalogueQuestion[] }}
 */
export function loadCatalogue(cwd) {
  const p = join(cwd, DATASET);
  if (!existsSync(p)) return { state: "skipped" };
  try {
    const value = JSON.parse(readFileSync(p, "utf8"));
    if (!Array.isArray(value)) return { state: "not-run", reason: `${DATASET} is not a question array` };
    return { state: "run", catalogue: value };
  } catch (e) {
    return { state: "not-run", reason: `${DATASET} is not readable (${e instanceof Error ? e.message.split("\n")[0] : String(e)})` };
  }
}

const scannable = (p) => !SCAN_EXCLUDED.some((re) => re.test(p)) && !BINARY.test(p);
const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });

/**
 * The CI repository check (tests/content/repo-guard.test.ts): path rules over `git ls-files`, plus
 * the text scan of the tracked files when a local dataset exists.
 * @param {{ cwd: string, log: (line: string) => void }} opts
 */
export function runRepoCheck({ cwd, log }) {
  const tracked = git(cwd, ["ls-files", "-z"]).split("\0").filter(Boolean);
  const violations = findPathViolations(tracked);
  if (violations.length) log(formatPathViolations(violations));
  const ds = loadCatalogue(cwd);
  /** @type {TextViolation[]} */
  let textViolations = [];
  /** @type {"run" | "skipped" | "not-run"} */
  let textScan;
  if (ds.state === "skipped") {
    log("text scan skipped: no local dataset");
    textScan = "skipped";
  } else if (ds.state === "not-run") {
    log(`text scan NOT RUN: ${ds.reason}`);
    textScan = "not-run";
  } else {
    const files = [];
    for (const path of tracked.filter(scannable)) {
      const abs = join(cwd, path);
      try {
        if (!existsSync(abs) || statSync(abs).size > MAX_SCAN_BYTES) continue;
        const buf = readFileSync(abs);
        if (buf.includes(0)) continue; // binary
        files.push({ path, content: buf.toString("utf8") });
      } catch {
        log(`text scan: ${path} could not be read and was not scanned`);
      }
    }
    textViolations = findTextViolations(files, ds.catalogue);
    log(`text scan run: ${files.length} tracked file(s) scanned, ${textViolations.length} violation(s)`);
    if (textViolations.length) log(formatTextViolations(textViolations));
    textScan = "run";
  }
  return { violations, textViolations, textScan };
}

/**
 * The pre-commit guard: path rules on the staged paths, plus the text scan of the staged blobs.
 * @param {{ cwd?: string, log?: (line: string) => void, error?: (line: string) => void }} [opts]
 * @returns {number} exit code
 */
export function runPreCommitGuard(opts = {}) {
  const cwd = opts.cwd ?? process.cwd();
  const log = opts.log ?? ((l) => console.log(l));
  const error = opts.error ?? ((l) => console.error(l));
  let staged;
  try {
    staged = git(cwd, ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"]).split("\0").filter(Boolean);
  } catch (e) {
    error(`content guard: could not list the staged files (${e instanceof Error ? e.message.split("\n")[0] : String(e)}); refusing to commit unchecked.`);
    return 1;
  }
  let code = 0;
  const violations = findPathViolations(staged);
  if (violations.length) {
    error(formatPathViolations(violations));
    code = 1;
  }
  const ds = loadCatalogue(cwd);
  if (ds.state === "skipped") log("content guard: text scan skipped: no local dataset");
  else if (ds.state === "not-run") log(`content guard: text scan NOT RUN: ${ds.reason}`);
  else {
    const files = [];
    for (const path of staged.filter(scannable)) {
      try {
        const buf = execFileSync("git", ["show", `:${path}`], { cwd, maxBuffer: 256 * 1024 * 1024 });
        if (buf.length > MAX_SCAN_BYTES || buf.includes(0)) continue;
        files.push({ path, content: buf.toString("utf8") });
      } catch {
        error(`content guard: could not read the staged ${path}; refusing to commit unchecked.`);
        code = 1;
      }
    }
    const textViolations = findTextViolations(files, ds.catalogue);
    if (textViolations.length) {
      error(formatTextViolations(textViolations));
      code = 1;
    } else log(`content guard: text scan run over ${files.length} staged file(s): clean`);
  }
  if (code === 0) log(`content guard: ${staged.length} staged path(s) checked: no protected content`);
  return code;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = runPreCommitGuard();
}
