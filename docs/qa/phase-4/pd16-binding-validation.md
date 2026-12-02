# PD-16 independent binding validation

Reviewed 2026-12-02 (Europe/Berlin), Phase 4, selected change `add-content-foundation`. Independent spec-compliance pass using Project Factory's maker/checker separation. Scope: applicability and scenario-to-execution evidence, not checker implementation or G4 approval. No product, root mechanism, plan, integrity-lock, archive or release change was made by this pass.

## Verdict

The proposed bounded slice-1 approach matches the approved data-foundation/UI sequence, subject to **one unresolved source conflict**. The two original bounded current evidence gaps were subsequently closed for their data subparts only by the independent follow-up below; their original findings are retained. It is not safe to activate a passing scoped gate yet. The evidence-bound ledger is `docs/qa/improvements/PD-16/validated-bindings.json`; it preserves all 215 method pairs, 106 active scenarios and 120 scenario parts. Existing raw artifact status remains diagnostic, never scenario execution success.

- **B1 — FR-85 source conflict:** the active normative scenario requires README-only steps in a fresh clone to reach the real S1 heading. The approved capability plan assigns S1 to slice 4 (§4.4); the active design's carried-scenario table assigns an S0/S1 switch to slice 2. Recommended correction is README/ingestion prerequisite now, shell complete/incomplete switching in slice 2, actual fresh-clone S1 outcome in slice 4. Owner approval of the approach is not explicit approval of this amendment. Preserve the exact full endpoint and block adoption until the owner reconciles this one schedule contradiction; never accept a shell placeholder as S1. This report does not edit either source.
- **B2 — original current FR-85 setup prerequisite finding (closed by follow-up below):** README checks and a successful ingestion in the existing checkout do not prove a fresh clone executed only the README commands in order. The current part remains `NOT_EARNED_EXECUTION_GAP`, with exact existing tests attached as partial evidence. Add a counts-only local transcript of those steps through successful ingestion; the later real S1 endpoint remains separate. No later UI is required to close this prerequisite.
- **B3 — original current FR-88 source-free CI evidence finding (closed by follow-up below):** fixture validation and passing local tests do not themselves prove lint/unit execution in the no-source/no-generated environment specified by the scenario. The milestone report records lint and unit success, and `.github/workflows/ci.yml` actually invokes lint and unit coverage, but neither proves the scenario's isolated environment. Add a bounded clean-checkout run of those commands on the synthetic fixture without private sources/generated content, pinning the workflow/test configuration used. Build/e2e fixture wiring remains explicitly later under approved CF-07/S1-16; do not build slice 2 to close this gap.

## Canonical reconciliation

Read `AGENTS.md`, the Project Factory skill, current-state/workflow extensions, requirements, capability plan, project context, all accepted ADRs, both content/question baseline specs, both active deltas and active design, the PD-16 proposal/generator and previous independent G4 classification review. Canonical requirement text and approved plan control ownership; the active `MODIFIED` sections replace the corresponding baseline requirement's full scenario set, and active `ADDED` sections append. Untouched baseline requirements survive. Old baseline 21-image/414+46 figures are superseded in the active modified sections; they are not extra due assertions. No source removal or waiver is inferred.

The 106 active scenarios are the exact active content/question delta set. Untouched content-ingestion FR-86 (S0) stays due at slice 2, represented in retained method rows; it is not silently removed because it has no active modified section. Every later-selected change needs its own complete baseline-plus-delta scenario resolution before support is added. There are no archived changes today. Every previously archived obligation must be unioned into a selected gate, including unrelated dependency branches; malformed/unknown/unmapped archives fail closed.

Independent comparisons verified all 215 unique live `(requirement, method)` rows equal `trace/acceptance-contracts.json`, including raw status and artifact, and all six proposal input hashes match the current files. Baseline hashes are additionally pinned in the validated matrix. Diagnostic categories remain **16 current data pairs, 141 later-MVP pairs, 58 Future pairs**. These categories do not mean whole requirements are satisfied. The current 16 are the 13 FR local methods (`FR-1/2/3/4/7/8/82/83/84/85/87/88/89`) plus local methods for `NFR-32/34/37`.

| Scenario part ownership | Count | Interpretation |
|---|---:|---|
| Current slice 1 | 90 | 88 parts have concrete executed assertion bindings; 2 now have separately reviewed local command-execution evidence (B2/B3 follow-up) |
| Slice 2 | 7 | S0 incomplete rendering/switch and CF-07 build/e2e wiring |
| Slice 4 | 1 | Proposed real-S1 endpoint, blocked by B1 rather than silently approved |
| Slice 5 | 13 | Practice number/text/image/badge/feedback and actual rendered dataset switching |
| Slice 6 | 5 | Chosen-Land selection/order, grouping/cards |
| Slice 7 | 2 | Exam image/picture rendering, including accessible names |
| Slice 8 | 1 | Image attribution crossreference |
| Future | 1 | Carried independent answer-key verification crossreference NFR-33 |

The 58 Future **method pairs** and one Future **active scenario crossreference part** are different dimensions. Similarly, 16 due pairs and 90 due parts are not interchangeable scope counts. All 120 original scenario-part keys are preserved. Origin labels distinguish active modified baseline, added requirements, derived negatives, explicit data/render splits and the owner-approved CF-07 deferral. No `@trace` presence is used as execution proof.

## Required split bindings

| Binding | Current slice 1 | Preserved later obligation and authority |
|---|---|---|
| FR-1/2/3 rejection | Counts, numbering, options, key and invalid input rejection with named IDs/Land/count | FR-86 S0 rendering is slice 2; S4 number/text/feedback slice 5; chosen Land/order slice 6; NFR-33 remains Future. Active scenario clauses and plan §§4.1/4.2/4.5/4.6. |
| FR-4 local | 43 image questions, 24+19×4=100 images/descriptions, correct indexes and all negative file/alt/mixed cases, rejected references never probed | S4 render/select/names/captions slice 5; S8 accessible rendering slice 7; attribution slice 8. Active delta and design carried-scenario table. |
| FR-4 a11y | No data-only UI scan due | S4 question/picture states slice 5 and accessible exam picture/image rendering slice 7. These obligations remain; later matrix must bind actual instrumented evidence. |
| FR-4 vision | No slice-1 UI vision evidence due | Preserve approved plan §7 FR-4 schedule at slice 5. Do not invent a new FR-4 vision schedule at slice 7; slice 7 still owes its scheduled cross-cutting UI checks. |
| FR-7/8/82 | Exact mapping/review structure, decisions/overrides/negative cases, German Land data, documented local procedure and no runtime AI | Badge slice 5, S3 grouping/cards slice 6. NFR-27 cross-cutting baseline starts slice 2; FR-8 data names still due now. |
| FR-83/84/89 | Local ingestion, source hashes/version, deterministic matching, hand fallback/descriptions, exact failure/no-write behavior | Actual generated-content S4 read/no-source-network outcome slice 5, per explicit active design table. |
| FR-85 | Every README setup item and local successful setup/ingestion prerequisite | Shell switch slice 2; exact fresh-clone real S1 outcome proposed slice 4. B1 requires explicit reconciliation; B2 local setup prerequisite now has the follow-up evidence below. |
| FR-87 | All hook/install/ignore/path/hash/text/key/skip/fail-closed/repository check duties | No deferral. Tests execute commits only in disposable repositories. |
| FR-88 | Full synthetic structure, exact image IDs, patterns, no shared real strings/images; source-free lint/unit verification | Build/e2e fixture wiring slice 2 explicitly owner-deferred CF-07 / plan §4.2 / active scenario. B3 local source-free lint/unit proof is in the follow-up below. |
| NFR-32/34 | All structural/topic/negative/counts-only report/source-comparison duties | No postponement of current data checks. Real evidence stays local and committed reports contain counts/IDs only. |
| NFR-37 | Loader isolation, no embedded catalogue content, tracked-path rules, actual loader switching between schema-valid directories | Actual built app renders switched text at slice 5, expressly split in active design table. Loader proof is not rendered proof. |

## Scenario execution check

Independently executed:

```text
CONTENT_LOCAL=1 npx vitest run lib/content tests/content --reporter=json --outputFile=/tmp/pd16-binding-vitest.json
exit 0; 455 passed, 0 failed, 1 inactive-placeholder pending/skip; 456 total
```

The generated matrix embeds exact executed full test names, source-file SHA-256, observed `passed` result and this command for every current part. Its `execution` record pins start time and raw JSON hash; this report is the persistent execution account, and `docs/qa/phase-4/slice-1-milestone-validation.txt` retains the earlier committed battery. The temporary JSON is not required as the sole persistent evidence: the exact mapped results are embedded in the matrix. The inactive placeholder is not counted as evidence. Tests ran real local dataset structural/no-overlap/report checks (`CONTENT_LOCAL=1`); private dataset/PDF content was neither printed nor copied into this report.

Mappings are to exact behavioral assertions, not only filenames: loader counts/order/key/image checks; malformed option/key/image/topic negative cases; `schema.r1` rejection/no-I/O spy and loader checks; topic review 1:1, ID-only, empty/override checks; ingestion source/error/no-write/integer count assertions; temporary repository actual hook commits and hash/text/key/skip/fail-closed cases; fixture schema/pattern/ID/hash checks; source comparison mismatch position/redaction and optional hyphen/whole-token negatives; directory switching and source-boundary checks. The JSON is the full 90-part test-engineer inventory.

Real smoke evidence is additionally bound at `openspec/changes/add-content-foundation/smoke-evidence.txt` (2026-12-02 sections) and `docs/qa/content-check-report.md`: 460 automatic + 0 hand, 100 descriptions, 25 checks, 460 questions/1,840 options/0 mismatches. The synthetic ingestion test proves nonzero hand resolutions and exact 458+2=460 output; the current real PDFs happen to need no hand entries. Do not invent a current real unmatched branch or reuse the historical 2026-12-01 unsuccessful smoke as current success.

`ASSERTION_EVIDENCE_BOUND` means mapped assertions executed; it is deliberately not a whole-scenario/requirement PASS or a replacement for the existing gate. Source hashes and current execution records must remain valid at adoption. The original B2/B3 partial-assertion findings remain in history; the follow-up adds actual local command execution for those data subparts without claiming remote CI or full S1 completion.

## Minimum implementation contract

1. Support only explicit `--mode=artifact --change add-content-foundation` initially. Reject unknown flags, arbitrary `--ids`, duplicate selections and every other selected change until its scenario matrix exists. No selector means the existing global behavior, not an inferred phase.
2. Load an independently validated binding file with explicit unique rows for all 215 discovered pairs, all 106 resolved active scenarios/120 parts and inherited/archived duties. Validate source/plan/baseline hashes, exact scenario keys, methods, known due owners and evidence references. Missing, stale, duplicate, unknown or unmapped rows fail; zero current scope is NOT-EARNED. A pair's owner number alone must never discharge its split later parts.
3. Evaluate the 90 current parts and all archived obligations. Current negative/guard/setup/fixture obligations remain strict. Return NOT-EARNED for B1 until explicit owner reconciliation is checked. Validate B2/B3 follow-up evidence hashes/conditions; they close only their current data subparts. Retain every later-MVP and Future row visibly as not-due, never PASS. No default/global/release/full-MVP duty is removed; existing Future waiver lifecycle remains intact.
4. Check exact assertion names/results and source hashes plus fresh execution evidence, or explicit local/manual reports with command/result assertions. No trace-file-exists shortcut. Reuse existing age, threshold, fresh-failure veto and waiver-expiry controls. Later/not-due classification cannot hide a known fresh failure, supplied stale verdict or invalid live screenshot/implementation/fixture binding.
5. Keep UI selections unsupported now. Before enabling one later, resolve its full matrix and activate selected UI vision before archive using the same due resolver. Do not make current UI evidence depend on a future archive. Preserve live checks and the approved schedule.
6. Prove opt-in isolation with RED→GREEN tests: default artifact/existence behavior, CI/G6/G7/full-MVP release consumers unchanged; unknown changes/flags/missing/duplicate/stale bindings fail; no fabricated archive or no-evidence PASS; unrelated archived duties retained; supplied stale/invalid live evidence and fresh failed run veto. Root consumer adoption is a separate approved patch after independent review.

This scope does not require later UI, slice 2 implementation, archive or a broad global rewrite. It still requires explicit FR-85 source reconciliation. The two small current proofs were subsequently collected and reviewed below. No gate success, archive, merge, push or release is claimed here; the evidence for this bounded review is this report and its hashed scenario ledger.


## Independent current-evidence follow-up

Reviewed 2026-12-02T18:08:34+01:00 against final `docs/qa/phase-4/pd16-current-evidence.md`, `.json` and `.txt`. This is a separate checker assessment of another agent's executed evidence, not an independent rerun of the deleted private environments. All 14 listed source hashes independently matched current bytes and pinned commit `4187580`; the retained command order, exits, preconditions, count arithmetic, skip accounting and cleanup assertions were checked for consistency against README, test configuration and the current CI command bodies. The evidence manifest/report/excerpts are hashed into each affected current binding.

**B2 closed for the current setup prerequisite only.** A separate true clean clone began without dependencies/generated/local data; private approved PDFs were provided as GIVEN prerequisites. Actual `npm install` ran with native lifecycle, offline dependency cache and unchanged lockfile, followed only by the documented `npm run content:ingest` and `npm run content:check` commands. Each exited 0; hooks configured; 460 automatic/0 hand answers, 100 images, 25 checks and 0 comparison mismatches were recorded. No symlinked dependencies, generated copy, injected resolutions or extra setup command substituted for README execution. Reusing the committed ID-only mapping/owner decisions is legitimate in a fresh clone; the README does not require deleting valid committed project-owned outputs. The conditional hand-resolution step needs no file when all entries resolve automatically. The unexecuted dev/S1 endpoint is not covered; B1 remains blocking.

**B3 closed for the current local-verifiable source-free lint/unit subpart only.** Another clean clone had no PDFs/generated/local data before and after commands. Both explicit `CONTENT_DIR=content/fixture` and the as-authored workflow environment with both content variables unset executed `npm run lint` and `npm run test:coverage` with exit 0. The latter is exactly the CI unit command: 385 tests/28 files passed; 5 tests/1 file were explicitly local-only/inactive skips and are not acceptance evidence. The explicit fixture run additionally executed `npm run content:check`: 25 structural/topic checks and comparison honestly not applicable. One existing lint warning is reported, not suppressed.

This closes the missing bounded execution proof identified by B3; it does not assert an actual GitHub runner result. The approved current method is local-verifiable, and reproducing the current CI command bodies in the recorded source-free environment supplies evidence for the data-foundation subpart without requiring a push. Ubuntu/Node22, actual workflow fixture environment wiring, build/e2e and remote full CI are outside this result. The explicit slice-2 CF-07 build/e2e duty remains unchanged and is not marked satisfied. No waiver is introduced.

The collector itself was not retained or pre-hashed; native reproduction steps and sanitized executed excerpts were retained. Thus this review supports the reported manual execution/conditions and source provenance, not a claim that the reviewer reran the clones. Current scope now has **88 automated assertion-bound parts plus 2 local command-evidence-bound parts**, zero remaining B2/B3 execution gaps, and one unresolved B1 source conflict. Every binding still requires freshness/source validation when adopted; no gate PASS is earned by this review.
