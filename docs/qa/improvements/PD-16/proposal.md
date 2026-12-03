# PD-16: minimal slice-1 acceptance applicability proposal

Status: proposed, unapplied; 2026-12-02 (Europe/Berlin). This requests approval of a bounded binding decision and a phased fix, not approval of a finished checker patch. Independent auditor owns defect registration and verdict. Scope NOT delivered: runtime resolver, production gate success, archive, slice 2.

The direct slice-1 blocker is using a global artifact audit as a per-slice G4 verdict. The current checker has no change selector: it ignores unknown flags, merges all requirement/method declarations, and audits them together. `scripts/check-acceptance-methods.mjs` lines 86–101, 267–310 and 536–566 contain those decisions. `checkVisionLive` is the sole scheduled exception (lines 478–493); `scripts/check-vision.mjs` activates its scheduled evidence after archive, so a proposed current-slice G4 selector must also make the selected UI slice due before archive.

The observed audit has 215 pairs and 181 missing-artifact failures: 16 current data pairs with trace links, 141 later-MVP pairs, 58 Future pairs; raw failures are 131 later + 50 Future (`docs/qa/phase-4/slice-1-g4-evidence-classification.json`). These are diagnostic counts, not G4 success. A traced test file is not proof its scenarios executed.

This is a framework/checker applicability gap; choosing to treat the global audit as a slice verdict without resolving the mismatch is an agent orchestration error. Neither attribution permits bypassing the failing gate. WX-4/WX-5 and the approved slice plan already distinguish data foundations from UI. The narrow repair should make that distinction executable, keeping the global audit.

## Decision requested

Approve the following proposed split bindings and staged implementation scope. The FR-85 endpoint decision is material: the carried normative scenario requires real S1, owned by slice 4, while the earlier slice-1 design table says slice 2 “S0 / S1 switch.” Recommended reconciliation: README setup and ingestion remain due now; slice 2 verifies complete/incomplete switching; the full fresh-clone S1-heading outcome is due with slice 4. This is a proposed amendment requiring explicit approval, not an already authorized deferral. Until approved, that binding remains unresolved and blocks adoption of scoped mode.

| Binding | Due now (slice 1) | Explicit later obligation |
|---|---|---|
| FR-1/2/3 local | dataset counts, numbering, options, correct key, rejection results | S0 incomplete rendering 2; S4 text/number rendering 5; chosen-Land selection and option order 6; crossreferenced independent verification NFR-33 remains Future |
| FR-4 local | 43 image questions, 100 images, individual descriptions, correct key, safe file references and all negative cases | S4 captions/grid/selection/accessibility 5; S8 images/options/descriptions/accessibility 7; attribution crossreference 8 |
| FR-4 a11y | no UI obligation due at data-only slice 1 | S4 checks 5; S8 accessible rendering 7. Exact a11y binding proposed; do not infer whole-FR completion |
| FR-4 vision | none at data-only slice 1 | preserve approved FR-4 vision schedule 5; do not silently extend its schedule to 7. Slice-7 UI still owes its own scheduled NFR vision checks |
| FR-7/8/82 local | mappings, ID-only files, topic structure, review decisions/consistency, documented procedure, no runtime AI | S4 badge 5; S3 grouping/cards 6; overarching NFR-27 localization baseline begins 2 (FR-8 data names still due now) |
| FR-83/84/89 local | ingestion, hashes/version, matching, resolution/description handling, no-write failure guarantees | actual app reads generated text on S4 5 |
| FR-85 local | every README setup item and successful ingestion prerequisite | complete/incomplete switch 2; full README-only fresh-clone S1 outcome 4, **approval required** |
| FR-87 local | all guard, hook, repository-check and ignore scenarios | no deferral |
| FR-88 local | full synthetic fixture, image IDs, patterns, no shared real text/images, fixture lint/unit checks | build/e2e fixture wiring 2, expressly deferred CF-07 / plan §4.2 |
| NFR-32/34 local | structural checks and source comparison, negative cases, honest counts-only reports | no deferral of their current data obligations |
| NFR-37 local | loader isolation, loader-level dataset switching, no embedded content, tracked-path rules | exact built-app rendering after dataset switch 5 |

`proposed-bindings.json` contains all 215 existing pairs with their raw status retained and all 106 active-delta scenarios split into 120 explicit parts. Scenario keys use source path + requirement heading + scenario heading + part, pinned to source hashes; exact names are checked by `build-proposed-bindings.mjs`. Mixed data/rendering scenarios retain separate parts. This is an auditable proposal, not a normative schedule or evidence report. The later pair list preserves visibility; it is **not** a complete later-slice scenario matrix. Every execution binding is explicitly unresolved, so no scenario has been relabeled a product PASS.

## Smallest safe implementation sequence

1. **Approve and reconcile the slice-1 binding ledger first.** Preserve all 16 due data-method pairs. Reconcile FR-85's normative S1 endpoint with the design table through the normal amendment procedure. Bind each current scenario part to exact test assertions/names plus fresh execution evidence, or explicit local/manual evidence. A requirement-level `@trace` match alone does not close a scenario. Pin the approved source hashes, and fail if source requirements, active deltas or the plan change without reconciliation. Later/Future rows are explicit named rows, never inferred exclusions from phase, `app/` presence, directory names or missing evidence.
2. **Implement only the slice-1 opt-in path after the above.** A first patch may support exactly `--mode=artifact --change add-content-foundation`; reject every other selected change until its scenario matrix exists. Validate all discovered pairs against the approved explicit schedule, reject unknown/duplicate/stale/unmapped bindings and unknown arguments, and retain later/Future rows visibly as `not-due`. Return `NOT-EARNED` for unresolved scenario evidence or empty due scope. Union **all** previously archived obligations into due scope, including obligations outside dependencies; if an archive cannot be mapped completely, fail closed. No archive exists currently. Generalizing to other selected slices is a later patch, not required to unblock slice 1.
3. **Preserve live checks and the release boundary.** Reuse artifact age/threshold checks, fresh-failure vetoes, existing waiver lifecycle and live screenshot/implementation/fixture binding. A later/not-due classification cannot suppress a known fresh failure, invalid live binding or stale supplied live verdict. A later patch supporting selected UI slices must activate current UI evidence before archive and share the same due resolver with vision. The current R7 test deliberately remains RED until that extension exists. No current-slice flag can change global/default artifact mode, existence mode, G6/G7, final complete-MVP/release checks or CI consumers. A per-slice consumer must invoke the explicit scoped mode only after independent review; root consumer edits remain a separate approved patch.

No production acceptance/vision checker, CI file, baseline, capability plan, requirements, integrity lock or factory plugin file was changed for this proposal. No arbitrary `--ids` allowlist, source-phase heuristic, silent Future PASS, new waiver, freshness suppression or archive prerequisite is proposed. All archived duties remain due. The existing diagnostic classification is a source for proposal review, never a passing gate.

## Reproduction and bounded proof

Run `node docs/qa/improvements/PD-16/capture-red.mjs`. The unchanged checker copies are byte-identical to their source and run in disposable temporary fixtures. `run.json` pins script/test hashes, Node version, timestamp and exit status; output is `red-evidence.txt`. The latest run has **17 tests: 10 intended RED, 7 controls pass; exit 1**. RED demonstrates missing behavior, not permission to install or pass it.

| Proof | Cases |
|---|---|
| Later UI / Future distinct and visible | R1, R2, R3 |
| Unknown selected change / missing binding / duplicate binding / unknown scope flag / unknown binding | R4, R5, R6, R9, R10 |
| Current selected UI due before archive | R7 (future generalized-mode contract; initial slice-1-only implementation must reject that unsupported selection) |
| Arbitrary ID filter rejected | R8 |
| Missing due evidence stays blocking | C1 |
| Global/default scope unchanged, including Future | C2, C6 |
| Stale due report and fresh failed run veto | C3, C4 |
| Prior archived duty retained, including unrelated dependency branch | C5, C7 |

`proposal-consistency-evidence.txt` records checks of the **proposal artifact only**: source hashes, all 215 diagnostic pairs preserved exactly, 106 source scenarios represented once, all 16 current data pairs retained, known split decisions and unresolved evidence fields. These green consistency checks do not exercise an implemented resolver and do not count as product acceptance, `test:gates`, G4 or release evidence.

Remaining implementation proof: exact scenario-to-execution evidence, active-delta/baseline resolution, complete coverage of declarations discovered outside the active delta, malformed/unknown archives, source/plan mutation, invalid and stale supplied live vision entries, waiver expiry, and all release consumer isolation. The proposal is reviewable now; a full checker patch is **not** represented as approval-ready or green. Root gates stay red until an approved implementation and independent review satisfy those obligations.
