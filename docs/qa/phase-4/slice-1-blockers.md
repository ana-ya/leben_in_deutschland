# Slice 1 remaining blockers — 2026-12-02

Slice 1 is not archived, merged or release-ready. Topic and hand-answer decisions are no longer blockers.

## Dependency audit

`npm audit --audit-level=high --json` exits 1. Evidence: `docs/qa/phase-4/slice-1-audit.json`.
Chain: `@fission-ai/openspec@2.1.1 → skills@1.8.1 → tar@7.5.24`; 3 high findings describe this one chain.
Advisory: [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm).
The affected range is >=7.5.22 <8.0.0. The dependency specialist found no supported upstream remediation:
`skills@1.9.1` still depends on tar ^7.5.22; tar 8 is a [breaking rewrite](https://github.com/isaacs/node-tar/releases/tag/v8.0.0).
The installed caller uses async file extraction, outside the advisory's synchronous-stream API, but this
assessment is not a waiver and does not satisfy the high-severity audit gate. Dependencies remain unchanged;
no override, forced downgrade or advisory suppression was introduced. A compatible upstream fix or reviewed
replacement requires validation before archive. Existing cross-spawn override remains untouched.

## Production builds

Default and `CONTENT_DIR=content/fixture` `npm run build` fail with Turbopack worker port binding:
`Operation not permitted (os error 1)`. A require_escalated retry of the default build also failed the same way.
Evidence: `docs/qa/phase-4/slice-1-build-evidence.txt`; baseline: `docs/qa/phase-4/slice-1-resume-baseline.txt`.
No code compilation success is claimed. Rerun both builds on a host permitting the worker's local port;
do not replace the required build with a different bundler and call it accepted.

## Remaining gate work

- Fresh review reports exist for correctness, security and spec compliance under `docs/qa/phase-4/slice-1-review-r2-*.md`.
  The dependency finding remains open in the consolidated review; no clean review gate is claimed.
- Real-data smoke passes the executed ingestion/check/negative guard probes, but its fixture-build step is blocked above.
- E2E has 0 test files and trajectory has 0 archived slices: visible empty scope, not a PASS.
- New coverage/eval baselines and all resume changes remain uncommitted. No push/deploy occurred.
- Run a fresh scoped review and any checks affected by the dependency remediation before archiving.

## COR-5 resolved by owner decision

The owner explicitly selected "Resolve COR-5 by evidence" on 2026-12-02. The independent process
auditor recorded the disposition while preserving the original correction. `node scripts/correct.mjs
--check` now exits 0; this is no longer a blocker. Evidence: the existing correction artifact and
`docs/qa/phase-4/slice-1-process-handoff.md`. It does not waive the remaining checks above/below.

## New baseline integrity is not sealed

`check:integrity` exits 0 for existing locked files but warns that the new coverage and eval
baselines are not in the factory lock. Evidence: `docs/qa/phase-4/slice-1-resume-battery.txt`.
They remain uncommitted and require review/commit plus the authorized sealing procedure before
claiming baseline integrity. No lockfile re-seal was performed or implicitly approved.

## Follow-up checkpoint (2026-12-02; supersedes prior blocker status)

- Dependency remediation implemented: scoped tar8.0.5 override; compatibility test and OpenSpec smoke
  pass; audit zero vulnerabilities. See `slice-1-audit-remediation-tests.txt` and `slice-1-audit-remediated.json`.
- Default and fixture Turbopack builds now exit0 with fresh cache and approved execution, no product/config
  change. See `slice-1-build-fresh-default.txt` and `slice-1-build-fresh-fixture.txt`. Earlier failures
  were environmental/cache-dependent. Diagnostic fixtures preserved outside project TypeScript scope.
- Owner approved PD14; exact CI eval step and27-entry seal applied. See `slice-1-pd14-application.txt`.
- Independent specialists hit usage limits before final review. No sealing commit or archive is earned.
- New G4 preflight is RED:182 artifact failures include later/Future requirements, and process ratchet
  fails on11 historical vacuous PASS entries. See `slice-1-final-gate-preflight.txt`. These require independent
  process proposals/approval; no history erased, default/release gate weakened or slice2 work started.

## G4 classification checkpoint (2026-12-02)

Supersedes earlier hypotheses of11 proven false PASS events: every historical candidate carries
NOT-EARNED metadata. PD15 records the classification/recovery defect; current raw trajectory
zero-scope PASS remains independently reproduced under PD5. No blanket resolved-event list exists.

Current contract accounting:16 slice1 local pairs have trace links;141pairs scheduled later MVP,
58Future. All181 current raw missing-artifact failures are later/Future pairs. Trace links alone
are not execution evidence or wholeG4 approval. Required completion debt includes current applicable
review/task/report/commit reconciliation and approved gate mechanism repairs.

Full classification and pending proposals: `slice-1-g4-classification.md`, `slice-1-g4-history.md`,
`docs/qa/improvements/PD-15/proposal.md`, `docs/qa/improvements/PD-16/proposal.md`.
Independent dependency+PD14 review is now complete and local commits are5dcd586/2f4e91f;
no push/archive/slice2. Default/release gates, ledger history and baseline floors were not weakened.

## Incremental milestone/proposal checkpoint (2026-12-02)

Previously uncommitted implementation, owner decisions and QA evidence are now grouped in
local commits dbd2aa5/52224b7/be9ffd8/b2f209e/6faa818. Current source milestone checks and build
pass; this is not G4 clearance. Delayed RED commit checkpoints are documented agent execution
failures, not framework blame or manufactured retrospective commits.

Exact bounded proposals, causal origin/direct-blocking status and requested owner decisions:
`slice-1-g4-fix-decisions.md`; independent review: `slice-1-g4-fix-proposal-review.md`.
PD5/15 candidates are tested only in isolated copies; PD16 execution bindings remain unresolved.
The PD15 narrow accounting fix does not clear any legacy ambiguity. No protected mechanism is
installed/waived, ledger history deleted, slice archived, branch pushed or slice2 started.
