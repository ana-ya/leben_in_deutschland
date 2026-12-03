# Direct slice 1 G4 fix decisions — 2026-12-02

Status: proposals only; no protected mechanism is modified. Independent review:
`docs/qa/phase-4/slice-1-g4-fix-proposal-review.md`.

| Defect | Root cause / affected files | Minimal proposed fix / proof | Direct slice1 blocker? / origin | Owner decision |
|---|---|---|---|---|
| PD-5 | `scripts/check-trajectory.mjs` emits PASS over empty archive; `scripts/hooks-pre-commit.mjs` unconditionally throws on nonzero. | Exact paired patch: truthful NOT-EARNED/exit1 for empty product/default/release scope; local hook accepts only structurally verified empty/pending archive audit, never real failures. Global/release stay strict. Original reproduction plus isolated candidate positives/negatives in `docs/qa/improvements/PD-5/`. | Yes, current G4 trajectory verdict defect. Framework producer/consumer contract defect. | Approve exact paired patch, promoted regression coverage and mechanical seal of only affected protected mechanisms; then implement/review normally. Not archive permission. |
| PD-16 | `scripts/check-acceptance-methods.mjs` globally merges obligations; `scripts/check-vision.mjs` only makes vision due after archive; no current-slice method/scenario schedule. | Approve binding ledger first, then explicit opt-in current-slice scope plus archived obligations, keeping default/final release complete MVP scope and existing negative/freshness checks. All215pairs retained;106active scenarios split120parts. 6 proposal consistency checks pass; unchanged runtime remains RED17cases (10 intended failures/7 preservation controls). | Yes, global audit currently blocks data-only slice on later evidence. Framework applicability mechanism gap. | Approve proposed scenario split: FR4 data1/render5&7; FR85 setup/ingestion1, switch2, actualS1=4; NFR37 loader1/render5; FR88 fixture1/CIwiring2. Execution bindings remain unresolved; this is NOT approval to install an unfinished checker. |
| PD-15 | `scripts/qa-verify.mjs` loses raw result provenance; `scripts/ledger-report.mjs` labels exit0/scope0 as false PASS; unchanged process ratchet blocks lifetime count. | Exact narrow two-file candidate adds rawResult to future records and conservative observation classification. All11 legacy records remain ambiguous/red. Shared isolated runner passes its positive/negative assertions, including retained11 remaining blocked. No guard floor, ledger or baseline changes. | Yes, historical accounting blocks current process gate. Framework provenance/accounting defect; historical raw verdict ambiguity is a genuine unresolved evidence limitation. | Optional approval of provenance/accounting-only patch+tests+mechanical seal. It cannot unblock the11. Authentic event-specific raw evidence or a separately reviewed bounded disposition mechanism is still required; none is proposed as already resolved. |

Exact review surfaces: `docs/qa/improvements/PD-5/proposal.md`, `PD-5/candidate.patch`,
`docs/qa/improvements/PD-15/proposal.md`, `PD-15/candidate.patch`,
`docs/qa/improvements/PD-16/proposal.md`, `PD-16/proposed-bindings.json`.

Priority: PD5, then approved PD16 binding/scope work; PD15 historical ambiguity remains explicit.
No timestamp cutoff, blanket historical resolution, waiver, floor reduction, history deletion,
or arbitrary requirement-ID exclusion is requested. Unrelated PDs stay in the consolidated backlog.

## Agent execution failures are separate

Delayed local commits and missing RED-only commit checkpoints were agent execution failures,
not caused by PD5/15/16. Original executed logs remain preserved and commits are not reconstructed.
Evidence: `docs/qa/phase-4/slice-1-tdd-sequencing-deviation.md`.
Future slices commit executed RED tests/evidence BEFORE implementation and GREEN separately.

A validated local milestone commit is not G4/archive/merge approval. Applicable gates still block
archive and merge. No push/archive/merge/history rewrite/slice2 work was performed.

## Owner decisions and native follow-up — 2026-12-02

Owner approved PD5 exact paired repair/reseal conditional on strict archive/release, and approved validating the PD16 slice-scoped approach against canonical sources. PD5 has native RED d24e4e9 then GREEN4187580, independent review and approved reseal (`docs/qa/improvements/PD-5/green-current.json`). Global gates remain strict.

PD16 source audit preserves every original duty but found a concrete FR85 schedule conflict requiring explicit owner reconciliation: README/ingestion prerequisite1, shell switching2, real fresh-clone S1 endpoint4 proposed. Until reconciled, no passing scoped gate is activated. Evidence: `pd16-binding-validation.md`, `docs/qa/improvements/PD-16/validated-bindings.json`. Current setup/source-free evidence is being collected independently; no later UI work is authorized.

PD15 practical recovery procedure is now proposed with exact incident identities, authentic retained evidence and independent review (`docs/qa/improvements/PD-15/recovery-procedure.md`, `recovery-independent-review.md`). It proposes finite mechanism-repaired/ambiguity-retained decisions with strict prerequisites; all11 remain unresolved. No installation or historical disposition is authorized by the request to propose recovery. The existing two-file accounting candidate alone cannot clear them.

### Follow-up owner schedule approval

Owner explicitly approved the FR85 reconciliation after the evidence review: slice1 setup/ingestion, slice2 complete/incomplete shell, slice4 realS1. The carried-scenario design table is being amended and its binding identities independently revalidated; the exact endpoint remains required. B2/B3 current evidence gaps closed at the data-subpart level only in523ec1f (`pd16-binding-validation.md`, `pd16-current-evidence.md`). This does not claim installed scoped verification or full-MVP coverage.

The independent audit also confirmed PD5's remaining active-slice applicability cycle (`pd5-prearchive-applicability.md`). Archive-only default and release still reject zero evidence correctly. A separate active audit proposal must preserve those strict semantics; no active mode has been installed or additional integrity mechanism changed.
