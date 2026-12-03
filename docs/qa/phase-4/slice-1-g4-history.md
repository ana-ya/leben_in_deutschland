# Slice 1 G4 history and process audit

Audit date: 2026-12-02 (Europe/Berlin). Fresh independent process-auditor; on demand. Scope: gate chain and retained reports, not product correctness or slice acceptance. The owner extended the usual read/write scope to the three checker implementations, capability plan, trace ledger, proposal folders and this report. No product, checker, lock, CI or ledger edit was performed by this audit.

Input snapshot: `trace/ledger.jsonl` SHA-256 `1fb2a562ff6152f2c598d8f982ee672886b5ff3784d8765fe92b2fdccce0454d`; event selection reads the original records without modifying them.

## Historical 11: retained observations, not 11 current missing product capabilities

`trace/process-health.json` (2026-12-02T00:35:05.923Z) reports lifetime count 11 over 170 events. All eleven ledger entries have `scope_n: 0`, `exitCode: 0`, `meta.productCode: true`, **`meta.status: "NOT-EARNED"` and `meta.notEarned: true`**. Ten are Phase 0; one is Phase 1. The generator's predicate (`scripts/ledger-report.mjs:179–183`) counts them despite that explicit classification; its human output calls them vacuous passes. This distinguishes a recorded exit-code risk from a proven false PASS narrative. Raw stdout is absent from these event objects, so status metadata alone cannot prove that each original checker printed PASS or that downstream consumers treated it as a pass.

The independently retained trajectory output does prove a live raw PASS over zero scope (`slice-1-resume-battery.txt:418–423`). That remains PD-5. A fresh recurrence after implementation commit `5dcd586` is retained in `slice-1-g4-current-trajectory.txt`: scope 0 archived slices, raw PASS, exit 0. This is a current mechanism defect, so no cutoff may pretend it was fixed before that run. For test/eval historical events, later nonempty successful runs establish delivered evidence, not repaired zero-scope behavior. Never infer mechanism resolution from a new green run with different scope.

| Ledger line | Exact event timestamp (UTC) | Check | Recorded phase | Current debt / mechanism distinction |
|---|---|---|---|---|
| 26 | 2026-11-30T09:52:16.416Z | trajectory | 0 | No archive is expected before slice 1 archive; raw PASS/exit 0 remains reproduced (PD-5). Mechanism unresolved. |
| 32 | 2026-11-30T09:52:17.367Z | unit-tests | 0 | Unit evidence now exists (28 files / 388 passed, resume battery:24–30); zero-scope behavior repair not established. |
| 33 | 2026-11-30T09:52:18.041Z | db-integration-tests | 0 | Synthetic integration evidence now exists (7 files / 66 passed, resume battery:110–116); this is not a real-DB claim. Zero-scope repair not established. |
| 34 | 2026-11-30T09:52:18.848Z | browser-e2e-tests | 0 | Still 0 E2E files, explicitly SKIP-pending (resume battery:128–130). Browser UI belongs to slice 2 onward; no E2E success earned. |
| 35 | 2026-11-30T09:52:18.907Z | eval-ratchet | 0 | Three synthetic eval cases now exist (resume battery:427–438); zero-case path repair not established. CI wiring is separate PD-14. |
| 58 | 2026-11-30T12:42:50.828Z | trajectory | 0 | No archive is expected before slice 1 archive; raw PASS/exit 0 remains reproduced (PD-5). Mechanism unresolved. |
| 64 | 2026-11-30T12:42:51.731Z | unit-tests | 0 | Unit evidence now exists (28 files / 388 passed, resume battery:24–30); zero-scope behavior repair not established. |
| 65 | 2026-11-30T12:42:52.308Z | db-integration-tests | 0 | Synthetic integration evidence now exists (7 files / 66 passed, resume battery:110–116); this is not a real-DB claim. Zero-scope repair not established. |
| 66 | 2026-11-30T12:42:53.122Z | browser-e2e-tests | 0 | Still 0 E2E files, explicitly SKIP-pending (resume battery:128–130). Browser UI belongs to slice 2 onward; no E2E success earned. |
| 67 | 2026-11-30T12:42:53.181Z | eval-ratchet | 0 | Three synthetic eval cases now exist (resume battery:427–438); zero-case path repair not established. CI wiring is separate PD-14. |
| 96 | 2026-11-30T16:27:11.503Z | trajectory | 1 | No archive is expected before slice 1 archive; raw PASS/exit 0 remains reproduced (PD-5). Mechanism unresolved. |

The labels “resolved historical claim” and “mechanism resolved” are separate. No historical event is deleted, re-timestamped or blanket waived here. Their original observations remain retained; none receives a new resolved mechanism disposition from this audit. Their present effects are: unit/integration/eval evidence gaps superseded by bounded nonempty runs; E2E capability scheduled later; trajectory archive scope not earned yet with a still defective raw verdict; common lifetime classification/recovery defect PD-15.

## Executed mechanism reproduction

Evidence: `docs/qa/phase-4/slice-1-g4-history-fixture.txt`. Two scripts were copied byte-for-byte unchanged into a throwaway directory, with SHA-256 recorded. Four isolated cases ran:

| Fixture | Observed digest | Strict ratchet | Meaning |
|---|---|---|---|
| Actual eleven retained entries + one synthetic successful scope-1 event | vacuous 11, NOT-EARNED 11 | exit 1 | New good evidence cannot reduce the lifetime counter. |
| Separate healthy synthetic history | vacuous 0 | exit 0 | Positive control isolates the count guard. This is never a proposal to replace the real ledger. |
| Explicit synthetic SKIP-pending, product present, scope 0 / exit 0 | vacuous 1, NOT-EARNED 0 | exit 1 | Predicate cannot distinguish an honest skip from false success. |
| Explicit synthetic PASS, product present, scope 0 / exit 0 | vacuous 1 | exit 1 | Correct negative guard that must survive any improvement. |

This is defect reproduction with healthy/negative controls, **not post-fix red→green verification**. There is no proposed checker implementation applied. The production/default/release guards remain unchanged and red where recorded. The copied reporter's PASS means “digest generated”; it is not gate clearance. No `--update`/`--init-lock` ran in this audit.

## Corrections: claim disposition versus root-cause repair

| Correction | Owner disposition | Supported conclusion | Remaining mechanism/backlog |
|---|---|---|---|
| COR-1 | resolved | G0 evidence eventually supplied; see its disposition and phase-0 QA pointers. | G0 weak fold remains PD-11; COR closure does not fix it. |
| COR-2 | resolved | Erroneous “never switches off” claim corrected and PD-12 history-aware fail-closed fix has 20-scenario red/green evidence. | PD-12 remains proposed until registry metric condition is satisfied; zero-prefixed phase edge case is PD-13. |
| COR-3 | waived | Exactly six Future deployment requirements, expiring at public-deployment milestone. | No global G4 waiver; mechanism still needed at that future milestone. |
| COR-4 | resolved | Wrong image count amended through owner-approved requirements decisions; evidence in disposition. | This corrects source/model facts, not a gate implementation. |
| COR-5 | resolved | Final count-agnostic 460-auto/0-hand evidence and explicit owner disposition retained. | This corrects measured claim; no audit/build/quality/G4 waiver follows. |

All five original correction artifacts remain untouched. Existing PD-1 through PD-13 IDs and statuses remain unchanged. Current registry annotations distinguish evidence supersession from landed fixes. PD-14 is reconciled as **proposed**, owner approved and locally applied per `slice-1-pd14-application.txt`; implementation commit `5dcd586` is parent-reported and independently reviewed locally (`slice-1-followup-independent-review.md`); actual GitHub CI/retro confirmation remains outstanding. Its earlier proposal's “unapplied” wording describes its preparation snapshot, not current application state.

## Inherited backlog status (IDs and statuses preserved)

These are registry classifications, not new independent validations of every historical patch. Original evidence and resolution conditions remain in `docs/qa/process-defects.json`.

| ID | Preserved status | Audit distinction |
|---|---|---|
| PD-1 | proposed | Release PR wiring landed with recorded regression proof; next-retro metric confirmation is still the registry condition. |
| PD-2 | open | G2 weak fold is not repaired merely by baseline specs now existing. |
| PD-3 | open | G8 weak fold is not UAT evidence; no UAT approval inferred. |
| PD-4 | open | Local proposal relocation is a workaround; original framework queue/template incompatibility remains. |
| PD-5 | open | Live raw trajectory PASS over zero scope remains reproduced; historical11 additionally needs classification nuance (PD-15). |
| PD-6 | proposed | Vision checker built and reviewed; first due evidence/mandatory live workflow belongs to scheduled UI slices. |
| PD-7 | open | Zero current headline divergence does not prove reporter separated unmet acceptance from claim-divergence semantics. |
| PD-8 | open | Dirty-streak metric still includes 170 events in digest; root-cause repair not evidenced. |
| PD-9 | open | Merge hygiene/release naming distinction remains a proposal. |
| PD-10 | open | Prior sequential fallback documented as an improvisation; no governed-fallback telemetry repair evidenced here. |
| PD-11 | open | COR-1 claim resolved; incomplete G0 fold remains. |
| PD-12 | proposed | COR-2 includes landed history-aware fix and 20-scenario proof; registry awaits its metric-confirmation condition. |
| PD-13 | open | Owner-selected zero-prefixed history edge-case backlog; no local fix inferred. |

## Backlog and safe next decision

PD-5 retains the actual empty-scope raw verdict defect. PD-15 addresses classification plus the impossible lifetime recovery rule, without hiding history or clearing PD-5. PD-16 separately covers acceptance lifecycle scoping (see its proposal and acceptance classification report). Current classification has 215 pairs: 16 slice-1 local, 141 later-MVP, 58 Future; 181 global failures split 131 later-MVP / 50 Future. These pair counts do not resolve scenario splits: FR-85 README/ingestion evidence is due now but fresh-clone S1 may bind to slice 4 rather than shell slice 2; NFR-37 loader checks are due now but rendered question switching needs an explicit later binding (candidate slice 5). Those bindings remain proposed and blocking until settled; a requirement-ID allowlist is insufficient. PD-2/3/11 weak gate folds and the other inherited items stay open. PD-6's mechanism exists but first-due visual evidence remains slice 2/5 as scheduled; no fresh vision pass is claimed here.

Any future historical-disposition mechanism must identify exact immutable events and their positive resolution evidence; unknown/undispositioned/new events remain red. A timestamp cutoff, blanket subtraction of 11, manual digest edit, or widened baseline is insufficient. New false PASS over zero evidence must still fail default and release checks. No proposed mechanism is implemented or authorized by this audit. No archive, release or slice-2 start is approved.

## Artifact validation and limits

Executed registry validation after reconciliation: 16 contiguous PD IDs; original 13 ID/status pairs unchanged; required top-level/defect/metric/proposedFix keys present; every new defect evidence quote occurs verbatim in its named file; each new proposal path exists. Python `jsonschema` is unavailable, so this is a required-field/reference check, **not full JSON Schema validation**. Inherited PD-12/PD-13 lacked the required `metric.expectedMovement` field; each now copies its existing `metric.target` verbatim, preserving target semantics and statuses.

Final registry counts: P0 3, P1 7, P2 6; open 10, proposed 6. No inherited defect was resolved or waived by this audit. Top active producer defect remains PD-5 (raw trajectory PASS over zero scope); the independently classified G4 acceptance/process accounting proposals are PD-15/16. No checker repair, post-fix green suite, global G4 success or archive approval is claimed.
