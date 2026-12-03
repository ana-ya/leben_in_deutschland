# Slice 1 quality baseline and integrity proposal

Prepared: 2026-12-02 Europe/Berlin. Status: **PROPOSED — awaiting human approval; no baseline, lock, CI, checker, or defect-registry change applied.** Independent process-auditor subagent; not an implementer, product reviewer, or judge of the measured slice work.

## Decision requested

Approve the two existing local baseline files at the exact values below, the two-line CI addition in `slice-1-quality-baseline-proposed.patch`, and a traceable PD-14 sealing commit after independent verification. This proposal is bounded to quality-floor enforcement and tamper evidence. It does not approve slice archive, release, a gate waiver, or acceptance of another blocker.

| Baseline file | Exact proposed values | Measurement evidence |
|---|---|---|
| `quality/coverage-baseline.json` | `lines: 94.89`, `statements: 93.38`, `functions: 91.18`, `branches: 86.33` | `coverage/coverage-summary.json`; retained output in `docs/qa/phase-4/slice-1-resume-battery.txt:37` |
| `quality/eval-baseline.json` | `error-clarity: 100` | `evals/results/latest.json`; `docs/qa/eval-report.md`; three case verdict files listed below |

These are approval of the bytes already on disk, not authorization to recalculate a lower floor. There is no requested threshold, tolerance, checker-logic, workflow-trigger, script-list, or rung change. Existing coverage tolerance remains **0.1 percentage points**; existing eval tolerance remains **1.0 score point**. The eval rubric's threshold **70** also stays unchanged. A baseline of 100 therefore retains the existing ratchet's acceptance band; it is not a new strict requirement that every subsequent score equal 100.

## Coverage measurement scope

`vitest.config.mts` includes `app/**`, `lib/**`, and `components/**` in its V8 coverage report. The retained run executed **28 unit test files, 388 passed tests and 1 skipped test**. The integration suite is a separate command and is not included in this unit coverage measurement. Totals are **799/842 lines**, **1,031/1,104 statements**, **207/227 functions**, and **651/754 branches**.

The report includes the unimplemented app scaffold: `fonts.ts`, `layout.tsx`, `manifest.ts`, and `page.tsx` have **0% measured line/statement coverage**. It reports no implemented `components/` files. Files with zero instrumented statements do not prove behavior by displaying 100. `scripts/**`, gate regressions under `tests/`, CI behavior, PDF preparation commands, and later capabilities are outside these coverage percentages. This is measured coverage of this instrumentation scope; there is no 100% coverage or whole-product completion claim.

## Eval measurement scope

The score is the mean of exactly three independently judged synthetic formatter outputs: missing source PDF, source hash mismatch, and unresolved answers. Each case received 100 from its own fresh judge; this auditor inspected the recorded verdicts and aggregation rather than rejudging its own work. Inputs and evidence:

- `docs/qa/phase-4/slice-1-eval-inputs.json`;
- `docs/qa/phase-4/slice-1-eval-missing-source-verdict.json`;
- `docs/qa/phase-4/slice-1-eval-hash-mismatch-verdict.json`;
- `docs/qa/phase-4/slice-1-eval-unresolved-verdict.json`;
- `evals/results/latest.json`, `evals/results/manifest.json`, and `docs/qa/eval-report.md`.

This supports error clarity for those three outputs only. It does not establish real-data acceptance, correctness of every error path, freshness after a formatter change, UI usability, or full-slice quality. Any later relevant source change needs an eval evidence review, independent judging where needed, and a tighten-only ratchet decision.

## Proposed PD-14: CI does not enforce the existing eval ratchet

**Class / severity:** check-too-weak / **P1**. **Status:** proposed only in this document; `docs/qa/process-defects.json` remains unchanged.

Evidence: `.github/workflows/ci.yml:73` contains `- name: Coverage ratchet`, followed by `run: node scripts/check-coverage-ratchet.mjs`; the next step at line 75 is `- name: Integration tests (real-DB once a persistence slice lands)`. The workflow never invokes `check-eval-ratchet.mjs`, `check:eval`, or `qa:verify`, although `package.json:17` already defines `"check:eval": "node scripts/check-eval-ratchet.mjs"`. `slice-1-quality-baseline-proof.txt` records the resulting missing enforcement against synthetic regression data. No false CI PASS over an actual failed eval is claimed here; the omission is established from the current workflow and the isolated command-path proof.

PD-1 through PD-13 have been checked. Their scopes concern release-mode wiring/history, aggregate gate evidence, empty-scope rendering, vision, labels, or other distinct issues; none genuinely covers omission of the eval command from CI. **PD-14 is justified by this distinct enforcement gap, not by normal pending sealing of new baseline files.** Once approved, add a new proposed PD-14 registry entry with these evidence pointers and preserve every existing ID and status. Do not mark PD-14 resolved merely because the implementation lands: retain proposed until a subsequent independent retro confirms the metric movement.

Expected metric movement: **CI invocations of the existing eval ratchet: 0 → 1 per successful traversal of the quality steps**, for the existing push/pull-request triggers. A present eval score of 98 against the approved 100 baseline must fail the step; restored 100 must pass. The next retro should inspect an actual GitHub CI log as well as the isolated regression evidence. Any earlier failing step may prevent execution, as with every sequential CI step.

The exact workflow addition, immediately after Coverage ratchet, is:

```diff
+      - name: Eval ratchet
+        run: node scripts/check-eval-ratchet.mjs
```

This is needed: defining an npm command and recording a local comparison do not make CI call it. Adding the existing deterministic checker is sufficient for present-score regression enforcement and needs no checker change. It does **not** solve existing missing-summary behavior: that checker currently returns SKIP-pending if results are absent, and it does not bind scores to current sources. Those limits stay visible; this proposal makes no claim to solve them. Do not turn this bounded addition into an unreviewed checker rewrite.

## Exact integrity change

The reviewable, **unapplied** patch is `docs/qa/phase-4/slice-1-quality-baseline-proposed.patch`. It contains the two-line CI change and the exact proposed lock file-map/adaptation change. The lock grows **25 → 27 file entries**:

| File | Proposed normalized SHA-256 |
|---|---|
| `quality/coverage-baseline.json` (new lock entry) | `6d783e451df6eb5c14686017e8a7ea2f69d92597dd94f86c572673ab70e3f29a` |
| `quality/eval-baseline.json` (new lock entry) | `5184adf1ba8d867d80d78dc4ff57b880d364e251a78f9d2cae83c9e9e2a22e5a` |
| `.github/workflows/ci.yml` (existing entry updated only for the two added lines) | `a46d0bf61db98e8ebd5e6bb594a5abb797333a1dbf1484d7450f462c293ef94f` |

The other **24 existing file hashes stay byte-for-byte unchanged**, including all checker scripts, hooks, and workflow-tier files. All 25 currently locked file hashes were independently recomputed without mismatch; evidence: `slice-1-quality-baseline-proof.txt`. Existing adaptation notes stay intact; one PD-14 note is appended.

The patch deliberately retains the current lock `createdAt`/`gitHead` so the substantive diff is exact and reviewable. After approval, the authorized `--init-lock` mechanism may replace only those two metadata fields with the actual sealing timestamp and then-current HEAD, in addition to the binding file-map/adaptation changes above. Preserve/re-pass every old adaptation when invoking it: `--init-lock` replaces, rather than automatically appends, its adaptation array. The implementation record must include the resulting actual metadata and diff. Abort if collection discovers another new file or existing hash drift; do not silently seal unrelated changes.

Quality baselines remain at the checker's existing **warn-only quality tier**: sealing makes changed/deleted floors tamper evident, not unconditionally hard-failing. The previous `Scope: 25 locked file(s)` / `Result: PASS, 2 warning(s)` never attested to these two baseline files (`slice-1-process-handoff.md:29`). No change to that tier is proposed.

## Executed red/green evidence

`docs/qa/phase-4/slice-1-quality-baseline-proof.txt` is an executed isolated proof using byte-identical copies of the existing checkers and baselines in a temporary directory. The proposed CI command is exercised; the repository workflow is unchanged.

| Scenario | Recorded result |
|---|---|
| Recorded measured coverage vs proposed coverage floor | Exit 0 |
| Recorded three-case eval mean 100 vs proposed eval floor 100 | Exit 0 |
| Current workflow quality command with synthetic eval 98 | Coverage exits 0; workflow eval-wiring assertion FAILS because no eval invocation exists |
| Proposed added eval command with synthetic eval 98 | Exit 1, `FAIL eval ratchet: error-clarity dropped 100 -> 98` |
| Proposed command with recorded eval 100 restored | Exit 0 |
| Coverage line percentage changed only in the temporary summary to 94.0 | Exit 1 |
| Recorded coverage summary restored in the temporary directory | Exit 0 |

No `--update` or `--init-lock` ran for this proposal. This proves regression sensitivity and the command path, not actual GitHub execution or the full CI job. The exact two-line wiring is small enough to inspect directly; no package script or permanent test-suite change is bundled. Any future persistent anti-removal test needs its own concrete diff and must not be added silently under this approval.

## Approved implementation and independent verification sequence

After the human approves these exact artifacts and values:

1. Record the approval identity/date and add PD-14 as proposed, linking this proposal and executed proof. Existing PD statuses stay intact. The proposal lives outside `openspec/changes/` to respect the existing PD-4 queue limitation.
2. A fresh checker verifies the baseline JSON equals the recorded summaries, confirms the three verdicts and their bounded scope, rehashes the baselines and all old locked files, and reviews the exact two-line CI patch. Re-run affected measurement/evals if concurrent dependency/build work changed the evidence scope. If values or hashes differ, return an updated proposal for approval; do not lower or substitute values.
3. Apply exactly the CI addition; retain the approved baseline bytes. Re-run isolated red/green comparisons against the applied command and the real baseline comparisons, preserving outputs. Inspect the final diff. Rerun `npm run test:gates` for existing workflow regression guards; dependency/build and other G4 checks remain separately required.
4. Seal via `node scripts/check-factory-integrity.mjs --init-lock` using all existing adaptation notes plus the approved PD-14 note; verify precisely 27 entries, the three values above, and all other 24 unchanged hashes. Run `npm run check:integrity` and record its actual output; no omitted-baseline warning should remain. A previously unrelated integrity warning is not silently resolved by this proposal.
5. Keep the approved baseline adoption, two-line workflow addition, mechanical seal, PD-14 record, proposal/proof and verification/approval evidence together in one narrowly staged commit with the trailer **`Refs: PD-14`**. Do not stage concurrent product/dependency changes into this commit. `gitHead` records the HEAD at sealing, rather than claiming to name its own future commit. Follow the normal hooks and attach the commit/diff evidence to the handoff.
6. Obtain the subsequent actual GitHub CI/retro observation before PD-14 is considered resolved. If the intended metric does not move, flag the improvement for investigation/revert per the proposal policy.

No gate is promoted or demoted and no baseline is loosened; no owner-signed RULES-CHANGELOG demotion entry or waiver is requested. The existing ratchet's documented grandfathered hard rung is being invoked in CI, rather than introducing a new checker.

## Rollback

Land the bounded change as one commit so rollback is exactly `git revert <sealing-commit>`. That restores the previous CI and 25-entry lock and removes the newly committed baseline/evidence files belonging to that commit, provided they were new at landing. Do not regenerate a lower baseline after reverting. Regenerated ignored coverage output can remain local, and record the reason/remaining protection honestly in the handoff. Reverting an approved floor is a separate owner decision; this proposal is not standing authorization to weaken the floor later. Existing baseline direction guards and waiver policy continue to apply.

## Separate blockers — no acceptance change proposed

The inherited dependency audit and default/fixture production-build failures remain governed by their own reports: `docs/qa/phase-4/slice-1-blockers.md`, `slice-1-audit.json`, and `slice-1-build-evidence.txt`. Parallel dependency/build investigations may supersede these snapshots with new evidence; this proposal grants no permission to dismiss them.

The orchestrator also reports additional G4 reds in `docs/qa/phase-4/slice-1-final-gate-preflight.txt`: artifact-mode acceptance reports 182 failures across 215 contracts, including later/Future-slice scope; process ratchet fails on 11 historical vacuous PASS entries. Those are separate scope/accounting questions for independent process review. **They are not fixed or waived by PD-14.** Preserve history; do not weaken default/release gates, erase entries, archive slice 1, or start slice 2 on the basis of this baseline proposal.

## Suggested approval wording

> Approve the exact coverage floors 94.89/93.38/91.18/86.33 and error-clarity floor 100, the two-line Eval ratchet CI addition, and the 27-entry sealing change in `docs/qa/phase-4/slice-1-quality-baseline-proposed.patch`, including only actual timestamp/HEAD metadata refresh. Authorize proposed PD-14 for the CI eval-enforcement gap and one independently verified `Refs: PD-14` sealing commit. Keep all other checker logic, tolerances, gate thresholds, existing defect statuses, and unrelated CI content unchanged. This approval does not waive other blockers or approve archive/release.

## Read-set and limitations

Read: `.claude/agents/process-auditor.md`; `docs/qa/process-health.md`; `docs/qa/process-defects.json`; slice-1 process-handoff/resume-baseline/resume-battery reports; `factory-lock.json`; `quality/coverage-baseline.json`; `quality/eval-baseline.json`; `quality/process-baseline.json`; `coverage/coverage-summary.json`; `scripts/check-factory-integrity.mjs`; `scripts/check-coverage-ratchet.mjs`; `scripts/check-eval-ratchet.mjs`; `RULES-CHANGELOG.md`; eval report, inputs, three verdicts and two eval aggregates; `.github/workflows/ci.yml`; `package.json`; `vitest.config.mts`; `templates/retro/improvement.template.md`; `docs/qa/improvements/PD-1/proposal.md`; handoff/workflow/capability/OpenSpec project context. Product source and private PDFs/datasets were not read or modified. The new G4 preflight findings above are attributed to the orchestrator and must be independently assessed before any acceptance decision. The write scope for this task is this proposal, its unapplied patch, and its isolated proof report only.
