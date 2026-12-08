import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import test from "node:test";

const root = process.cwd();
const ci = readFileSync(join(root, ".github/workflows/ci.yml"), "utf8");

test("PD-16 PR validation invokes the reviewed incremental acceptance scope", () => {
  assert.match(
    ci,
    /check-acceptance-methods\.mjs\s+--mode=artifact\s+--change\s+add-content-foundation\s+--incremental/,
    "PR CI must consume the reviewed PD-16 applicability mechanism",
  );
});

test("PD-16 incremental acceptance runs after Playwright evidence exists", () => {
  const e2e = ci.indexOf("- name: E2E tests");
  const setup = ci.indexOf("- name: S0 setup E2E tests");
  const incremental = ci.indexOf("- name: Incremental acceptance (PD-16)");
  assert.ok(e2e >= 0 && setup >= 0 && incremental >= 0, "required CI steps must exist");
  assert.ok(e2e < incremental && setup < incremental, "acceptance must consume fresh Playwright evidence");
});

test("PD-16 full acceptance remains a push-to-main release check", () => {
  assert.match(ci, /name: Final release acceptance[\s\S]*?check-acceptance-methods\.mjs\s+--mode=artifact/);
  assert.match(ci, /Final release acceptance[\s\S]*?github\.event_name\s*!=\s*'pull_request'/);
});

// Deliberate change (PR #4 review 4846092720 + 4846092966, owner approval
// docs/qa/improvements/PD-16/owner-approval-pr4-review.md): the archived-slice
// consumer now owes every dueSlice-2 obligation. NFR-7 (schedule decision
// pending) and NFR-26/27/31 (no scenario-bound evidence) are NOT-EARNED, so the
// consumer must fail on exactly those obligations. Reads this checkout's local
// Playwright output, as before.
test("PD-16 archived slice consumer fails only on the unearned dueSlice-2 obligations", () => {
  const result = spawnSync(process.execPath, [
    "scripts/check-acceptance-methods.mjs",
    "--mode=artifact",
    "--change",
    "add-content-foundation",
    "--incremental",
  ], { cwd: root, encoding: "utf8" });
  const output = `${result.stdout}\n${result.stderr}`;
  assert.notEqual(result.status, 0, output);
  assert.match(result.stdout, /102 current scenario part\(s\); 23 later part\(s\)/);
  assert.match(result.stdout, /Result: NOT-EARNED/);
  const problems = result.stderr.split("\n").filter((line) => /^(?:FAIL|NOT-EARNED) \[slice-evidence\]/.test(line));
  assert.ok(problems.some((line) => / Due obligation NFR-7 /.test(line)), output);
  assert.deepEqual(problems.filter((line) => !/\] Due obligation (?:NFR-7|NFR-26|NFR-27|NFR-31) [a-z-]+ \(approved dueSlice 2\) lacks scenario proof/.test(line)), [], output);
});
