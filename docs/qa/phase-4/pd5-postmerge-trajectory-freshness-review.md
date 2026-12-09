# PD-18 post-merge trajectory freshness review

Reviewed: 2026-12-03 (Europe/Berlin) by an independent process-auditor.

## Finding

The post-merge `verify` job rejected the committed trajectory evidence because
`docs/qa/trajectory-report.md` was stale for merge commit
`a1665e97274d5874cd0c3f16a7b8b332585765dc`. This is a deferred Project Factory
framework improvement related to PD-5's trajectory freshness contract. The
freshness check is doing the safe thing by failing; the gap is the merge-path
producer/consumer sequencing, not product behavior.

## Executed evidence

| Check | Evidence | Meaning |
|---|---|---|
| Post-merge verify | [run 47076409483, job 144148696373](https://github.com/ana-ya/leben_in_deutschland/actions/runs/47076409483/job/144148696373) | `node scripts/check-trajectory.mjs --check-fresh` failed because `docs/qa/trajectory-report.md` was stale for merge commit `a1665e97274d5874cd0c3f16a7b8b332585765dc`. |
| PR incremental verify | [run 47076050291](https://github.com/ana-ya/leben_in_deutschland/actions/runs/47076050291) | The pre-merge incremental verification passed; the post-merge failure is a freshness/sequencing observation, not evidence of a slice-2 product regression. |
| Local handoff | This review records the orchestrator handoff claim above; no workflow, checker, or product file was changed or rerun as part of this bounded process record. | Evidence is retained without laundering the failed post-merge check into a pass. |

## Disposition and limits

The owner accepts this as a temporary limitation and non-waiver. It is not a
product defect and is not a current slice-2 blocker. Keep the strict
post-merge freshness failure visible. A future Project Factory improvement may
make the merge path generate or consume trajectory evidence for the exact merge
SHA before running `--check-fresh`; it must preserve strict failure for absent
or stale evidence and leave the PR incremental path unchanged.

No workflow, checker, specification, or product change was applied.
