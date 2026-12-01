// Regression test for PD-1 / framework finding F-21: CI must apply release-mode
// hygiene to pull requests that target main/master, not only to pushes on main.
//
//   node tests/ci-release-mode.test.mjs        (plain Node, exits non-zero on failure)
//
// It reads the REAL .github/workflows/ci.yml, extracts the `${{ … }}` expression that
// picks the flag for check-traceability / check-trajectory, evaluates it with the
// GitHub context of each simulated event, and runs the real gate scripts in a
// throwaway fixture project. Nothing is committed: fixtures are built in a temp dir.
//
// Scenarios: pull requests targeting main with an unarchived change (must FAIL) and
// with an archived change (complete → PASS, missing review evidence → FAIL), plus
// guards that the fix does not over-reach (PR into a feature branch, pre-plan
// phases) and that push-to-main behaviour is unchanged. One scenario models the CI
// checkout itself (a synthetic merge commit, cloned shallow unless ci.yml sets
// fetch-depth: 0), because check-trajectory reads `Slice:` trailers from git history.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";

const repo = process.cwd();
const ciYml = readFileSync(join(repo, ".github/workflows/ci.yml"), "utf8");

// Isolation: never let an outer git context (hooks, GIT_DIR, user/global config) reach
// the fixtures or the gate scripts running inside them.
const ENV = { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
for (const k of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_OBJECT_DIRECTORY", "GIT_ALTERNATE_OBJECT_DIRECTORIES", "GIT_CEILING_DIRECTORIES", "GIT_COMMON_DIR"]) delete ENV[k];

// How CI checks out: actions/checkout fetches a single commit unless `fetch-depth: 0`.
// Read only the checkout step's own lines (deeper indentation than its `- `), ignoring
// comments, so a fetch-depth elsewhere (another step, a comment) can never count.
function checkoutFetchesFullHistory(yml) {
  const lines = yml.split("\n");
  const at = lines.findIndex((l) => /^\s*-\s+uses:\s*actions\/checkout@/.test(l));
  if (at === -1) throw new Error("ci.yml: no actions/checkout step found");
  const stepIndent = lines[at].indexOf("-");
  const own = [];
  for (const l of lines.slice(at + 1)) {
    if (l.trim() === "") continue;
    const indent = l.length - l.trimStart().length;
    if (indent <= stepIndent) break; // next step (or end of the steps list)
    if (!l.trimStart().startsWith("#")) own.push(l);
  }
  return own.some((l) => /^\s*fetch-depth:\s*0\s*(#.*)?$/.test(l));
}
const fullHistory = checkoutFetchesFullHistory(ciYml);
// Self-check of the parser (mutation guard): fetch-depth on another step or in a comment must not count.
{
  const probe = (yml) => checkoutFetchesFullHistory(yml);
  const base = "    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          fetch-depth: 0\n";
  if (probe(base)) throw new Error("parser self-check: fetch-depth on another step was attributed to checkout");
  if (probe("    steps:\n      - uses: actions/checkout@v4\n        # fetch-depth: 0\n")) throw new Error("parser self-check: a comment counted");
  if (!probe("    steps:\n      - uses: actions/checkout@v4\n        with:\n          fetch-depth: 0\n      - run: x\n")) throw new Error("parser self-check: real fetch-depth: 0 not detected");
}

// ---------- 1. the flag expressions as CI runs them ----------
function flagExpression(script) {
  const re = new RegExp(`node scripts/${script}\\.mjs \\$\\{\\{(.+?)\\}\\}`);
  const m = ciYml.match(re);
  if (!m) throw new Error(`ci.yml: no \`node scripts/${script}.mjs \${{ … }}\` line found`);
  return m[1].trim();
}
// Minimal GitHub-expression evaluator: context paths, '…' literals, ==, !=, !, &&, ||,
// parentheses. && and || return operand values; '' / null are falsy (as in Actions).
// String == compares case-insensitively, as GitHub does.
// Recursive-descent parser (no eval): or := and ('||' and)* ; and := cmp ('&&' cmp)* ;
// cmp := unary (('=='|'!=') unary)? ; unary := '!' unary | primary ; primary := literal | path | '(' or ')'.
function evaluate(expr, ctx) {
  const tokens = expr.match(/'(?:[^']|'')*'|==|!=|&&|\|\||[()!]|[A-Za-z_][\w.-]*/g) ?? [];
  if (tokens.join("").replace(/\s/g, "") !== expr.replace(/\s/g, "")) throw new Error(`unsupported expression: ${expr}`);
  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];
  const truthy = (v) => v !== "" && v !== null && v !== undefined && v !== false && v !== 0;
  const eq = (a, b) => (typeof a === "string" && typeof b === "string" ? a.toLowerCase() === b.toLowerCase() : a === b);
  function primary() {
    const t = next();
    if (t === undefined) throw new Error(`unexpected end of expression: ${expr}`);
    if (t === "(") {
      const v = or();
      if (next() !== ")") throw new Error(`missing ')' in: ${expr}`);
      return v;
    }
    if (t.startsWith("'")) return t.slice(1, -1).replace(/''/g, "'");
    if (/^[A-Za-z_]/.test(t)) return t.split(".").reduce((o, k) => (o == null ? undefined : o[k]), ctx) ?? "";
    throw new Error(`unexpected token '${t}' in: ${expr}`);
  }
  function unary() {
    if (peek() === "!") {
      next();
      return !truthy(unary());
    }
    return primary();
  }
  function cmp() {
    const a = unary();
    if (peek() === "==" || peek() === "!=") {
      const op = next();
      const b = unary();
      return op === "==" ? eq(a, b) : !eq(a, b);
    }
    return a;
  }
  function and() {
    let v = cmp();
    while (peek() === "&&") {
      next();
      const r = cmp();
      v = truthy(v) ? r : v;
    }
    return v;
  }
  function or() {
    let v = and();
    while (peek() === "||") {
      next();
      const r = and();
      v = truthy(v) ? v : r;
    }
    return v;
  }
  const v = or();
  if (i !== tokens.length) throw new Error(`trailing tokens in: ${expr}`);
  return v;
}

// ---------- 2. fixture projects ----------
const SCRIPTS = ["check-traceability", "check-trajectory", "check-release-mode"];
function git(cwd, ...args) {
  const r = spawnSync("git", ["-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid", "-c", "core.hooksPath=/dev/null", "-c", "commit.gpgsign=false", "-c", "init.defaultBranch=main", ...args], {
    cwd,
    encoding: "utf8",
    env: ENV,
  });
  if (r.status !== 0) throw new Error(`fixture git ${args.join(" ")} failed: ${r.stderr}`);
  return r;
}
function fixture({ plan, change }) {
  const dir = mkdtempSync(join(tmpdir(), "ci-release-mode-"));
  const put = (rel, text) => {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  };
  for (const s of SCRIPTS) {
    mkdirSync(join(dir, "scripts"), { recursive: true });
    copyFileSync(join(repo, "scripts", `${s}.mjs`), join(dir, "scripts", `${s}.mjs`));
  }
  put("docs/requirements.md", "| ID | Phase | Area | Requirement | Verification |\n|---|---|---|---|---|\n| FR-1 | MVP | Fixture | Fixture requirement. | verify: e2e |\n");
  put("openspec/specs/fixture/spec.md", "# fixture Specification\n\nCovers: FR-1\n");
  if (plan) put("docs/mvp-capability-plan.md", "# Plan\n\n- add-fixture: FR-1\n");
  const archived = "openspec/changes/archive/2026-12-01-add-fixture";
  if (change === "unarchived") put("openspec/changes/add-fixture/proposal.md", "# add-fixture\n");
  if (change === "archived" || change === "archived-unreviewed") {
    put(`${archived}/proposal.md`, "# add-fixture\n");
    put(`${archived}/design.md`, "# design\n");
    put(`${archived}/tasks.md`, "- [x] done\n");
    if (change === "archived") put(`${archived}/review-findings.json`, '{"clean": true}\n');
  }
  git(dir, "init", "-q");
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "-m", "fixture\n\nSlice: add-fixture");
  return dir;
}
// CI checkout of a pull request: GitHub tests a synthetic merge commit whose message has
// no trailer. Build that history, then clone it the way ci.yml's checkout would.
function ciCheckout(origin) {
  git(origin, "checkout", "-q", "-b", "pr-branch");
  writeFileSync(join(origin, "docs/note.md"), "pr change\n");
  git(origin, "add", "-A");
  git(origin, "commit", "-q", "-m", "docs: pr change");
  git(origin, "checkout", "-q", "main");
  git(origin, "merge", "-q", "--no-ff", "-m", "Merge pr-branch into main", "pr-branch");
  const clone = mkdtempSync(join(tmpdir(), "ci-release-mode-clone-"));
  rmSync(clone, { recursive: true, force: true });
  git(tmpdir(), "clone", "-q", ...(fullHistory ? [] : ["--depth", "1"]), `file://${origin}`, clone);
  return clone;
}
const run = (dir, cmd, flag) => {
  const r = spawnSync("node", [`scripts/${cmd}.mjs`, ...(flag ? [flag] : [])], { cwd: dir, encoding: "utf8", env: ENV });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};
// Render a `${{ }}` result the way Actions substitutes it into a run: line.
const render = (v) => (v === false ? "false" : v === true ? "true" : v == null ? "" : String(v));

// ---------- 3. scenarios ----------
const pr = (base) => ({ event_name: "pull_request", ref_name: "7/merge", base_ref: base });
const push = (branch) => ({ event_name: "push", ref_name: branch, base_ref: "" });
const cases = [
  { name: "PR → main, unarchived change: release hygiene FAILS on the PR", github: pr("main"), plan: true, change: "unarchived", flag: "--release", trace: "fail", traceTag: "[active-changes]", traj: "pass" },
  { name: "PR → master, unarchived change: release hygiene FAILS on the PR", github: pr("master"), plan: true, change: "unarchived", flag: "--release", trace: "fail", traceTag: "[active-changes]", traj: "pass" },
  { name: "PR → main, archived change with clean review: PASSES", github: pr("main"), plan: true, change: "archived", flag: "--release", trace: "pass", traj: "pass" },
  { name: "PR → main, archived change without review evidence: trajectory FAILS on the PR", github: pr("main"), plan: true, change: "archived-unreviewed", flag: "--release", trace: "pass", traj: "fail", trajTag: "[review-evidence]" },
  { name: `PR → main as CI checks it out (merge commit, ${fullHistory ? "full history" : "shallow clone"}), archived slice with trailer on an earlier commit: PASSES`, github: pr("main"), plan: true, change: "archived", ciCheckout: true, flag: "--release", trace: "pass", traj: "pass" },
  { name: "PR → feature branch (stacked PR), unarchived change: no release flag", github: pr("feature/slice-a"), plan: true, change: "unarchived", flag: "", trace: "pass", traj: "pass" },
  { name: "PR → main before the capability plan (Phases 0–2): no release flag", github: pr("main"), plan: false, change: "none", flag: "", trace: "pass", traj: "pass" },
  { name: "push → main, unarchived change: still FAILS (unchanged behaviour)", github: push("main"), plan: true, change: "unarchived", flag: "--release", trace: "fail", traceTag: "[active-changes]", traj: "pass" },
  { name: "push → feature branch, unarchived change: no release flag (unchanged)", github: push("feature/slice-a"), plan: true, change: "unarchived", flag: "", trace: "pass", traj: "pass" },
];

const exprTrace = flagExpression("check-traceability");
const exprTraj = flagExpression("check-trajectory");
let failed = 0;
for (const c of cases) {
  const made = [];
  try {
    const origin = fixture(c);
    made.push(origin);
    const dir = c.ciCheckout ? ciCheckout(origin) : origin;
    if (dir !== origin) made.push(dir);
    const selector = spawnSync("node", ["scripts/check-release-mode.mjs"], { cwd: dir, encoding: "utf8", env: ENV }).stdout.trim();
    const ctx = { github: c.github, steps: { release: { outputs: { flag: selector } } } };
    const fTrace = render(evaluate(exprTrace, ctx));
    const fTraj = render(evaluate(exprTraj, ctx));
    const rTrace = run(dir, "check-traceability", fTrace);
    const rTraj = run(dir, "check-trajectory", fTraj);
    const got = { flag: fTrace, trace: rTrace.status === 0 ? "pass" : "fail", traj: rTraj.status === 0 ? "pass" : "fail" };
    const tagsOk = (!c.traceTag || rTrace.out.includes(`FAIL  ${c.traceTag}`)) && (!c.trajTag || rTraj.out.includes(`FAIL  ${c.trajTag}`));
    const ok = got.flag === c.flag && fTraj === c.flag && got.trace === c.trace && got.traj === c.traj && tagsOk;
    if (!ok) failed += 1;
    console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}`);
    if (!ok) {
      console.log(`      expected flag=${JSON.stringify(c.flag)} traceability=${c.trace}${c.traceTag ? ` ${c.traceTag}` : ""} trajectory=${c.traj}${c.trajTag ? ` ${c.trajTag}` : ""}; got flag=${JSON.stringify(got.flag)}/${JSON.stringify(fTraj)} traceability=${got.trace} trajectory=${got.traj}`);
      for (const line of `${rTrace.out}${rTraj.out}`.split("\n").filter((l) => l.startsWith("FAIL  ["))) console.log(`      ${line}`);
    }
  } finally {
    for (const d of made) rmSync(d, { recursive: true, force: true });
  }
}
console.log(`\nScope: ${cases.length} scenario(s)`);
console.log(`Result: ${failed ? `FAIL, ${failed} scenario(s)` : "PASS"}`);
process.exit(failed ? 1 : 0);
