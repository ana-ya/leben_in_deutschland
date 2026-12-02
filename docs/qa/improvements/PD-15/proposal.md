# PD-15: retain history and distinguish false success from truthful non-success

Status: exact narrow proposal, not approved or installed; PD-15 remains blocked on historical ambiguity. Evidence: `docs/qa/improvements/PD-15/regression-evidence.txt`. Existing historical observations and the superseded broader sketch remain recoverable in Git; this revision proposes only the exact candidate below.

## Minimal exact candidate added for owner review (2026-12-02)

The previous broader disposition-system sketch is intentionally narrowed here: no event resolution schema, timestamp cutoff, incident allowance, waiver, baseline11 or ratchet policy rewrite. Exact review surface: `docs/qa/improvements/PD-15/candidate.patch` changes only `scripts/qa-verify.mjs` and `scripts/ledger-report.mjs`; matching source snapshots end in `.candidate.txt`. No installation or lock change occurred.

Root cause is a framework contract mismatch: wrapper `meta.status` records its normalized verdict, losing the producer verdict; reporter counts exit0/scope0 even when wrapper says NOT-EARNED; guard2 treats that lifetime total as zero-only. Agent misuse would be declaring every historical observation a proven raw false PASS or treating new nonempty evidence as a mechanism repair. **Direct slice-1 blocker: yes**, the actual eleven ambiguous observations still block the unmodified guard. This narrow candidate does not unblock them and does not claim PD-15 resolved.

Minimal proposed behavior:

1. Add `meta.rawResult` to future qa-verify ledger records using the last raw Result token. Unknown tokens and absent verdicts remain unknown; old records are never backfilled.
2. Reporter retains every zero-scope observation in additive `metrics.zeroScopeObservations`, with timestamp/check, normalized/raw verdict and classification. Existing `vacuousPasses` now means confirmed false success **plus ambiguous observations**, so the existing zero-only guard needs no edit. Raw PASS always blocks even when exit1 or normalized FAIL; missing/unknown raw verdict and contradictory metadata block. Explicit consistent NOT-EARNED, SKIP-pending and nonzero FAIL are truthful non-success, not false successes. The known wrapper promotion from raw SKIP-pending to normalized NOT-EARNED is also truthful non-success; it earns no due evidence.
3. Keep all original ledger bytes, the existing hard guard, baseline direction rules and default/release behavior. No historical event is dispositioned. The eleven lack raw verdicts and therefore remain ambiguous/red even after an appended current nonempty success. A bare current successful run cannot clear a genuine historical false-success event either.

Truthful skip classification is **not an approval that the check is not due**. Due ownership and actual current-slice artifact evidence must be established separately (PD-16 / current-slice acceptance checks). This candidate changes only false-success accounting. Independent missing coverage remains red in the fixture; no skip is labeled an earned PASS or counted as artifact coverage. The process reporter's existing PASS still means digest generation only, never archive/release clearance.

### Executed proof

Evidence: `docs/qa/improvements/PD-15/regression-evidence.txt`; command `node docs/qa/improvements/PD-15/run-regression.mjs`. Source pins: `source-hashes.json`. The executable runner does not have a regular test filename, runs only explicitly, and uses temporary copies. Patch application is tested only in those copies.

Original RED: consistent synthetic raw NOT-EARNED/exit0/scope0 is counted as vacuous and fails strict guard. Candidate GREEN: same synthetic honest non-success and separately scheduled skip retain observation1/risk0, with independently nonempty coverage1/1; current nonempty earned evidence control also succeeds. Negative cases across default, strict and release+strict: actual historical11, historical11 plus nonempty run, new genuine false PASS, raw PASS with failed exit, absent/unknown raw verdict and normalized/top-level metadata contradictions all remain red. Missing health/baseline are strict NOT-EARNED; SKIP with missing due artifact still fails the independent coverage ratchet. No `--update` is run. Existing experimental default pending-baseline exit0 behavior remains unchanged and is not claimed as success.

The runner pins original ledger bytes at start and verifies them unchanged as a prefix after the run. Ambient tooling/concurrent work may append telemetry; before/after hashes and appended byte count are reported. Each isolated fixture's ledger is byte-identical before/after reporter+guard. There is no blanket eleven-event exclusion. RawResult parser cases are executed in isolation; a full qa-verify battery with the candidate wrapper was not run. No fabricated historical stdout, current gate clearance or independent reviewer verdict is supplied.

### Approval and remaining decision

Owner can approve this **accounting/provenance-only** exact two-file diff, its promotion into normal regression coverage, and a mechanical reseal of only those approved protected files. It does not authorize an event-disposition mechanism or guard weakening. A fresh independent review must validate the implementation before landing. If the owner needs historical ambiguity cleared, obtain authentic per-event raw evidence or separately approve a bounded evidence-backed disposition design; this proposal contains neither and all eleven remain blocking. No missing health/baseline is earned by classifying telemetry.

Rollback after an approved landing: revert that focused implementation commit together with seal/test changes. Proposal withdrawal requires no source rollback. Keep the original retained historical report and event pointers auditable; this revision supersedes only the larger implementation sketch, not the historical facts in `docs/qa/phase-4/slice-1-g4-history.md`.
