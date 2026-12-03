// Regression: PD-5. Execute installed root mechanisms, never proposal candidates.
// Consumer boundary: only the hook's actual stage-5 block is evaluated; unrelated
// content/lint/typecheck/trace gates are outside this test, not claimed verified.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import test from "node:test";

const root = fileURLToPath(new URL("../", import.meta.url));
const producer = readFileSync(join(root, "scripts/check-trajectory.mjs"), "utf8");
const hook = readFileSync(join(root, "scripts/hooks-pre-commit.mjs"), "utf8");
for (const [name, source] of [["check-trajectory", producer], ["hooks-pre-commit", hook]]) {
  console.log(`PD-5 tested scripts/${name}.mjs SHA256 ${createHash("sha256").update(source).digest("hex")}`);
}
const put = (dir, path, body) => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), body);
};
function fixture(t, phase = 4, product = true) {
  const dir = mkdtempSync(join(tmpdir(), "pd5-current-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  put(dir, "scripts/check-trajectory.mjs", producer);
  put(dir, "docs/current-state.md", `Current phase: ${phase}\n`);
  if (product) put(dir, "app/page.tsx", "export default function Page() { return null; }\n");
  return dir;
}
function run(dir, args = []) {
  return spawnSync(process.execPath, ["scripts/check-trajectory.mjs", ...args], { cwd: dir, encoding: "utf8" });
}
function assertVerdict(dir, result, verdict, exit, count = 0) {
  // Assert all three surfaces before exit status to expose the false PASS.
  assert.match(result.stdout, new RegExp(`^Result: ${verdict}(?:,|$)`, "m"));
  assert.match(readFileSync(join(dir, "docs/qa/trajectory-report.md"), "utf8"), new RegExp(`^Result: ${verdict}(?:,|$)`, "m"));
  const audit = JSON.parse(readFileSync(join(dir, "trace/trajectory.json"), "utf8"));
  assert.equal(audit.result, verdict);
  assert.equal(audit.slices.length, count);
  assert.equal(result.status, exit, result.stderr);
  return audit;
}
function archive(dir, { clean = true, trailer = true, complete = true } = {}) {
  const base = "openspec/changes/archive/2026-12-02-example";
  put(dir, `${base}/design.md`, "Synthetic design\n");
  if (complete) put(dir, `${base}/tasks.md`, "- [x] Synthetic task\n");
  put(dir, `${base}/review-findings.json`, JSON.stringify({ clean }));
  const git = (args) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env: { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" } });
  git(["init", "-q"]);
  git(["add", "."]);
  git(["-c", "core.hooksPath=/dev/null", "-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "-c", "commit.gpgsign=false", "commit", "-qm", trailer ? "Synthetic archive\n\nSlice: example" : "Synthetic archive without trailer"]);
}

for (const flags of [[], ["--release"]]) {
  test(`PD-5 empty product ${flags.join(" ") || "default"}: NOT-EARNED on every surface, exit1`, (t) => {
    const dir = fixture(t);
    assertVerdict(dir, run(dir, flags), "NOT-EARNED", 1);
  });
}
test("PD-5 build-phase claim alone makes empty scope NOT-EARNED", (t) => {
  const dir = fixture(t, 4, false);
  assertVerdict(dir, run(dir), "NOT-EARNED", 1);
});
test("PD-5 pre-build empty scope is visibly SKIP-pending, exit0", (t) => {
  const dir = fixture(t, 0, false);
  assertVerdict(dir, run(dir), "SKIP-pending", 0);
});
test("PD-5 release never accepts pre-build empty scope", (t) => {
  const dir = fixture(t, 0, false);
  assertVerdict(dir, run(dir, ["--release"]), "NOT-EARNED", 1);
});
test("PD-5 nonempty clean archive with real Git Slice trailer earns release PASS", (t) => {
  const dir = fixture(t);
  archive(dir);
  const audit = assertVerdict(dir, run(dir, ["--release"]), "PASS", 0, 1);
  assert.equal(audit.slices[0].trailerCommits, 1);
  assert.equal(audit.slices[0].reviewEvidence, "clean");
  assert.equal(audit.slices[0].processComplete, true);
});
test("PD-5 generated trajectory evidence commits do not create a freshness cycle", (t) => {
  const dir = fixture(t);
  archive(dir);
  put(dir, "docs/qa/trajectory-report.md", "generated\n");
  put(dir, "trace/trajectory.json", "{}\n");
  put(dir, "trace/ledger.jsonl", "generated\n");
  execFileSync("git", ["add", "docs/qa/trajectory-report.md", "trace/trajectory.json", "trace/ledger.jsonl"], { cwd: dir });
  execFileSync("git", ["-c", "core.hooksPath=/dev/null", "-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "-c", "commit.gpgsign=false", "commit", "-qm", "Generated trajectory evidence\n\nSlice: example\n\nRefs: PD-5"], { cwd: dir });
  const audit = assertVerdict(dir, run(dir, ["--release"]), "PASS", 0, 1);
  assert.equal(audit.slices[0].trailerCommits, 1, "strictly generated evidence must not inflate the trailer count");
});
for (const [name, options, check] of [["unclean review", { clean: false }, "review-evidence"], ["missing trailer", { trailer: false }, "trailer"], ["incomplete process", { complete: false }, "process"]]) {
  test(`PD-5 release rejects nonempty ${name}`, (t) => {
    const dir = fixture(t);
    archive(dir, options);
    const result = run(dir, ["--release"]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /^Result: FAIL/m);
    const audit = JSON.parse(readFileSync(join(dir, "trace/trajectory.json"), "utf8"));
    assert.ok(audit.failures.some((f) => f.check === check));
  });
}
for (const kind of ["missing", "stale"]) {
  test(`PD-5 --check-fresh rejects ${kind} report even with clean earned archive`, (t) => {
    const dir = fixture(t);
    archive(dir);
    if (kind === "stale") put(dir, "docs/qa/trajectory-report.md", "stale\n");
    const result = run(dir, ["--release", "--check-fresh"]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /^Result: FAIL/m);
    assert.match(result.stderr, /FAIL\s+\[freshness\]/);
    if (kind === "stale") assert.equal(readFileSync(join(dir, "docs/qa/trajectory-report.md"), "utf8"), "stale\n");
  });
}

const stageStart = hook.indexOf("// 5 — trajectory");
const stageEnd = hook.indexOf('run("git", ["add", "docs/qa/trajectory-report.md"', stageStart);
assert.ok(stageStart >= 0 && stageEnd > stageStart, "actual hook stage-5 boundary must exist");
const stage = hook.slice(stageStart, stageEnd);
const emptyAudit = { generatedBy: "scripts/check-trajectory.mjs", result: "NOT-EARNED", slices: [], failures: [], overlaps: [] };
function localConsumer(dir) {
  let output = "";
  runInNewContext(stage, {
    process: { execPath: process.execPath, stdout: { write: (s) => { output += s; } }, stderr: { write: (s) => { output += s; } } },
    console: { log: (s) => { output += `${s}\n`; } },
    spawnSync: (file, args, options) => spawnSync(file, args, { ...options, cwd: dir }),
    readFileSync: (path, encoding) => readFileSync(join(dir, path), encoding),
    run: (file, args) => execFileSync(file, args, { cwd: dir, stdio: "pipe" }),
  });
  return output;
}
// Synthetic producer transport only: actual hook decision logic above is intact.
// This lets us exercise results no honest producer should generate.
function transport(dir, { audit = emptyAudit, stdout = "Result: NOT-EARNED\n", status = 1, missing = false, raw } = {}) {
  const script = `import { mkdirSync, writeFileSync } from "node:fs";\nmkdirSync("trace", { recursive: true });\n${missing ? "" : `writeFileSync("trace/trajectory.json", ${JSON.stringify(raw ?? JSON.stringify(audit))});`}\nprocess.stdout.write(${JSON.stringify(stdout)});\nprocess.exit(${JSON.stringify(status)});\n`;
  put(dir, "scripts/check-trajectory.mjs", script);
}
test("PD-5 local consumer accepts only exact empty NOT-EARNED exit1 and states limitation", (t) => {
  const dir = fixture(t);
  transport(dir);
  assert.match(localConsumer(dir), /NOT-EARNED archive trajectory retained; local milestone only, archive\/merge still blocked/);
});
for (const [name, input] of [
  ["malformed JSON", { raw: "{" }],
  ["missing JSON", { missing: true }],
  ["null audit", { audit: null }],
  ["unknown stdout", { stdout: "Result: UNKNOWN\n" }],
  ["no stdout verdict", { stdout: "Scope: 0 archived slice(s)\n" }],
  ["contradictory final verdict", { stdout: "Result: NOT-EARNED\nResult: FAIL\n" }],
  ["wrong producer", { audit: { ...emptyAudit, generatedBy: "unknown" } }],
  ["unknown JSON verdict", { audit: { ...emptyAudit, result: "UNKNOWN" } }],
  ["real failures", { audit: { ...emptyAudit, failures: [{ check: "freshness" }] } }],
  ["nonempty scope", { audit: { ...emptyAudit, slices: [{}] } }],
  ["scope overlaps", { audit: { ...emptyAudit, overlaps: [{}] } }],
  ["missing failure array", { audit: { ...emptyAudit, failures: undefined } }],
  ["wrong exit code", { status: 2 }],
]) {
  test(`PD-5 local consumer rejects ${name}`, (t) => {
    const dir = fixture(t);
    transport(dir, input);
    assert.throws(() => localConsumer(dir));
  });
}
test("PD-5 actual producer + local consumer retain empty debt while release stays blocked", (t) => {
  const dir = fixture(t);
  const output = localConsumer(dir);
  assert.match(output, /local milestone only, archive\/merge still blocked/);
  assertVerdict(dir, run(dir, ["--release"]), "NOT-EARNED", 1);
});
