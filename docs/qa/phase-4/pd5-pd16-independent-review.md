# PD-5 / PD-16 focused independent review

Date: 2026-12-03 (Europe/Berlin)

Scope: trajectory freshness filtering, archived-slice incremental acceptance,
PR workflow wiring, and the PD-1/PD-12 release protections. No product-slice
behavior or later-slice implementation was reviewed.

## Executed evidence

- `node --test tests/pd5-trajectory.test.mjs`: 27 passed, 0 failed.
- `node --test tests/pd16-acceptance.test.mjs tests/pd16-source-binding.test.mjs tests/pd16-ci-incremental.test.mjs`: 47 passed, 0 failed.
- Combined focused run after correction: 74 passed, 0 failed.
- `node scripts/check-acceptance-methods.mjs --mode=artifact --change add-content-foundation --incremental`: PASS; 90 current parts checked, 30 later parts and 215 method pairs retained.
- `node tests/ci-release-mode.test.mjs`: PASS; PD-1 and PD-12 scenarios remain covered.

## Finding and disposition

The first implementation accepted unrelated archived directories when only
design/tasks/review files existed. That could have omitted a later slice's
reviewed applicability union. The corrected implementation fails closed when
any additional archive is not represented by the selected PD-16 union. No
later obligation is converted into a pass.

Trajectory filtering is exact-path only (`docs/qa/trajectory-report.md`,
`trace/trajectory.json`, `trace/ledger.jsonl`). A commit touching any other
path remains a counted Slice event, preserving invalidation for source, test,
specification, and hand-authored evidence changes.

## Gate boundary

PRs run the PD-16 incremental consumer. Pushes to `main`/`master` retain the
complete-MVP artifact consumer. PD-1 release-mode selection, PD-12 history
protection, dependency/build checks, and final release gates are unchanged.

Integrity was intentionally WARN-only until the approved reseal commit; no
gate drift was bypassed.
