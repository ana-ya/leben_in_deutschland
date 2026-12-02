import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const root = process.cwd();
const run = (args) => spawnSync(process.execPath, args, { cwd: root, encoding: "utf8" });

// PD-15 RED contract: the finite validator must verify one exact owner approval
// against all eleven immutable fingerprints and emit a machine-readable report.
const validation = run(["scripts/check-pd15-recovery.mjs"]);
assert.equal(validation.status, 0, validation.stdout + validation.stderr);
assert.match(validation.stdout, /PD-15 recovery: PASS/);
assert.ok(existsSync("docs/qa/improvements/PD-15/recovery-report.json"));

const report = JSON.parse(readFileSync("docs/qa/improvements/PD-15/recovery-report.json", "utf8"));
assert.equal(report.approval.eventCount, 11);
assert.equal(report.summary.effective, 11);
assert.equal(report.summary.unresolved, 0);
assert.equal(report.summary.historicalRecordsPreserved, true);
assert.equal(report.summary.rawPassRetained, true);

// The process ratchet must consume only this exact, verified report; a later
// non-empty success or an unrelated event is not historical recovery.
const digest = run(["scripts/ledger-report.mjs"]);
assert.equal(digest.status, 0, digest.stdout + digest.stderr);
const health = JSON.parse(readFileSync("trace/process-health.json", "utf8"));
assert.equal(health.metrics.zeroScopeObservations.recovered, 11);
const ratchet = run(["scripts/check-process-ratchet.mjs", "--strict"]);
assert.equal(ratchet.status, 1, ratchet.stdout + ratchet.stderr);
assert.match(ratchet.stdout + ratchet.stderr, /NOT-EARNED \(pending baseline/);
assert.doesNotMatch(ratchet.stdout + ratchet.stderr, /vacuous-pass/);
