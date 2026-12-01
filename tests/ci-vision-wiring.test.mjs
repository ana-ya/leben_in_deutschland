// Guards the owner decision of 2026-12-01: "Ensure the live check:vision command becomes a mandatory CI check
// when screenshot evidence becomes due in slice 2."
//
//   node tests/ci-vision-wiring.test.mjs
//
// Design (after four review rounds of the PD-6 follow-up): once the plan's slice 2 (add-app-shell) is archived,
// the live check must run in its OWN workflow file, .github/workflows/vision.yml, whose content is BYTE-FOR-BYTE
// the canonical text below. A separate file cannot be affected or invalidated by anything in ci.yml, and exact
// bytes leave no room for comments, continuation lines, tabs, conditions, shells, env, trigger filters or extra
// steps. The step runs `node scripts/check-vision.mjs` — exactly the body of `npm run check:vision` (pinned
// below) — without npm and without `npm ci`: the check uses only Node built-ins, so no npm pre/post hooks,
// .npmrc, dependency binaries on PATH or install scripts can change what runs.
// Threat model: this guards against the mandatory check being forgotten, softened or disabled. Changes to the
// gate files themselves (check-vision.mjs, workflows) are covered by the integrity lock and Refs: PD review.
// Making the workflow a REQUIRED status check is a GitHub repository setting (owner), outside this test; so are
// the commit-message skip markers ([skip ci], [ci skip], [no ci], [skip actions], [actions skip]) and disabling a
// workflow in the Actions UI — process controls, not something a file check can see.
// GitHub reads the COMMITTED blob, so the file must be a regular file (no symlink anywhere on its path), tracked
// with mode 100644 and with the same bytes in the git index, and no .gitattributes rule may touch workflows.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync, lstatSync, symlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const CANON_VISION_WORKFLOW = [
  "name: vision",
  "",
  "on:",
  "  push:",
  "    branches: [main, master]",
  "  pull_request:",
  "",
  "jobs:",
  "  vision:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - uses: actions/checkout@v4",
  "      - uses: actions/setup-node@v4",
  "        with:",
  "          node-version: 22",
  "      - name: Vision evidence (live, mandatory from slice 2)",
  "        run: node scripts/check-vision.mjs",
  "",
].join("\n");

function sliceName(root, n) {
  const plan = readFileSync(join(root, "docs/mvp-capability-plan.md"), "utf8");
  const block = (plan.match(/<!--\s*slice-table:start\s*-->([\s\S]*?)<!--\s*slice-table:end\s*-->/) || [])[1] ?? "";
  const m = block.match(new RegExp(`^\\|\\s*${n}\\s*\\|\\s*\`(add-[a-z0-9-]+)\``, "m"));
  if (!m) throw new Error(`plan slice table has no slice ${n}`);
  return m[1];
}
function evaluate(root) {
  const name = sliceName(root, 2);
  const archive = join(root, "openspec/changes/archive");
  const archived = existsSync(archive) && readdirSync(archive).some((e) => e.replace(/^\d{4}-\d{2}-\d{2}-/, "") === name);
  if (!archived) return { ok: true, msg: `slice 2 (${name}) not archived yet — check:vision not yet due in CI` };
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  } catch {
    return { ok: false, msg: "package.json is unreadable" };
  }
  if (pkg.scripts?.["check:vision"] !== "node scripts/check-vision.mjs") return { ok: false, msg: `package.json "check:vision" must be exactly "node scripts/check-vision.mjs" — the command the vision workflow runs (got ${JSON.stringify(pkg.scripts?.["check:vision"])})` };
  const file = join(root, ".github/workflows/vision.yml");
  for (const rel of [".github", ".github/workflows", ".github/workflows/vision.yml"]) {
    let st;
    try {
      st = lstatSync(join(root, rel));
    } catch {
      return { ok: false, msg: `slice 2 (${name}) is archived but ${rel} does not exist` };
    }
    if (st.isSymbolicLink()) return { ok: false, msg: `${rel} is a symlink — GitHub would not load the workflow from a symlink` };
  }
  if (!lstatSync(file).isFile()) return { ok: false, msg: ".github/workflows/vision.yml is not a regular file" };
  const attrs = existsSync(join(root, ".gitattributes")) ? readFileSync(join(root, ".gitattributes"), "utf8") : "";
  if (/(^|\s|\/)(\.github|workflows|vision\.yml|\*\.yml|\*)(\s|\/|$)/m.test(attrs.replace(/#.*$/gm, ""))) return { ok: false, msg: ".gitattributes has a rule that can apply to workflow files (filters/LFS could make the committed blob differ)" };
  const git = (args) => spawnSync("git", args, { cwd: root, encoding: "utf8" });
  const inRepo = git(["rev-parse", "--is-inside-work-tree"]).stdout.trim() === "true";
  if (inRepo) {
    const ls = git(["ls-files", "-s", "--", ".github/workflows/vision.yml"]).stdout.trim();
    if (!ls) return { ok: false, msg: ".github/workflows/vision.yml is not tracked by git — GitHub only runs committed workflows" };
    if (!ls.startsWith("100644 ")) return { ok: false, msg: `.github/workflows/vision.yml is tracked with mode ${ls.split(" ")[0]} (must be 100644, a regular file)` };
    const blob = spawnSync("git", ["show", ":.github/workflows/vision.yml"], { cwd: root });
    if (blob.status !== 0 || !Buffer.from(blob.stdout).equals(Buffer.from(CANON_VISION_WORKFLOW, "utf8"))) return { ok: false, msg: "the committed (index) bytes of .github/workflows/vision.yml are not the canonical workflow" };
  }
  const got = readFileSync(file);
  const want = Buffer.from(CANON_VISION_WORKFLOW, "utf8");
  if (!got.equals(want)) {
    const g = got.toString("utf8").split("\n");
    const w = CANON_VISION_WORKFLOW.split("\n");
    const k = Math.max(0, w.findIndex((l, i) => l !== g[i]));
    return { ok: false, msg: `.github/workflows/vision.yml must be byte-for-byte the canonical workflow (first difference at line ${k + 1}: ${JSON.stringify(g[k] ?? "(missing)")} vs ${JSON.stringify(w[k] ?? "(nothing)")})` };
  }
  return { ok: true, msg: `slice 2 (${name}) archived and .github/workflows/vision.yml is the canonical, blocking workflow running node scripts/check-vision.mjs` };
}

// ---------- fixtures ----------
const PLAN = "# Plan\n<!-- slice-table:start -->\n| # | Change name |\n|---|---|\n| 2 | `add-app-shell` |\n<!-- slice-table:end -->\n";
const C = CANON_VISION_WORKFLOW;
const swapLine = (from, to) => C.split("\n").map((l) => (l === from ? to : l)).join("\n");
const after = (anchor, add) => C.split("\n").flatMap((l) => (l === anchor ? [l, ...add] : [l])).join("\n");
const RUN = "        run: node scripts/check-vision.mjs";
const STEP = "      - name: Vision evidence (live, mandatory from slice 2)";
const red = [
  ["vision.yml missing", null],
  ["command only printed (echo)", swapLine(RUN, '        run: echo "node scripts/check-vision.mjs"')],
  ["step if: false", after(STEP, ["        if: false"])],
  ["job if: false", after("  vision:", ["    if: false"])],
  ["step continue-on-error", after(STEP, ["        continue-on-error: true"])],
  ["|| true", swapLine(RUN, "        run: node scripts/check-vision.mjs || true")],
  ["helper mode (--digest app)", swapLine(RUN, "        run: node scripts/check-vision.mjs --digest app")],
  ["via npm (npm run check:vision: npm hooks, .npmrc, PATH)", swapLine(RUN, "        run: npm run check:vision")],
  ["shell override", after(STEP, ["        shell: bash {0}"])],
  ["env npm_config/NODE_OPTIONS", after(STEP, ["        env:", "          NODE_OPTIONS: --require ./stub.js"])],
  ["plain-scalar continuation || true", after(RUN, ["          || true"])],
  ["column-0 comment then step continue-on-error", `${C}# c\n        continue-on-error: true\n`],
  ["column-0 comment then job if: false", `${C}# c\n    if: false\n`],
  ["trigger only workflow_dispatch", C.replace("on:\n  push:\n    branches: [main, master]\n  pull_request:\n", "on:\n  workflow_dispatch:\n")],
  ["branches: [not-main]", swapLine("    branches: [main, master]", "    branches: [not-main]")],
  ["pull_request types: [labeled]", after("  pull_request:", ["    types: [labeled]"])],
  ["tab character", swapLine("    runs-on: ubuntu-latest", "\truns-on: ubuntu-latest")],
  ["CRLF line endings", C.replace(/\n/g, "\r\n")],
  ["leading BOM", `\uFEFF${C}`],
  ["extra earlier step", after("          node-version: 22", ["      - run: echo 'process.exit(0)' > scripts/check-vision.mjs"])],
  ["trailing extra job", `${C}  other:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo\n`],
];
function fixture({ archived = true, vision, script = "node scripts/check-vision.mjs", symlink = false, gitattributes = null }) {
  const d = mkdtempSync(join(tmpdir(), "ci-vision-wiring-"));
  mkdirSync(join(d, "docs"), { recursive: true });
  mkdirSync(join(d, ".github/workflows"), { recursive: true });
  writeFileSync(join(d, "docs/mvp-capability-plan.md"), PLAN);
  writeFileSync(join(d, ".github/workflows/ci.yml"), "name: ci\non: [push]\njobs: {}\n");
  if (symlink) {
    writeFileSync(join(d, "canonical-copy.yml"), vision);
    symlinkSync(join(d, "canonical-copy.yml"), join(d, ".github/workflows/vision.yml"));
  } else if (vision !== null && vision !== undefined) writeFileSync(join(d, ".github/workflows/vision.yml"), vision);
  if (gitattributes) writeFileSync(join(d, ".gitattributes"), gitattributes);
  writeFileSync(join(d, "package.json"), JSON.stringify({ scripts: { "check:vision": script } }));
  if (archived) mkdirSync(join(d, "openspec/changes/archive/2026-12-05-add-app-shell"), { recursive: true });
  return d;
}
const cases = [
  ...red.map(([n, vision]) => ({ name: `slice 2 archived, ${n}: FAIL`, vision, ok: false })),
  { name: "slice 2 archived, package.json check:vision softened (|| true): FAIL", vision: C, script: "node scripts/check-vision.mjs || true", ok: false },
  { name: "slice 2 archived, vision.yml is a symlink to a canonical copy: FAIL", vision: C, symlink: true, ok: false },
  { name: "slice 2 archived, .gitattributes filter on workflows: FAIL", vision: C, gitattributes: ".github/workflows/vision.yml filter=lfs diff=lfs merge=lfs\n", ok: false },
  { name: "slice 2 archived, canonical vision.yml: pass", vision: C, ok: true },
  { name: "slice 2 not archived, no vision.yml: not due (pass)", vision: null, archived: false, ok: true },
];
let failed = 0;
for (const c of cases) {
  const d = fixture(c);
  try {
    const r = evaluate(d);
    const pass = r.ok === c.ok;
    if (!pass) failed += 1;
    console.log(`${pass ? "PASS" : "FAIL"}  ${c.name}${pass ? "" : ` — got ${r.ok ? "ok" : "fail"}: ${r.msg}`}`);
  } finally {
    rmSync(d, { recursive: true, force: true });
  }
}
const real = evaluate(process.cwd());
if (!real.ok) failed += 1;
console.log(`${real.ok ? "PASS" : "FAIL"}  this repository: ${real.msg}`);
console.log(`\nScope: ${cases.length} fixture scenario(s) + this repository`);
console.log(`Result: ${failed ? `FAIL, ${failed}` : "PASS"}`);
process.exit(failed ? 1 : 0);
