# G4 evidence classification — 2026-12-02

Diagnostic only: current global gates remain red. No evidence is waived and no new gate policy is applied.

## Requirement/method accounting

All 215 current contract pairs: slice1_required=16, later_slices=141, future_milestone=58.

Raw failures by class: later_slices=131, future_milestone=50.

The machine-readable row-by-row classification and input hashes are in `slice-1-g4-evidence-classification.json`. Ownership comes from the approved capability table, including cross-cutting NFRs explicitly established in slice2. Future is distinct from later MVP slices; neither earns a PASS.

## Evidence genuinely required for slice 1

The 13 FRs plus NFR-32/34/37 have local-verification links. Their traced-file presence is not itself proof of execution; executed test, smoke, and independent-review reports must also be assessed. The current checker finds all16 local links. No missing slice1 requirement/method artifact was found by this diagnostic. This does not certify G4.

Still-required slice1 completion work:

- Review and commit the dependency remediation and approved PD14 changes; bounded independent review is running.
- Reconcile `review-findings.json`, which still records the prior audit/build blockers; do not infer a clean gate from old metadata.
- Finish/reconcile task evidence, focused commits and generated-report freshness. Task3.12 explicitly includes committing the owner-approved topic files.
- G4 acceptance/process gate failures need approved, independently reviewed mechanism fixes; they remain blocking until then.
- Fresh affected validation after the final tree. No archived-trajectory success is possible before an archive, and a zero-scope result is never completion evidence.

## Evidence scheduled later

FR-4 data structure checks are due now; rendered-image a11y/vision is due with slice5 (and exam rendering later). FR-85 setup prose is due now; its running-app scenario is later, with a binding ambiguity: the design defers setup switching to the shell (slice2), while the normative S1 onboarding endpoint belongs to slice4. That precise future scenario boundary must be approved rather than guessed. NFR-37 loader-level switching is due now; actual running-screen switching is slice5. The latter two remain split-scenario obligations even though their contract method is the same. A future scoped gate needs a scenario-aware due matrix, not a blind requirement-ID allowlist.

All later-MVP pairs and Future pairs in the JSON retain their exact raw status, owner and reason. Nothing is deleted or relabeled PASS. No ownerless pair may be ignored.

## Historical records and verification defects

See `slice-1-g4-history.md` and the consolidated `docs/qa/process-defects.json`. Correction disposition resolves a recorded claim, not automatically its detector or gate. Eleven retained candidate events explicitly say NOT-EARNED; immutable records must not be erased, nor blanket-labeled proven PASS.

PD16 proposes explicit per-change applicability backed by method/scenario due declarations, fail-closed unresolved ownership, retained archived obligations, and unchanged global/release checks. Its regression reproduction/proposal lives in `docs/qa/improvements/PD-16/`. PD15 addresses historical classification/recovery separately. Neither is authorized/applied by this diagnostic.

## Local commits and independent review

- `5dcd586`: owner-approved PD14 CI eval enforcement/baseline seal; hooks also regenerated/staged the existing traceability report pair.
- `2f4e91f`: dependency remediation and installed-caller compatibility evidence.
- Bounded independent review: `slice-1-followup-independent-review.md`; no open finding in those two change scopes.
- These commits do not include the remaining product working-tree fixes or earn whole-slice acceptance.
- PD15/16 regression outputs intentionally remain red against unchanged gate scripts. No root checker was changed to satisfy them.
