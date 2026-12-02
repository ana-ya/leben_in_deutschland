# Independent G4 classification / PD-15 / PD-16 review

Reviewed: 2026-12-02 Europe/Berlin. Scope: the diagnostic classification and its JSON, historical audit/fixture evidence, draft PD-15/PD-16 proposals and PD-16 regression fixtures, followed into the unchanged root checkers and approved ownership/specification sources. This reviewer authored none of those inputs and edited only this report. No checker, ledger, registry, proposal, baseline or archive change was made. This is a bounded review of accounting/proposals, not product acceptance or an applied gate repair.

## Findings

Open actionable findings: **none after the documentation correction below**. The proposals are safe to retain as unapproved drafts; neither supplies an approved implementation or earns a G4 success.

**Resolved documentation issue:** the initially reviewed `slice-1-g4-classification.md:27` definitively assigned FR-85's running-app scenario to the shell. That omitted the binding conflict between `openspec/changes/add-content-foundation/design.md:85` (slice 2 setup switch), the active normative `specs/content-ingestion/spec.md:135-141` (fresh-clone result reaches S1), and `docs/mvp-capability-plan.md:213` (S1 onboarding belongs to slice 4). The parent corrected line 27 during review. Independently re-read the final wording: it now explicitly preserves the slice-2/slice-4 ambiguity and requires approval rather than guessing the precise boundary. PD-16 proposal lines 80 and 84-86 already keep that later binding proposed and unresolved; no scenario is discharged by this review.

## Classification check

Independent assertions read `slice-1-g4-evidence-classification.json`, all three hashed inputs, and the live `trace/acceptance-contracts.json`:

- All input SHA-256 values match; all 215 `(requirement, method)` pairs are unique and present exactly once in the live checker output. Every recorded raw status and artifact equals its live counterpart.
- Recomputed categories: 16 slice-1 pairs, 141 later-MVP pairs, 58 Future pairs. Recomputed failing statuses: 131 later-MVP and 50 Future, total 181. All recorded MVP/Future phases agree with canonical `docs/requirements.md` rows. The earlier preflight's 182 is an older snapshot, not the current tally.
- The 16 current links correspond to the 13 FRs plus NFR-32/34/37 in the approved slice-1 table (`docs/mvp-capability-plan.md:41`). Cross-cutting baseline ownership at slice 2 is explicitly documented at lines 42 and 52-63. These categories describe ownership and raw links, not a new exclusion policy or evidence of every scenario's execution.
- Split obligations remain material: FR-4 data now versus practice/exam rendering later (`design.md:83-89`); FR-85 README now with unresolved endpoint binding; NFR-37 loader/isolation now versus running-screen switching at slice 5 (`design.md:86`, active content-ingestion spec lines 410 onward). FR-88's CI build/e2e fixture wiring is explicitly deferred to slice 2 (`docs/mvp-capability-plan.md:169-171`, active spec line 311). No requirement-ID allowlist proves these scenario splits.

The diagnostic's “no missing slice1 requirement/method artifact” is supported only at the existing trace-link mechanism's granularity. It must not be read as no missing scenario-level acceptance evidence. The report expressly says traced-file presence is not execution proof and leaves global gates red. The JSON is not an approved runtime applicability matrix.

## Historical accounting and PD-15 check

Inspected the actual predicate at `scripts/ledger-report.mjs:179-183`: it counts exit 0 / scope 0 / product present (or notEarned metadata), without checking whether the reported verdict was PASS, NOT-EARNED or SKIP. `scripts/check-process-ratchet.mjs:217-223` then rejects a positive lifetime count post-phase. Appending a successful event cannot reduce this count. PD-15 accurately distinguishes that accounting/recovery issue from the still-live false-success producer defect PD-5.

At review time the ledger had 174 events (later than the audit's expressly timestamped 170-event snapshot). Its eleven selected candidates retain exactly lines 26, 32-35, 58, 64-67 and 96; all have explicit `meta.status: NOT-EARNED` and `meta.notEarned: true`, ten Phase 0 and one Phase 1. This is not evidence that all eleven original raw outputs said PASS. Current ledger SHA-256 at review: `e716b7d6ba3453281751037966f20d7e0f11032d11a2cd640157e11882a30793`; the audit input hash exactly matches the current ledger prefix of 172 events including its final newline. The cited process-health digest separately predates that input and reports 170 events. Two subsequent events explain the current 174-event hash; the candidate accounting remains eleven.

Independently repeated the fixture behavior using byte-identical current scripts in fresh OS temporary directories, synthetic positive-control baseline/config/one-contract inputs, and the actual eleven candidate records. Each fixture was removed afterward:

| Isolated case | Actual lifetime count | Strict ratchet exit |
|---|---:|---:|
| Retained actual eleven plus successful scope-1 event | 11 | 1 |
| Separate healthy synthetic history | 0 | 0 |
| Explicit product-present scope-0 SKIP-pending | 1 | 1 |
| Explicit product-present scope-0 PASS | 1 | 1 |

All assertions matched. These are reproduction/controls, not fixed-checker red/green proof. The healthy fixture does not authorize replacing real history or installing a synthetic process baseline. Repository ledger bytes remained unchanged by this reviewer.

Independently copied the unchanged trajectory checker into a temporary initialized git repository with no archive. It reproduced `Scope: 0 archived slice(s)`, `Result: PASS, 1 warning(s)`, exit 0. This supports the retained current recurrence report; it precludes declaring the producer mechanism fixed merely because later unit/integration/eval evidence exists.

PD-15 supplies no resolved-event allowlist, no blanket subtraction of eleven, no cutoff and no applied checker change. Its required exact fingerprints, independently supported dispositions, due-status distinction, missing-baseline/telemetry controls and new-event negative cases are appropriate constraints for a future patch. Actual candidate implementation and independent positive/negative proof are still required before approval.

## PD-16 regression and contract check

All four hashes recorded in `docs/qa/improvements/PD-16/run.json` match the current checker/test/capture files. Independently ran `node --test --test-reporter=tap docs/qa/improvements/PD-16/regression.test.mjs`: **exit 1, 13 tests, 8 intended failures, 5 control passes**, matching the retained report. Did not invoke `capture-red.mjs`, which would overwrite proposal evidence.

The fixture copies both root checkers unchanged and gives them real temporary declaration files. Inspection confirms the red tests distinguish later methods/Future, ignored flags/unknown changes, missing/duplicate bindings and current-slice vision before archive. Controls preserve missing current evidence, default global failure, age, failing-artifact veto and earlier archived obligations. C5 proves a missing earlier trace remains red, not screenshot freshness. R7 exercises real vision behavior, not a substituted verdict. Unknown flags are presently ignored by `check-acceptance-methods.mjs:87-101`; these tests specify a proposed opt-in contract, not an already existing feature.

The proposal preserves default/release/global scope, retains all prior archived obligations, requires complete scenario/source mappings and active-delta reconciliation before applying scope, and explicitly forbids arbitrary ID exclusions. Current-slice visual evidence becomes due before archive under the proposed opt-in path, avoiding circular activation. It also acknowledges that requirement-level trace-file existence cannot prove split scenario execution. Those requirements prevent an accidental blanket waiver in the drafted design; they remain to be implemented and tested. Neither draft is approval-ready for implementation: both still require a concrete candidate diff and independent green/negative proof. The proposal's admitted missing cases and absence of an approved complete schedule mean this red suite cannot be counted as passing product QA or an earned gate.

## Backlog schema check

Independently validated `docs/qa/process-defects.json` with installed AJV against the actual `templates/retro/process-defects.schema.json`: valid true, no errors. This agrees with `slice-1-g4-backlog-schema-check.json`. Schema conformance verifies structure, not resolution or implementation of any defect.

## Bounded verdict

The final diagnostic counts/status preservation and the reproduced historical/red-regression claims are supported by the checks above. No accidental waiver or unsupported blanket resolution was found in the final drafts. FR-85's binding ambiguity remains unresolved; scenario-aware mapping, exact candidate patches, owner approval, independent green/negative proofs and normal gate/sealing work remain necessary. Global G4 remains red; no archive, release, slice-2 start or commit was authorized or performed by this review.
