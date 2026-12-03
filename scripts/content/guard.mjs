// Commit guard against third-party content (FR-87, FR-89; design D3, OD-3, S1-12, S1-13). Plain ESM,
// node built-ins plus the canonical erasable-TypeScript Land list (Node >=22.18), so the hook runs
// it directly. It protects against ACCIDENTAL
// disclosure (a force-added file, a copied PDF or image, a pasted passage, a dumped key); exact
// hashes and exact normalised word runs only — no fuzzy similarity or network. The owner-approved
// short-option exemption covers exact names from the canonical 16-Land list only.
//
// Rules, in order:
//   1. Path rules (case-insensitive): source PDFs, generated content and local files may never be
//      staged or tracked, whatever their content.                                   dataset-free, CI
//   2. Source PDF hash check: a blob whose SHA-256 equals a hash pinned in
//      docs/input/sources/README.md is a source PDF copy, under any name.            dataset-free, CI
//   3. Generated image hash check: a blob equal to a file in content/generated/images/.   local only
//   4. Text scan: 8-word runs of longer catalogue strings, whole 2–7-word strings of >= 20
//      normalised characters (OD-3); word-aligned, case-folded, quotes/dashes/escapes folded. local only
//   5. Answer-key leak: >= 20 "ID answer" pairs of which >= 90 % equal the generated key. local only
//
// Dataset states (S1-13): absent (no content/generated/) → rules 3–5 are skipped and the output says
// so; present → all rules run; corrupt or unreadable → the guard FAILS CLOSED ("content scan NOT RUN").
// Output names paths, rule names, question or image IDs and counts — never the matched text.
//
//   node scripts/content/guard.mjs     run as a pre-commit hook in the current repository
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { LAND_NAMES } from "../../lib/content/lands.ts";

/** @typedef {{ rule: string, test: (path: string) => boolean }} PathRule */
/** @typedef {{ path: string, rule: string }} PathViolation */
/** @typedef {{ path: string, questionId: string }} TextViolation */
/** @typedef {{ path: string, kind: "source-pdf" | "generated-image", key?: string }} HashViolation */
/** @typedef {{ path: string, pairs: number, agreeing: number }} AnswerKeyLeak */
/** @typedef {{ id: string, text?: string, options?: { text?: string, image?: { alt?: string } }[], image?: { alt?: string } }} CatalogueQuestion */
/** @typedef {{ id: string, correct: number }} AnswerEntry */
/** @typedef {{ path: string, data: Buffer }} Blob */

/** @type {PathRule[]} Matched on the lower-cased POSIX path (SEC-6). */
export const PATH_RULES = [
  { rule: "docs/input/sources/*.pdf", test: (p) => /^docs\/input\/sources\/.+\.pdf$/.test(p) },
  { rule: "content/generated/**", test: (p) => p.startsWith("content/generated/") },
  { rule: "content/local/**", test: (p) => p.startsWith("content/local/") },
];

/** Folders exempt from text/answer-key scans only; hash checks cover every blob. */
const SCAN_EXCLUDED = [/^docs\/input\/sources\//, /^content\/generated\//, /^content\/local\//, /^content\/fixture\//];
const BINARY = /\.(png|jpe?g|gif|webp|ico|pdf|woff2?|ttf|otf|webm|mp4|zip|gz)$/i;
const MAX_SCAN_BYTES = 5 * 1024 * 1024;
const BINARY_SNIFF_BYTES = 8 * 1024;
export const MIN_SCAN_LENGTH = 20;
const SHINGLE_WORDS = 8;
const MIN_PAIRS = 20;
const PAIR_WINDOW = 40;
export const DATASET_DIR = "content/generated";
export const DATASET = `${DATASET_DIR}/questions.json`;
const ANSWERS = `${DATASET_DIR}/answers.json`;
const IMAGES = `${DATASET_DIR}/images`;
const SOURCES_README = "docs/input/sources/README.md";
const SKIPPED_CHECKS = ["text scan", "answer-key check", "image-hash check"];

const toPosix = (p) => p.split("\\").join("/");
const inScope = (p) => !SCAN_EXCLUDED.some((re) => re.test(p.toLowerCase()));
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const firstLine = (e) => (e instanceof Error ? e.message : String(e)).split("\n")[0];

// ── rule 1: paths ──

/**
 * @param {string[]} paths repo-relative paths
 * @returns {PathViolation[]}
 */
export function findPathViolations(paths) {
  /** @type {PathViolation[]} */
  const out = [];
  for (const raw of paths) {
    const path = toPosix(raw);
    const hit = PATH_RULES.find((r) => r.test(path.toLowerCase()));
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

// ── normalisation (F6: identical to matchingKey in lib/content/normalize.ts; parity-tested) ──

/** Same as lib/content/normalize.ts matchingKey (duplicated: this file must stay plain ESM). */
export function normalize(s) {
  return String(s)
    .normalize("NFC")
    .replace(/[\u201e\u201c\u201d\u00ab\u00bb]/g, '"')
    .replace(/[\u201a\u2018\u2019\u2039\u203a]/g, "'")
    .replace(/[\u2010\u2011\u2013\u2014]/g, "-")
    .replace(/\u00ad/g, "")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Common escapes and HTML entities decoded, so a passage wrapped in a string literal still matches. */
function decodeEscapes(s) {
  return s
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\[nrt]/g, " ")
    .replace(/\\(["'\\/])/g, "$1")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

/** The text scan's word list: decoded, normalised, case-folded; every non-letter/digit separates words. */
export function scanWords(s) {
  return normalize(decodeEscapes(String(s)))
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

// ── rule 4: text scan ──

const EXACT_LAND_NAMES = new Set(LAND_NAMES.map((name) => normalize(name).toLowerCase()));

/**
 * Keys per window length: 8-word shingles of strings with >= 8 words, whole 2–7-word strings; each key
 * at least 20 normalised characters (OD-3). A single word is never a key.
 * @param {CatalogueQuestion[]} catalogue
 * @returns {Map<number, Map<string, string>>} window length → key → question ID
 */
function buildKeys(catalogue) {
  /** @type {Map<number, Map<string, string>>} */
  const keys = new Map();
  const put = (n, key, id) => {
    if (key.length < MIN_SCAN_LENGTH) return;
    const m = keys.get(n) ?? new Map();
    if (!m.has(key)) m.set(key, id);
    keys.set(n, m);
  };
  const add = (text, id, option = false) => {
    if (typeof text !== "string") return;
    const words = scanWords(text);
    if (words.length >= SHINGLE_WORDS) {
      for (let i = 0; i + SHINGLE_WORDS <= words.length; i++) put(SHINGLE_WORDS, words.slice(i, i + SHINGLE_WORDS).join(" "), id);
    } else if (words.length >= 2) {
      // Approved by the owner: a Land's exact name is public vocabulary, not a copied passage.
      // Keep this scoped to short options; questions, alts and longer passages stay protected.
      if (option && EXACT_LAND_NAMES.has(normalize(text).toLowerCase())) return;
      put(words.length, words.join(" "), id);
    }
  };
  for (const q of Array.isArray(catalogue) ? catalogue : []) {
    if (!q || typeof q.id !== "string") continue;
    add(q.text, q.id);
    if (q.image) add(q.image.alt, q.id);
    for (const o of Array.isArray(q.options) ? q.options : []) {
      add(o?.text, q.id, true);
      if (o?.image) add(o.image.alt, q.id);
    }
  }
  return keys;
}

/**
 * @param {{ path: string, content: string }[]} files
 * @param {CatalogueQuestion[]} catalogue the parsed content/generated/questions.json
 * @returns {TextViolation[]} path and question ID only — never the matched text
 */
export function findTextViolations(files, catalogue) {
  const keys = buildKeys(catalogue);
  /** @type {TextViolation[]} */
  const out = [];
  if (keys.size === 0) return out;
  for (const f of files) {
    const words = scanWords(f.content);
    const ids = new Set();
    for (const [n, m] of keys) {
      for (let i = 0; i + n <= words.length; i++) {
        const id = m.get(words.slice(i, i + n).join(" "));
        if (id) ids.add(id);
      }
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

// ── rule 5: answer-key leak ──

const ID_TOKEN = /(?<![A-Za-z0-9])(G-[0-9]{3}|[A-Z]{2}-[0-9]{2})(?![0-9])/g;
const ANSWER_TOKEN = /(?<![\p{L}\p{N}])([A-D]|[0-3])(?![\p{L}\p{N}])/u;

/**
 * A pair is a question ID token followed, within 40 characters and before the next ID token, by a standalone
 * answer token A–D or 0–3 (A=0 … D=3); counted once per distinct ID. A file is flagged with >= 20 pairs of
 * which >= 90 % equal the key.
 * @param {{ path: string, content: string }[]} files
 * @param {AnswerEntry[]} answers the parsed content/generated/answers.json
 * @returns {AnswerKeyLeak[]} path and counts only
 */
export function findAnswerKeyLeaks(files, answers) {
  const key = new Map((Array.isArray(answers) ? answers : []).filter((a) => a && typeof a.id === "string").map((a) => [a.id, a.correct]));
  /** @type {AnswerKeyLeak[]} */
  const out = [];
  if (key.size === 0) return out;
  for (const f of files) {
    const tokens = [...f.content.matchAll(ID_TOKEN)];
    /** @type {Map<string, number>} */
    const pairs = new Map();
    tokens.forEach((t, i) => {
      const id = t[1];
      if (!key.has(id) || pairs.has(id)) return;
      const from = (t.index ?? 0) + t[0].length;
      const next = i + 1 < tokens.length ? (tokens[i + 1].index ?? f.content.length) : f.content.length;
      const m = ANSWER_TOKEN.exec(f.content.slice(from, Math.min(next, from + PAIR_WINDOW)));
      if (m) pairs.set(id, /[A-D]/.test(m[1]) ? "ABCD".indexOf(m[1]) : Number(m[1]));
    });
    const agreeing = [...pairs].filter(([id, v]) => key.get(id) === v).length;
    if (pairs.size >= MIN_PAIRS && agreeing * 10 >= pairs.size * 9) out.push({ path: toPosix(f.path), pairs: pairs.size, agreeing });
  }
  return out;
}

/** @param {AnswerKeyLeak[]} leaks */
export function formatAnswerKeyLeaks(leaks) {
  return [
    `content guard: ${leaks.length} file(s) look like a copy of the answer key (FR-87; IDs and answers are not shown):`,
    ...leaks.map((l) => `  ${l.path}   (${l.pairs} question/answer pairs, ${l.agreeing} equal to the generated key)`),
    "Remove the copied answer key; tests use the synthetic fixture's key.",
  ].join("\n");
}

// ── rules 2 and 3: hashes ──

/** The SHA-256 values pinned in docs/input/sources/README.md, or null when the README is absent. */
export function sourcePdfHashes(cwd) {
  const p = join(cwd, SOURCES_README);
  if (!existsSync(p)) return null;
  return new Set([...readFileSync(p, "utf8").matchAll(/\|\s*sha256\s*\|\s*`([0-9a-fA-F]{64})`/g)].map((m) => m[1].toLowerCase()));
}

/**
 * @param {Blob[]} blobs
 * @param {Set<string> | null} pdfHashes
 * @param {Map<string, string> | null} imageHashes sha256 → image key
 * @returns {HashViolation[]}
 */
export function findHashViolations(blobs, pdfHashes, imageHashes) {
  /** @type {HashViolation[]} */
  const out = [];
  for (const b of blobs) {
    const h = sha256(b.data);
    if (pdfHashes?.has(h)) out.push({ path: b.path, kind: "source-pdf" });
    else if (imageHashes?.has(h)) out.push({ path: b.path, kind: "generated-image", key: imageHashes.get(h) });
  }
  return out;
}

/** @param {HashViolation[]} violations */
export function formatHashViolations(violations) {
  return [
    `content guard: ${violations.length} file(s) are byte-for-byte copies of protected content (FR-87):`,
    ...violations.map((v) => (v.kind === "source-pdf" ? `  ${v.path}   (copy of a source PDF)` : `  ${v.path}   (copy of the generated image ${v.key})`)),
    "Remove the copies; source PDFs and generated images stay local and git-ignored.",
  ].join("\n");
}

// ── dataset state (S1-13) ──

/**
 * @param {string} cwd
 * @returns {{ state: "absent" } | { state: "corrupt", path: string, reason: string } |
 *   { state: "present", catalogue: CatalogueQuestion[], answers: AnswerEntry[], imageHashes: Map<string, string> }}
 */
export function loadDataset(cwd) {
  const dir = join(cwd, DATASET_DIR);
  if (!existsSync(dir)) return { state: "absent" };
  const corrupt = (path, reason) => ({ state: /** @type {const} */ ("corrupt"), path, reason });
  try {
    if (!statSync(dir).isDirectory()) return corrupt(DATASET_DIR, "not a directory");
  } catch (e) {
    return corrupt(DATASET_DIR, firstLine(e));
  }
  const readArray = (rel) => {
    const p = join(cwd, rel);
    if (!existsSync(p)) return { error: "missing" };
    try {
      const v = JSON.parse(readFileSync(p, "utf8"));
      return Array.isArray(v) ? { value: v } : { error: "not a JSON array" };
    } catch (e) {
      return { error: e instanceof SyntaxError ? "not valid JSON" : firstLine(e) };
    }
  };
  const q = readArray(DATASET);
  if (q.error) return corrupt(DATASET, q.error);
  const a = readArray(ANSWERS);
  if (a.error) return corrupt(ANSWERS, a.error);
  /** @type {Map<string, string>} */
  const imageHashes = new Map();
  try {
    for (const name of readdirSync(join(cwd, IMAGES))) {
      if (name.startsWith(".")) continue;
      const p = join(cwd, IMAGES, name);
      if (statSync(p).isFile()) imageHashes.set(sha256(readFileSync(p)), name.replace(/\.png$/i, ""));
    }
  } catch (e) {
    return corrupt(IMAGES, /** @type {{ code?: string }} */ (e).code === "ENOTDIR" ? "not a directory" : firstLine(e));
  }
  return { state: "present", catalogue: q.value, answers: a.value, imageHashes };
}

// ── shared scan over a set of blobs ──

/**
 * Splits blobs into text-scannable files and visibly skipped ones (SEC-5).
 * @param {Blob[]} blobs
 */
function textFiles(blobs) {
  /** @type {{ path: string, content: string }[]} */
  const files = [];
  /** @type {{ path: string, reason: string }[]} */
  const skipped = [];
  for (const b of blobs) {
    if (b.data.length > MAX_SCAN_BYTES) skipped.push({ path: b.path, reason: "too large" });
    else if (BINARY.test(b.path) || b.data.subarray(0, BINARY_SNIFF_BYTES).includes(0)) skipped.push({ path: b.path, reason: "binary" });
    else files.push({ path: b.path, content: b.data.toString("utf8") });
  }
  return { files, skipped };
}

/**
 * Runs rules 2–5 over the given blobs and reports through log/fail.
 * @param {{ cwd: string, blobs: Blob[], what: string, log: (l: string) => void, fail: (l: string) => void }} o
 */
function scanBlobs({ cwd, blobs, what, log, fail }) {
  const pdfHashes = sourcePdfHashes(cwd);
  if (!pdfHashes) log(`source PDF hash check skipped: ${SOURCES_README} not found`);
  const ds = loadDataset(cwd);
  const imageHashes = ds.state === "present" ? ds.imageHashes : null;
  const hashViolations = findHashViolations(blobs, pdfHashes, imageHashes);
  if (pdfHashes) log(`source PDF hash check ran over ${blobs.length} ${what} file(s): ${hashViolations.filter((v) => v.kind === "source-pdf").length} copy(ies)`);
  if (hashViolations.length) fail(formatHashViolations(hashViolations));

  /** @type {TextViolation[]} */
  let textViolations = [];
  /** @type {AnswerKeyLeak[]} */
  let answerKeyLeaks = [];
  /** @type {"run" | "skipped" | "not-run"} */
  let textScan;
  if (ds.state === "absent") {
    for (const check of SKIPPED_CHECKS) log(`${check} skipped: no local dataset (${DATASET_DIR}/ does not exist)`);
    textScan = "skipped";
  } else if (ds.state === "corrupt") {
    fail(`content guard: content scan NOT RUN: local dataset unreadable (${ds.path}: ${ds.reason}). Repair it with \`npm run content:ingest\` or remove ${DATASET_DIR}/; refusing to pass unchecked.`);
    textScan = "not-run";
  } else {
    log(`image-hash check ran over ${blobs.length} ${what} file(s): ${hashViolations.filter((v) => v.kind === "generated-image").length} copy(ies)`);
    const { files, skipped } = textFiles(blobs.filter((b) => inScope(b.path)));
    for (const s of skipped) log(`  skipped (${s.reason}): ${s.path}`);
    textViolations = findTextViolations(files, ds.catalogue);
    answerKeyLeaks = findAnswerKeyLeaks(files, ds.answers);
    log(`text scan and answer-key check ran: ${files.length} ${what} file(s) scanned, ${skipped.length} skipped (binary or too large), ${textViolations.length + answerKeyLeaks.length} violation(s)`);
    if (textViolations.length) fail(formatTextViolations(textViolations));
    if (answerKeyLeaks.length) fail(formatAnswerKeyLeaks(answerKeyLeaks));
    textScan = "run";
  }
  return { hashViolations, textViolations, answerKeyLeaks, textScan };
}

const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });

/**
 * The CI repository check (tests/content/repo-guard.test.ts): rules 1–2 over every tracked path and file;
 * rules 3–5 when a local dataset exists.
 * @param {{ cwd: string, log: (line: string) => void }} opts
 */
export function runRepoCheck({ cwd, log }) {
  const tracked = git(cwd, ["ls-files", "-z"]).split("\0").filter(Boolean);
  const violations = findPathViolations(tracked);
  log(`path rules ran over ${tracked.length} tracked path(s): ${violations.length} violation(s)`);
  if (violations.length) log(formatPathViolations(violations));
  /** @type {Blob[]} */
  const blobs = [];
  for (const path of tracked) {
    const abs = join(cwd, path);
    try {
      if (existsSync(abs) && statSync(abs).isFile()) blobs.push({ path, data: readFileSync(abs) });
    } catch (e) {
      log(`content check: ${path} could not be read and was not checked (${firstLine(e)})`);
    }
  }
  const r = scanBlobs({ cwd, blobs, what: "tracked", log, fail: log });
  return { violations, ...r };
}

/**
 * The pre-commit guard: path rules on the staged paths, rules 2–5 on the staged blobs.
 * @param {{ cwd?: string, log?: (line: string) => void, error?: (line: string) => void }} [opts]
 * @returns {number} exit code
 */
export function runPreCommitGuard(opts = {}) {
  const cwd = opts.cwd ?? process.cwd();
  const log = opts.log ?? ((l) => console.log(l));
  const error = opts.error ?? ((l) => console.error(l));
  const prefixed = (l) => log(l.startsWith("content guard:") || l.startsWith("  ") ? l : `content guard: ${l}`);
  let staged;
  try {
    staged = git(cwd, ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"]).split("\0").filter(Boolean);
  } catch (e) {
    error(`content guard: could not list the staged files (${firstLine(e)}); refusing to commit unchecked.`);
    return 1;
  }
  let code = 0;
  const fail = (l) => {
    error(l);
    code = 1;
  };
  const violations = findPathViolations(staged);
  prefixed(`path rules ran over ${staged.length} staged path(s): ${violations.length} violation(s)`);
  if (violations.length) fail(formatPathViolations(violations));
  /** @type {Blob[]} */
  const blobs = [];
  for (const path of staged) {
    try {
      blobs.push({ path, data: execFileSync("git", ["show", `:${path}`], { cwd, maxBuffer: 256 * 1024 * 1024 }) });
    } catch (e) {
      fail(`content guard: could not read the staged ${path} (${firstLine(e)}); refusing to commit unchecked.`);
    }
  }
  scanBlobs({ cwd, blobs, what: "staged", log: prefixed, fail });
  if (code === 0) log(`content guard: ${staged.length} staged path(s) checked: no protected content`);
  return code;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = runPreCommitGuard();
}
