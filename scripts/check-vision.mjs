// PROJECT ADDITION (PD-6, owner-approved 2026-12-01): the vision-verify mechanism for G3.
//
//   node scripts/check-vision.mjs                     → verify docs/qa/vision-report.json
//   node scripts/check-vision.mjs --digest <path>...  → print the implementation digest of paths
//   node scripts/check-vision.mjs --fixture-digest    → print the synthetic-fixture digest
//
// MVP requirements that declare `vision-verify` in their Verification cell (docs/requirements.md)
// need a screenshot verdict from a fresh `vision-judge`. This check makes that evidence trustworthy:
//
//   1. DECLARATIONS fail closed — a requirements row mentioning vision-verify that does not parse
//      as `| ID | MVP|Future | … | verify: … |` FAILS [declaration].
//   2. SCHEDULE — every declared requirement is listed once in the plan's vision schedule
//      (<!-- vision-schedule:start/end -->) with non-empty slice numbers that exist in the plan's
//      slice table (<!-- slice-table:start/end -->); otherwise FAIL [unscheduled]. Duplicate or
//      malformed slice-table rows, and archived add-* changes missing from it, FAIL [plan].
//   3. DUE — evidence is due for (requirement, slice) once that slice is archived; a missing,
//      valid, met entry for that pair is NOT-EARNED [missing-evidence].
//   4. CURRENT SCREENSHOT — the screenshot is a regular, non-symlinked file inside
//      docs/qa/vision/ whose sha256 equals both screenshotSha256 and the judge's own
//      verdict.screenshotSha256 (the image the judge actually saw) [screenshot-mismatch].
//   5. CURRENT IMPLEMENTATION — declared sources must be repo-relative product paths that exist,
//      contain files and no symlinks [binding]; implementationDigest must equal the digest of the
//      WHOLE product tree (app, src, lib, components, messages, theme), else NOT-EARNED
//      [stale-implementation] — the tree also includes public/, render-affecting root config and the
//      dependency manifests (package.json, package-lock.json).
//   8. SHARED LIVE RESULT — `--json` prints the same verdict as JSON with a per-requirement live
//      status (pass | not-due | not-earned) plus global failures. check-acceptance-methods
//      --mode=artifact (G4/G6/G7 via gate-status) uses it for vision-verify instead of trusting the
//      report's top-level "met", so every gate rejects stale evidence the same way.
//      Any code change stales every verdict — re-capture and re-judge.
//   6. SYNTHETIC DATA ONLY (A-35) — dataset is "synthetic-fixture" [a35-dataset]; content/fixture
//      is a directory with files [a35-fixture] whose digest equals fixtureDigest [stale-fixture];
//      screenshots live inside docs/qa/vision/ with no `..`, absolute path or symlink
//      [a35-location]; every file there except README.md/.gitkeep must be a referenced screenshot
//      [a35-unreferenced].
//   7. VERDICT — met and readable both true [verdict]; the top-level "met" (read by
//      check-acceptance-methods --mode=artifact) must equal "every entry statically valid" (no
//      FAIL-level finding) [consistency]. Freshness (stale-*) is judged live here as NOT-EARNED, and
//      this check runs in the qa-verify battery, so a stale-but-met report never yields an overall Pass.
//
// Three-valued, never a vacuous pass: FAIL > NOT-EARNED > PASS. With product code and nothing due
// the result is NOT-EARNED [no-evidence-due]; SKIP-pending only before any product code exists.
// Exit 0 only for PASS / SKIP-pending. Unexpected I/O errors become tagged FAILs, never a crash.
// Digest rule (also printed by --digest for capture tooling): sha256 over the sorted lines
// "<repo-relative path>\0<sha256(file)>\n" of every file under the paths (node_modules/.git skipped).
// Regression: tests/check-vision.test.mjs. Gate-bearing (scripts/check-*): integrity-locked.
import { existsSync, readFileSync, readdirSync, lstatSync, realpathSync } from "node:fs";
import { join, resolve, relative, isAbsolute, sep } from "node:path";
import { createHash } from "node:crypto";

// Fail closed, never crash silently: any unexpected error becomes a tagged FAIL with a Result line.
process.on("uncaughtException", (err) => {
  console.log(`FAIL       [io] unexpected error: ${err.code ?? ""} ${err.message}`);
  console.log("Result: FAIL");
  process.exit(1);
});
const root = process.cwd();
const REPORT = "docs/qa/vision-report.json";
const VISION_DIR = "docs/qa/vision";
const FIXTURE = "content/fixture";
const DATASET = "synthetic-fixture";
const ALLOWED_IN_VISION_DIR = new Set([`${VISION_DIR}/README.md`]); // top-level README only
// The implementation a verdict is bound to: ALL product code, static assets, render-affecting config and the theme, whatever
// sources an entry declares (a declared source set could omit the screen's own route). Any code
// change therefore makes every verdict stale until re-captured and re-judged — strict on purpose.
const PRODUCT_TREE = [
  "app", "src", "lib", "components", "messages", "public", "design/klar/klar-theme.css",
  // dependency manifests: a changed dependency is a changed implementation (PR #2 review)
  "package.json", "package-lock.json",
  // render-affecting root config (only those that exist are folded in)
  "next.config.ts", "next.config.mjs", "next.config.js", "postcss.config.mjs", "postcss.config.js",
  "tailwind.config.ts", "tailwind.config.js", "tsconfig.json",
];
const PRODUCT_PREFIXES = ["app", "src", "lib", "components", "messages"];
const SKIP_DIRS = new Set(["node_modules", ".git"]);

const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const read = (rel) => (existsSync(join(root, rel)) ? readFileSync(join(root, rel), "utf8") : null);
const norm = (p) => String(p).split("\\").join("/");

// Repo-relative, inside the repo, not the root; returns the normalised relative path or null.
function safeRel(p) {
  const s = norm(p).trim();
  if (!s || isAbsolute(s) || /^[A-Za-z]:/.test(s)) return null;
  const rel = relative(root, resolve(root, s));
  if (!rel || rel.startsWith("..") || isAbsolute(rel)) return null;
  if (s.split("/").includes("..")) return null;
  return rel.split(sep).join("/");
}
const fileHash = new Map();
const hashFile = (rel) => {
  if (!fileHash.has(rel)) fileHash.set(rel, sha(readFileSync(join(root, rel))));
  return fileHash.get(rel);
};
// Files under a path; symlinks are never followed and are reported in `symlinks`.
function scan(rel) {
  const files = [];
  const symlinks = [];
  const walk = (r) => {
    const abs = join(root, r);
    let st;
    try {
      st = lstatSync(abs);
    } catch {
      return;
    }
    if (st.isSymbolicLink()) symlinks.push(norm(r));
    else if (st.isDirectory()) {
      for (const e of readdirSync(abs)) if (!SKIP_DIRS.has(e)) walk(join(r, e));
    } else if (st.isFile()) files.push(norm(r));
  };
  walk(rel);
  return { files, symlinks };
}
const filesUnder = (rel) => scan(rel).files;
const productTreeExisting = () => PRODUCT_TREE.filter((b) => filesUnder(b).length > 0);
const productSymlinks = () => PRODUCT_TREE.flatMap((b) => scan(b).symlinks);
const isProductPath = (rel) => PRODUCT_PREFIXES.some((p) => rel === p || rel.startsWith(`${p}/`));
// Source problems: not repo-relative/inside, missing/empty, containing a symlink.
function sourceProblems(srcs) {
  const probs = [];
  for (const raw of srcs) {
    const rel = safeRel(raw);
    if (!rel) probs.push(`${JSON.stringify(raw)} is not a repo-relative path inside the repo (and not the root)`);
    else {
      const { files, symlinks } = scan(rel);
      if (symlinks.length) probs.push(`${rel} contains symlink(s) ${symlinks.slice(0, 3).join(", ")} (code behind a symlink would escape the digest)`);
      else if (!files.length) probs.push(`${rel} does not exist or contains no files`);
    }
  }
  if (!probs.length && !srcs.some((r) => isProductPath(safeRel(r)))) probs.push(`no source is product code (${PRODUCT_PREFIXES.join("/, ")}/) — the verdict must be bound to the code that renders the screen`);
  return probs;
}
// Sources are validated and recorded (they document what the screen is), but the digest always covers the whole product tree.
const implementationDigest = () => digestOf(productTreeExisting());
const digestCache = new Map();
function digestOf(paths) {
  const key = [...paths].sort().join("\n");
  if (!digestCache.has(key)) {
    const files = [...new Set(paths.flatMap((p) => filesUnder(p)))].sort();
    digestCache.set(key, sha(files.map((f) => `${f}\0${hashFile(f)}\n`).join("")));
  }
  return digestCache.get(key);
}

// ---------- helper modes ----------
const argv = process.argv.slice(2);
if (argv[0] === "--fixture-digest") {
  const { files, symlinks } = scan(FIXTURE);
  if (!files.length || symlinks.length) {
    console.error(`${FIXTURE} is missing, empty or contains symlinks`);
    process.exit(2);
  }
  console.log(digestOf([FIXTURE]));
  process.exit(0);
}
if (argv[0] === "--digest") {
  // implementation digest (whole product tree; the given sources are validated) — the same rule the check applies
  const srcs = argv.slice(1);
  const probs = srcs.length ? sourceProblems(srcs) : ["no paths given"];
  if (probs.length) {
    console.error(`cannot digest: ${probs.join("; ")}`);
    process.exit(2);
  }
  const links = productSymlinks();
  if (links.length) {
    console.error(`cannot digest: product code contains symlink(s) ${links.slice(0, 3).join(", ")}`);
    process.exit(2);
  }
  console.log(implementationDigest());
  process.exit(0);
}

const findings = []; // { level, tag, msg }
const add = (level, tag, msg) => findings.push({ level, tag, msg });

// ---------- 1. declared requirements (fail closed) ----------
// Any table row mentioning vision-verify (any case) must parse cleanly: optional **/_ around the id,
// a phase of MVP|Future, a final "verify:" cell whose comma-separated tokens include exactly
// "vision-verify". Anything else FAILS [declaration] — a row is never silently dropped.
const declared = [];
const declaredAll = [];
for (const rawLine of (read("docs/requirements.md") ?? "").split("\n")) {
  if (!/vision-verify/i.test(rawLine)) continue;
  const line = rawLine;
  if (!/^\|/.test(line)) {
    // a TABLE ROW hidden behind a blockquote, list marker or indentation never counts silently;
    // prose (e.g. an assumption bullet citing an id) is not a declaration and is ignored
    const stripped = line.replace(/^\s*(?:>\s*)*(?:[-*+]\s+|\d+\.\s+)?/, "");
    if (/^\|/.test(stripped)) add("FAIL", "[declaration]", `vision-verify table row is not a plain table row (blockquote/list/indented): ${line.trim().slice(0, 90)}`);
    continue;
  }
  const m = line.match(/^\|\s*(?:\*\*|_)?((?:FR|NFR|TC|BC)-\d+)(?:\*\*|_)?\s*\|\s*(MVP|Future)\s*\|/);
  const cell = line.trim().replace(/\|\s*$/, "").split("|").pop() ?? "";
  const tokens = /^\s*verify:/.test(cell) ? cell.replace(/^\s*verify:/, "").split(",").map((t) => t.trim()) : null;
  const clean = m && tokens && tokens.includes("vision-verify") && tokens.filter((t) => /vision-verify/i.test(t)).every((t) => t === "vision-verify");
  if (!clean) {
    add("FAIL", "[declaration]", `row mentions vision-verify but is not a clean declaration ("| ID | MVP|Future | … | verify: …, vision-verify |"): ${line.trim().slice(0, 90)}`);
    continue;
  }
  declaredAll.push(m[1]);
  if (m[2] === "MVP") declared.push(m[1]);
}
// Cross-check with the acceptance checker's own view (trace/acceptance-contracts.json), so the two
// mechanisms can never disagree on who declares vision-verify.
const contractsRaw = read("trace/acceptance-contracts.json");
if (!contractsRaw && declaredAll.length) add("FAIL", "[declaration]", "trace/acceptance-contracts.json is missing — run check-acceptance-methods so the two views of vision-verify can be cross-checked");
if (contractsRaw) {
  try {
    const contracts = JSON.parse(contractsRaw).contracts ?? {};
    const theirs = Object.entries(contracts).filter(([, v]) => Array.isArray(v) && v.some((x) => x?.method === "vision-verify")).map(([k]) => k).sort();
    const ours = [...new Set(declaredAll)].sort();
    const onlyTheirs = theirs.filter((x) => !ours.includes(x));
    const onlyOurs = ours.filter((x) => !theirs.includes(x));
    if (onlyTheirs.length || onlyOurs.length) add("FAIL", "[declaration]", `vision-verify declarations differ from trace/acceptance-contracts.json (only there: ${onlyTheirs.join(", ") || "none"}; only in requirements: ${onlyOurs.join(", ") || "none"}) — fix the source or re-run check-acceptance-methods`);
  } catch {
    add("FAIL", "[declaration]", "trace/acceptance-contracts.json is not valid JSON");
  }
}

// ---------- 2. plan: slice table + schedule (marked blocks only) ----------
const plan = read("docs/mvp-capability-plan.md") ?? "";
const block = (name) => (plan.match(new RegExp(`<!--\\s*${name}:start\\s*-->([\\s\\S]*?)<!--\\s*${name}:end\\s*-->`)) || [])[1];
const sliceBlock = block("slice-table");
const scheduleBlock = block("vision-schedule");
const sliceByName = new Map();
const nameBySlice = new Map();
if (declared.length && sliceBlock === undefined) add("FAIL", "[plan]", "docs/mvp-capability-plan.md has no <!-- slice-table:start/end --> block");
for (const line of (sliceBlock ?? "").split("\n")) {
  const m = line.match(/^\|[ \t]*(\d+)[ \t]*\|[ \t]*`(add-[a-z0-9-]+)`[ \t]*\|/);
  if (!m) continue;
  const n = Number(m[1]);
  if (nameBySlice.has(n) || sliceByName.has(m[2])) add("FAIL", "[plan]", `duplicate slice-table row: ${n} ${m[2]}`);
  nameBySlice.set(n, m[2]);
  sliceByName.set(m[2], n);
}
const schedule = new Map();
if (declared.length && scheduleBlock === undefined) add("FAIL", "[unscheduled]", "docs/mvp-capability-plan.md has no <!-- vision-schedule:start/end --> block");
for (const line of (scheduleBlock ?? "").split("\n")) {
  const m = line.match(/^\|[ \t]*((?:FR|NFR)-\d+)[ \t]*\|([^|\n]*)\|/);
  if (!m) continue;
  const tokens = m[2].split(",").map((t) => t.trim());
  const ok = tokens.length && tokens.every((t) => /^\d+$/.test(t));
  if (schedule.has(m[1])) add("FAIL", "[unscheduled]", `${m[1]} appears more than once in the vision schedule`);
  if (!ok) {
    add("FAIL", "[unscheduled]", `${m[1]}: schedule cell "${m[2].trim()}" is not a non-empty list of slice numbers`);
    continue;
  }
  const slices = tokens.map(Number);
  for (const s of slices) if (!nameBySlice.has(s)) add("FAIL", "[unscheduled]", `${m[1]} is scheduled for slice ${s}, which is not in the plan's slice table`);
  schedule.set(m[1], slices);
}
for (const id of declared) if (!schedule.has(id)) add("FAIL", "[unscheduled]", `${id} declares vision-verify but is not in the plan's vision schedule`);

// ---------- 3. archived slices ----------
const archivedSlices = new Set();
const archiveDir = "openspec/changes/archive";
if (existsSync(join(root, archiveDir))) {
  for (const e of readdirSync(join(root, archiveDir))) {
    let st;
    try {
      st = lstatSync(join(root, archiveDir, e));
    } catch (err) {
      add("FAIL", "[plan]", `archive entry ${e} cannot be read (${err.code ?? err.message})`);
      continue;
    }
    if (st.isSymbolicLink()) {
      add("FAIL", "[plan]", `archive entry ${e} is a symlink — archived changes must be real folders`);
      continue;
    }
    if (!st.isDirectory()) continue;
    const name = e.replace(/^\d{4}-\d{2}-\d{2}-/, "");
    if (sliceByName.has(name)) archivedSlices.add(sliceByName.get(name));
    else if (/^add-/.test(name)) add("FAIL", "[plan]", `archived change ${e} is not in the plan's slice table — its vision obligations cannot be determined`);
  }
}
const due = [];
for (const [id, slices] of schedule) if (declared.includes(id)) for (const s of slices) if (archivedSlices.has(s)) due.push([id, s]);

// ---------- 4. the report ----------
let report = null;
const raw = read(REPORT);
if (raw !== null) {
  try {
    report = JSON.parse(raw);
    if (!report || !Array.isArray(report.entries)) {
      add("FAIL", "[report]", `${REPORT} has no "entries" array`);
      report = null;
    }
  } catch {
    add("FAIL", "[report]", `${REPORT} is not valid JSON`);
  }
}
const entries = report?.entries ?? [];
let fixtureOk = false;
try {
  const fx = scan(FIXTURE);
  fixtureOk = lstatSync(join(root, FIXTURE)).isDirectory() && fx.files.length > 0 && fx.symlinks.length === 0;
} catch {
  fixtureOk = false;
}
const fixtureDigest = fixtureOk ? digestOf([FIXTURE]) : null;
// The evidence folder must be the real docs/qa/vision of this repo: no symlink anywhere on its path.
let visionReal = null;
let visionDirOk = true;
try {
  visionReal = realpathSync(join(root, VISION_DIR));
  if (visionReal !== join(realpathSync(root), VISION_DIR)) visionDirOk = false;
} catch {
  visionReal = null;
}
if (!visionDirOk) add("FAIL", "[a35-location]", `${VISION_DIR} resolves outside the repository (a parent folder is a symlink) — evidence must live in the real ${VISION_DIR}/`);
const productLinks = productSymlinks();
if (productLinks.length && entries.length) add("FAIL", "[binding]", `product code contains symlink(s) ${productLinks.slice(0, 3).join(", ")} — code behind a symlink would escape the implementation digest`);
const validFor = new Set();
const entryIssues = []; // { slice, requirements, issues: ["[tag] msg"] } — feeds per-requirement reasons in --json
let allValid = entries.length > 0; // static validity: no FAIL-level finding on any entry (staleness is NOT-EARNED, judged live)
const referenced = new Set();
for (const e of entries) {
  const label = `entry ${e?.id ?? "(no id)"}`;
  const before = findings.length;
  try {
    const need = ["id", "slice", "requirements", "screenshot", "screenshotSha256", "sources", "implementationDigest", "dataset", "fixtureDigest", "verdict"];
    const missing = need.filter((k) => e?.[k] === undefined || e?.[k] === null || e?.[k] === "");
    if (missing.length || !Array.isArray(e.sources) || !e.sources.length || !Array.isArray(e.requirements) || !e.requirements.length || typeof e.verdict !== "object") {
      add("FAIL", "[binding]", `${label}: missing or empty binding field(s): ${missing.join(", ") || "sources/requirements must be non-empty arrays, verdict an object"}`);
      continue;
    }
    // sources: inside the repo, existing, non-empty, no symlinks, at least one product path
    const srcProbs = sourceProblems(e.sources);
    if (srcProbs.length) add("FAIL", "[binding]", `${label}: ${srcProbs.join("; ")}`);
    // screenshot: inside docs/qa/vision, regular file, not a symlink, hash matches file and judge
    const shotRel = safeRel(e.screenshot);
    if (shotRel) referenced.add(shotRel);
    const shotAbs = shotRel ? join(root, shotRel) : null;
    let shotFile = false;
    if (!shotRel || !shotRel.startsWith(`${VISION_DIR}/`) || norm(e.screenshot).split("/").includes("..")) {
      add("FAIL", "[a35-location]", `${label}: screenshot ${JSON.stringify(e.screenshot)} must be a path inside ${VISION_DIR}/ (no "..", no absolute path)`);
    } else if (!existsSync(shotAbs) && !(() => { try { lstatSync(shotAbs); return true; } catch { return false; } })()) {
      add("FAIL", "[screenshot-mismatch]", `${label}: screenshot ${shotRel} does not exist`);
    } else {
      const st = lstatSync(shotAbs);
      if (st.isSymbolicLink()) add("FAIL", "[a35-location]", `${label}: screenshot ${shotRel} is a symlink — evidence must be a real file inside ${VISION_DIR}/`);
      else if (!st.isFile()) add("FAIL", "[screenshot-mismatch]", `${label}: screenshot ${shotRel} is not a regular file`);
      else if (!visionReal || !visionDirOk || !realpathSync(shotAbs).startsWith(visionReal + sep)) add("FAIL", "[a35-location]", `${label}: screenshot ${shotRel} resolves outside the repository's ${VISION_DIR}/`);
      else shotFile = true;
    }
    if (shotFile) {
      const h = hashFile(shotRel);
      if (h !== e.screenshotSha256) add("FAIL", "[screenshot-mismatch]", `${label}: ${shotRel} differs from the recorded screenshotSha256`);
      if (e.verdict.screenshotSha256 !== h) add("FAIL", "[screenshot-mismatch]", `${label}: the judge's verdict.screenshotSha256 does not match ${shotRel} — the verdict is not about this image`);
    }
    // synthetic data only
    if (e.dataset !== DATASET) add("FAIL", "[a35-dataset]", `${label}: dataset is "${e.dataset}", screenshots must be generated from the synthetic fixture ("${DATASET}")`);
    if (!fixtureOk) add("FAIL", "[a35-fixture]", `${label}: ${FIXTURE}/ is missing or empty, so the capture cannot be shown to come from the synthetic fixture`);
    else if (fixtureDigest !== e.fixtureDigest) add("NOT-EARNED", "[stale-fixture]", `${label}: the synthetic fixture changed since the capture — re-capture and re-judge`);
    // implementation binding
    if (!srcProbs.length && !productLinks.length && implementationDigest() !== e.implementationDigest) add("NOT-EARNED", "[stale-implementation]", `${label}: product code (${PRODUCT_TREE.join(", ")}) changed since the verdict — re-capture and re-judge`);
    // verdict
    if (!(e.verdict.met === true && e.verdict.readable === true)) add("FAIL", "[verdict]", `${label}: verdict met=${e.verdict.met} readable=${e.verdict.readable} (both must be true)`);
  } catch (err) {
    add("FAIL", "[binding]", `${label}: could not be checked (${err.code ?? err.message})`);
  } finally {
    const mine = findings.slice(before);
    if (Array.isArray(e?.requirements)) entryIssues.push({ slice: e.slice, requirements: e.requirements, issues: mine.map((f) => `${f.tag} ${f.msg}`) });
    if (mine.some((f) => f.level === "FAIL")) allValid = false;
    if (!mine.length) for (const id of e.requirements) validFor.add(`${id}|${e.slice}`);
  }
}
if (report && report.met !== allValid) {
  add("FAIL", "[consistency]", `${REPORT}: top-level met=${JSON.stringify(report.met)} but "every entry statically valid (verdict, binding, location, dataset)" = ${allValid} — check-acceptance-methods --mode=artifact reads this field; freshness is judged live by this check (qa-verify battery)`);
}
// A35: nothing else may sit in the evidence folder (symlinks included)
const visionFiles = [];
const walkVision = (r) => {
  const abs = join(root, r);
  let st;
  try {
    st = lstatSync(abs);
  } catch {
    return;
  }
  if (st.isDirectory() && !st.isSymbolicLink()) for (const e of readdirSync(abs)) walkVision(join(r, e));
  else visionFiles.push({ rel: norm(r), symlink: st.isSymbolicLink() });
};
walkVision(VISION_DIR);
for (const f of visionFiles) {
  if (f.symlink && !referenced.has(f.rel)) add("FAIL", "[a35-location]", `${f.rel} is a symlink in the evidence folder`);
  else if (!f.symlink && !referenced.has(f.rel) && !ALLOWED_IN_VISION_DIR.has(f.rel)) add("FAIL", "[a35-unreferenced]", `${f.rel} is not referenced by any vision-report entry (only ${VISION_DIR}/README.md is allowed besides screenshots) — remove it or capture it through the synthetic-fixture workflow`);
}

// ---------- 5. due evidence ----------
for (const [id, s] of due) {
  if (validFor.has(`${id}|${s}`)) add("PASS", "[evidence]", `${id} for slice ${s}: bound, synthetic, met`);
  else add("NOT-EARNED", "[missing-evidence]", `${id} for slice ${s}: no valid, met vision verdict (slice archived; evidence is due)`);
}

// ---------- 6. verdict ----------
const JSON_OUT = argv.includes("--json");
const productCode = ["app", "src", "lib", "server", "packages"].some((d) => filesUnder(d).some((f) => /\.(tsx?|jsx?|mjs|cjs)$/.test(f)));
if (!JSON_OUT) for (const f of findings) console.log(`${f.level.padEnd(10)} ${f.tag} ${f.msg}`);
const has = (lvl) => findings.some((f) => f.level === lvl);
let result;
if (has("FAIL")) result = "FAIL";
else if (has("NOT-EARNED")) result = "NOT-EARNED";
else if (due.length > 0) result = "PASS";
else if (productCode) {
  result = "NOT-EARNED";
  if (!JSON_OUT) console.log("NOT-EARNED [no-evidence-due] product code exists but no vision evidence is due yet (no archived slice owes any) — nothing is verified, so this is not a pass");
} else result = "SKIP-pending";
if (JSON_OUT) {
  // Per-requirement live status, phase-aware: not-due until a scheduled slice is archived.
  const requirements = {};
  for (const id of declared) {
    const pairs = due.filter(([d]) => d === id);
    const slices = schedule.get(id) ?? [];
    let status = "not-due";
    const reasons = [];
    for (const [, s] of pairs) {
      if (validFor.has(`${id}|${s}`)) continue;
      const own = entryIssues.filter((x) => x.slice === s && x.requirements.includes(id)).flatMap((x) => x.issues);
      reasons.push(...(own.length ? own : [`[missing-evidence] ${id} for slice ${s}: no valid, met vision verdict`]));
    }
    if (pairs.length) status = reasons.length ? "not-earned" : "pass";
    requirements[id] = { status, dueSlices: pairs.map(([, s]) => s), scheduledSlices: slices, reasons };
  }
  // Future-phase declarations are reported, never due in the MVP.
  for (const id of declaredAll) if (!(id in requirements)) requirements[id] = { status: "future", dueSlices: [], scheduledSlices: [], reasons: [] };
  const failuresOut = findings.filter((f) => f.level === "FAIL").map((f) => `${f.tag} ${f.msg}`);
  const notEarned = findings.filter((f) => f.level === "NOT-EARNED").map((f) => `${f.tag} ${f.msg}`);
  console.log(JSON.stringify({ result, failures: failuresOut, notEarned, requirements }, null, 2));
  process.exit(result === "PASS" || result === "SKIP-pending" ? 0 : 1);
}
console.log(`\nScope: ${declared.length} declared requirement(s), ${due.length} due (requirement, slice) pair(s), ${entries.length} report entr${entries.length === 1 ? "y" : "ies"}`);
console.log(`Result: ${result}`);
process.exit(result === "PASS" || result === "SKIP-pending" ? 0 : 1);
