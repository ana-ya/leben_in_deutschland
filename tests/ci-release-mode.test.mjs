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
//
// PD-12 scenarios: release mode must not silently deactivate. Once the capability plan,
// an OpenSpec change or a Phase >= 4 record has ever been committed, deleting them (even
// all of them) must keep release mode ON, and the CI release step must fail closed when
// history cannot be read. The selector is run through the REAL `id: release` step of
// ci.yml (bash -eo pipefail, as Actions runs it), so a swallowed exit code is caught too.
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
function fixture({ plan, change, phaseRecord, deleteAfter = [], shallow, history, noGit }) {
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
  put("openspec/changes/archive/.gitkeep", ""); // tracked in the real repo; must never count as a change
  if (phaseRecord) put("docs/current-state.md", "# Current State\n\n- **Current phase:** Phase 4\n");
  if (plan) put("docs/mvp-capability-plan.md", "# Plan\n\n- add-fixture: FR-1\n");
  const archived = "openspec/changes/archive/2026-12-01-add-fixture";
  if (change === "unarchived") put("openspec/changes/add-fixture/proposal.md", "# add-fixture\n");
  if (change === "archived" || change === "archived-unreviewed") {
    put(`${archived}/proposal.md`, "# add-fixture\n");
    put(`${archived}/design.md`, "# design\n");
    put(`${archived}/tasks.md`, "- [x] done\n");
    if (change === "archived") put(`${archived}/review-findings.json`, '{"clean": true}\n');
  }
  if (noGit) return dir;
  git(dir, "init", "-q");
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "-m", "fixture\n\nSlice: add-fixture");
  if (history) history({ dir, put, commit: (msg) => { git(dir, "add", "-A"); git(dir, "commit", "-q", "--allow-empty", "-m", msg); }, git: (...a) => git(dir, ...a) });
  if (deleteAfter.length) {
    const paths = { plan: "docs/mvp-capability-plan.md", state: "docs/current-state.md" };
    git(dir, "rm", "-q", ...deleteAfter.map((k) => paths[k]));
    git(dir, "commit", "-q", "-m", `chore: remove ${deleteAfter.join(" and ")}`);
  }
  if (shallow) {
    const clone = mkdtempSync(join(tmpdir(), "ci-release-mode-shallow-"));
    rmSync(clone, { recursive: true, force: true });
    git(tmpdir(), "clone", "-q", "--depth", "1", `file://${dir}`, clone);
    rmSync(dir, { recursive: true, force: true });
    return clone;
  }
  return dir;
}

// The `id: release` step's run: script, exactly as ci.yml has it.
function releaseStepScript() {
  const lines = ciYml.split("\n");
  const at = lines.findIndex((l) => /^\s*id:\s*release\s*$/.test(l));
  if (at === -1) throw new Error("ci.yml: no step with `id: release`");
  for (let i = at + 1; i < lines.length; i += 1) {
    const m = lines[i].match(/^(\s*)run:\s*(.*)$/);
    if (!m) {
      if (/^\s*-\s/.test(lines[i])) break;
      continue;
    }
    if (m[2] !== "|" && m[2] !== "|-") return m[2];
    const block = [];
    const indent = m[1].length;
    for (const l of lines.slice(i + 1)) {
      if (l.trim() && l.length - l.trimStart().length <= indent) break;
      block.push(l.trim());
    }
    return block.join("\n");
  }
  throw new Error("ci.yml: release step has no run:");
}
const RELEASE_STEP = releaseStepScript();
// Keep git from discovering an enclosing repository above the temp dir (matters for the non-git fixture).
const CEILING = { GIT_CEILING_DIRECTORIES: tmpdir() };
function runReleaseStep(dir) {
  const out = join(dir, ".github-output");
  writeFileSync(out, "");
  const r = spawnSync("bash", ["--noprofile", "--norc", "-eo", "pipefail", "-c", RELEASE_STEP], { cwd: dir, encoding: "utf8", env: { ...ENV, ...CEILING, GITHUB_OUTPUT: out } });
  const m = readFileSync(out, "utf8").match(/^flag=(.*)$/m);
  rmSync(out, { force: true });
  return { failed: r.status !== 0, flag: m ? m[1].trim() : "", stderr: r.stderr };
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
const STATE = (n, extra = "") => `# Current State\n\n- **Current phase:** Phase ${n}\n${extra}`;
const pr = (base) => ({ event_name: "pull_request", ref_name: "7/merge", base_ref: base });
const push = (branch) => ({ event_name: "push", ref_name: branch, base_ref: "" });
const cases = [
  { name: "PR → main, unarchived change: release hygiene FAILS on the PR", github: pr("main"), plan: true, change: "unarchived", flag: "--release", trace: "fail", traceTag: "[active-changes]", traj: "fail", trajResult: "NOT-EARNED" },
  { name: "PR → master, unarchived change: release hygiene FAILS on the PR", github: pr("master"), plan: true, change: "unarchived", flag: "--release", trace: "fail", traceTag: "[active-changes]", traj: "fail", trajResult: "NOT-EARNED" },
  { name: "PR → main, archived change with clean review: PASSES", github: pr("main"), plan: true, change: "archived", flag: "--release", trace: "pass", traj: "pass" },
  { name: "PR → main, archived change without review evidence: trajectory FAILS on the PR", github: pr("main"), plan: true, change: "archived-unreviewed", flag: "--release", trace: "pass", traj: "fail", trajTag: "[review-evidence]" },
  { name: `PR → main as CI checks it out (merge commit, ${fullHistory ? "full history" : "shallow clone"}), archived slice with trailer on an earlier commit: PASSES`, github: pr("main"), plan: true, change: "archived", ciCheckout: true, flag: "--release", trace: "pass", traj: "pass" },
  { name: "PR → feature branch (stacked PR), unarchived change: no release flag", github: pr("feature/slice-a"), plan: true, change: "unarchived", flag: "", trace: "pass", traj: "pass" },
  { name: "PR → main before the capability plan (Phases 0–2): no release flag", github: pr("main"), plan: false, change: "none", flag: "", trace: "pass", traj: "pass" },
  { name: "PD-12: plan committed, then deleted (no changes, no phase record): release stays ON and traceability FAILS", github: pr("main"), plan: true, change: "none", deleteAfter: ["plan"], flag: "--release", trace: "fail", traceTag: "[plan-ownership]", traj: "fail", trajResult: "NOT-EARNED" },
  { name: "PD-12: plan AND Phase 4 record committed, then both deleted: release stays ON and traceability FAILS", github: pr("main"), plan: true, phaseRecord: true, change: "none", deleteAfter: ["plan", "state"], flag: "--release", trace: "fail", traceTag: "[plan-ownership]", traj: "fail", trajResult: "NOT-EARNED" },
  { name: "PD-12: shallow checkout after the plan was deleted (history unreadable): the CI release step FAILS closed", github: pr("main"), plan: true, change: "none", deleteAfter: ["plan"], shallow: true, step: "fail" },
  { name: "PD-12: only a Phase 4 record was ever committed, then lowered to Phase 3 (no plan, no change): release stays ON", github: pr("main"), plan: false, change: "none", reason: "claimed Phase >= 4 before",
    history: ({ put, commit }) => { put("docs/current-state.md", STATE(4)); commit("docs: phase 4"); put("docs/current-state.md", STATE(3)); commit("docs: phase 3"); },
    flag: "--release", trace: "fail", traceTag: "[plan-ownership]", traj: "fail", trajResult: "NOT-EARNED" },
  { name: "PD-12: lower-case \"**current phase:** phase 4\" header raised then lowered: release stays ON (case-insensitive, like the tree check)", github: pr("main"), plan: false, change: "none", reason: "claimed Phase >= 4 before",
    history: ({ put, commit }) => { put("docs/current-state.md", "# Current State\n\n- **current phase:** phase 4\n"); commit("docs: phase 4"); put("docs/current-state.md", "# Current State\n\n- **current phase:** phase 3\n"); commit("docs: phase 3"); },
    flag: "--release", trace: "fail", traceTag: "[plan-ownership]", traj: "fail", trajResult: "NOT-EARNED" },
  { name: "PD-12: only an OpenSpec change was ever committed, then deleted (no plan, no phase record): release stays ON", github: pr("main"), plan: false, change: "none", reason: "an OpenSpec change was committed before",
    history: ({ put, commit, git: g }) => { put("openspec/changes/add-x/proposal.md", "# add-x\n"); commit("spec: add-x"); g("rm", "-q", "-r", "openspec/changes/add-x"); commit("chore: drop add-x"); },
    flag: "--release", trace: "fail", traceTag: "[plan-ownership]", traj: "fail", trajResult: "NOT-EARNED" },
  { name: "PD-12: Phase 4 claim buried under > 1 MiB of later handoff edits: release stays ON (bounded queries)", github: pr("main"), plan: false, change: "none", reason: "claimed Phase >= 4 before",
    history: ({ put, commit }) => { put("docs/current-state.md", STATE(4)); commit("docs: phase 4"); for (let i = 0; i < 24; i += 1) { put("docs/current-state.md", STATE(3, `${String(i).repeat(1)}${"x".repeat(64 * 1024)}\n`)); commit(`docs: edit ${i}`); } },
    flag: "--release", trace: "fail", traceTag: "[plan-ownership]", traj: "fail", trajResult: "NOT-EARNED" },
  { name: "PD-12: Phase 4 claim that exists only in a merge commit (evil merge), later lowered: release stays ON", github: pr("main"), plan: false, change: "none", reason: "claimed Phase >= 4 before",
    history: ({ put, commit, git: g }) => {
      put("docs/current-state.md", STATE(2)); commit("docs: phase 2");
      g("checkout", "-q", "-b", "side"); put("docs/side.md", "side\n"); commit("docs: side");
      g("checkout", "-q", "main"); g("merge", "-q", "--no-ff", "--no-commit", "side");
      put("docs/current-state.md", STATE(4)); commit("Merge side into main");
      put("docs/current-state.md", STATE(3)); commit("docs: phase 3");
    },
    flag: "--release", trace: "fail", traceTag: "[plan-ownership]", traj: "fail", trajResult: "NOT-EARNED" },
  { name: "PD-12: a plan on an UNMERGED branch does not switch release mode on for PRs into main", github: pr("main"), plan: false, change: "none", ciCheckout: true,
    history: ({ put, commit, git: g }) => { g("checkout", "-q", "-b", "g3-plan"); put("docs/mvp-capability-plan.md", "# Plan\n\n- add-fixture: FR-1\n"); commit("docs: plan draft"); g("checkout", "-q", "main"); },
    flag: "", trace: "pass", traj: "pass" },
  { name: "PD-12 guard: loose files under openspec/changes (archive/.gitkeep, README.md, archive/.DS_Store) never count: release stays OFF", github: pr("main"), plan: false, change: "none",
    history: ({ put, commit }) => { put("openspec/changes/README.md", "about changes\n"); put("openspec/changes/archive/.DS_Store", "x"); commit("docs: notes"); },
    flag: "", trace: "pass", traj: "pass" },
  { name: "PD-12: not a git work tree: the CI release step FAILS closed", github: pr("main"), plan: false, change: "none", noGit: true, step: "fail" },
  { name: "push → main, unarchived change: still FAILS (unchanged behaviour)", github: push("main"), plan: true, change: "unarchived", flag: "--release", trace: "fail", traceTag: "[active-changes]", traj: "fail", trajResult: "NOT-EARNED" },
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
    const step = runReleaseStep(dir);
    if (c.step === "fail" || step.failed) {
      const direct = spawnSync("node", ["scripts/check-release-mode.mjs"], { cwd: dir, encoding: "utf8", env: { ...ENV, ...CEILING } });
      const ok = c.step === "fail" && step.failed && direct.status === 2 && direct.stdout === "" && /release mode UNKNOWN/.test(step.stderr);
      if (!ok) failed += 1;
      console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}`);
      if (!ok) console.log(`      expected the release step to ${c.step === "fail" ? "fail" : "succeed"}; it ${step.failed ? "failed" : `succeeded with flag=${JSON.stringify(step.flag)}`}${step.stderr ? `: ${step.stderr.trim().split("\n").pop()}` : ""}`);
      continue;
    }
    const selector = step.flag;
    if (c.reason && !step.stderr.includes(c.reason)) {
      failed += 1;
      console.log(`FAIL  ${c.name}\n      expected the selector's reason to include ${JSON.stringify(c.reason)}; got: ${step.stderr.trim()}`);
      continue;
    }
    const ctx = { github: c.github, steps: { release: { outputs: { flag: selector } } } };
    const fTrace = render(evaluate(exprTrace, ctx));
    const fTraj = render(evaluate(exprTraj, ctx));
    const rTrace = run(dir, "check-traceability", fTrace);
    const rTraj = run(dir, "check-trajectory", fTraj);
    const got = { flag: fTrace, trace: rTrace.status === 0 ? "pass" : "fail", traj: rTraj.status === 0 ? "pass" : "fail" };
    const tagsOk = (!c.traceTag || rTrace.out.includes(`FAIL  ${c.traceTag}`)) && (!c.trajTag || rTraj.out.includes(`FAIL  ${c.trajTag}`)) && (!c.trajResult || rTraj.out.includes(`Result: ${c.trajResult}`));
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
