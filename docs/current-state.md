# Current State

> Persistent handoff file for future agent windows. A quick map, not a
> replacement for source-of-truth artifacts. Always verify with OpenSpec,
> tests, and the repo.

## Last Updated

- **Date and time:** 2026-12-09 12:10 (Europe/Berlin)
- **Current phase:** Phase 4
- **Last completed gate:** G3 (post-archive global frontier; slice-1 prearchive G4 consumer scope passed before archive)
- **Active change:** none; slice 2 is archived locally as `2026-12-03-add-app-shell` on branch `slice/2-app-shell`; slice 1 remains archived on merged main at `a1665e9`.
- **Progress:** Owner authorized Codex to resume slice 1 on 2026-12-02 and explicitly approved all 53 proposed topic assignments plus the narrow exact-Land-name exemption. Implemented F9 and round 2 correctness/security fixes with executed red→green evidence. Real ingestion: 460 automatic answers, 0 hand resolutions, 100 images/descriptions; real check: 25/25 structural/topic checks and 460 questions / 1,840 options / 0 mismatches. Evidence: `openspec/changes/archive/2026-12-03-add-content-foundation/f9-evidence.txt`, `openspec/changes/archive/2026-12-03-add-content-foundation/red-evidence-r2.txt`, `openspec/changes/archive/2026-12-03-add-content-foundation/guard-r2-evidence.txt`, `openspec/changes/archive/2026-12-03-add-content-foundation/smoke-evidence.txt`, `docs/qa/content-check-report.md`.
- **Next task:** owner merge of PR #4 (CI `verify` and `vision` pass at d3b740b; COR-6 to COR-9 dispositioned resolved by the owner, `node scripts/correct.mjs --check` PASS). Owner approved PD-18 and kept the copy-tone eval floor at 85.33 (`docs/qa/improvements/PD-18/owner-approval.md`). After merge: TabBar accessible-name follow-up (soft hyphens, review F3/F5/F6). Do not start slice 3 before the merge.
- **Current PR-4 repair milestone:** RED `2ba5997` and GREEN `6b7c51d` fix Linux WebKit overflow of the Russian S0 heading; trajectory evidence is refreshed in `2e34981`. GitHub verify run `48262442913` passes both browser suites, dependency audit, unit/coverage/eval, trajectory freshness and other pre-browser gates, then fails only at incremental acceptance for NFR-26 eval/local, NFR-27 local and NFR-31 local. GitHub vision run `48262443182` passes. All 24 visual verdicts are rebound to the current implementation digest; `check-vision`, integrity and trajectory freshness pass locally. The approved due dates and quality gates are unchanged. Evidence: `docs/qa/phase-4/slice-2-layout-evidence.md`, `docs/qa/vision-report.json`, `trace/acceptance-add-content-foundation.json`, [GitHub verify run](https://github.com/ana-ya/leben_in_deutschland/actions/runs/48262442913), [GitHub vision run](https://github.com/ana-ya/leben_in_deutschland/actions/runs/48262443182).
- **NFR-26/27/31 earned in slice 2 (owner decision 2026-12-09):** string tests (no emoji, digits not number words, official names, logical properties) and a copy-tone eval (2 fresh judges per language: de 84.5, en 87.5, ru 88) are bound in the PD-16 matrix; local incremental acceptance PASS with 108 current parts and 215 pairs. Vision re-judges found and fixed a squashed logo badge, a Russian orphan-letter break and a hyphenated command; 24/24 frames met at `792bf44`. Integrity lock resealed after independent review. Evidence: `docs/qa/phase-4/pr4-nfr-26-27-31/binding.md`, `docs/qa/phase-4/pd16-nfr-26-27-31-execution.md`, `docs/qa/phase-4/pd16-current-evidence.md`, `docs/qa/phase-4/pr4-review-r1/vision-rejudge.md`, `docs/qa/improvements/PD-16/owner-approval-nfr-26-27-31.md`. Re-executed at ab1968b after the Linux TabBar break-hint fix; GitHub verify and vision pass at d3b740b. COR-6 to COR-9 dispositioned by the owner (retro/corrections/006-009).
- **Claims:**
  - Historical PD-16 two-archive baseline used 95 current parts. The current review repair supersedes that scope with 102 parts and preserves the 215 method pairs. Evidence: `docs/qa/improvements/PD-16/green-two-archive-union.txt`, `docs/qa/improvements/PD-16/green-pr4-followup.txt`.
  - PD5 active prearchive trajectory implementation GREEN: 39 active/self-gate tests, 20 release-hygiene tests, 26 prior PD5 tests, and 38 PD16 tests pass; active reports remain separate and default/release stay strict. Evidence: `docs/qa/improvements/PD-5/active-green-evidence.txt`, `docs/qa/phase-4/pd5-prearchive-applicability.md`, focused independent review. Commit: `8cb90d8`; integrity reseal covers 29 gate-bearing files.
  - PD15 consolidated owner decision table prepared for all eleven historical observations; no disposition applied. Evidence: `docs/qa/improvements/PD-15/owner-decision-table.md`, immutable event manifest and independent recovery review.
  - PD15 deterministic recovery validator GREEN: one owner approval covers exactly eleven immutable event fingerprints; per-event evidence is checked, historical unknowns/raw PASS remain retained, and the process ratchet still reports nine current zero-scope failures. Evidence: `tests/pd15-recovery.test.mjs`, `docs/qa/improvements/PD-15/recovery-report.json`, `docs/qa/improvements/PD-15/red-recovery-test.txt`; targeted test exits 0 while strict ratchet remains red for current failures.
  - PD15 independent review and integrity reseal: validator consumption is re-verified before ledger accounting, invalid dispositions fail closed, and `factory-lock.json` now covers 30 gate-bearing files. Evidence: `docs/qa/improvements/PD-15/independent-review-final.md`, `scripts/check-factory-integrity.mjs` output after commit `0457313`.
  - Final applicable G4 battery after PD15: unit/lint/typecheck/OpenSpec/integrity pass; strict process, acceptance artifacts, trajectory/recordings, G4/G6/G7 and active review/task conditions remain blocking. Turbopack fails at environment port binding in both sandboxed and escalated runs; prior unrestricted evidence is retained. Evidence: `docs/qa/phase-4/slice-1-final-g4-validation.md`.
  - Prearchive consumer reconciliation: `node scripts/gate-status.mjs --change add-content-foundation` reported active trajectory PASS and active acceptance PASS. The refreshed independent review binds current source/report hashes; recording scope 0 is explicitly not applicable to this data-only slice, while global/release checks remain strict. Evidence: `docs/qa/phase-4/slice-1-prearchive-independent-review.md`, `openspec/changes/archive/2026-12-03-add-content-foundation/review-findings.json`, `trace/trajectory-add-content-foundation.json`.
  - Authorized build evidence: `npm run build -- --webpack` and `CONTENT_DIR=content/fixture npm run build -- --webpack` both exit 0; default Turbopack still fails with worker-port `EPERM`. Evidence: `docs/qa/phase-4/slice-1-authorized-build-evidence.md`.
  - PD15 exit-code accounting correction: only scope-zero exit-0 events count as vacuous; current exit-1 NOT-EARNED observations remain retained. Verified-count reporting counts exactly 11 recovered historical IDs. Evidence: `docs/qa/improvements/PD-15/red-current-exit1-accounting.txt`, `green-current-exit1-accounting.txt`, `red-recovered-count.txt`, `green-recovered-count.txt`; commits `5172dd7`, `e813595`, `4fba1d8`, `3c5a5a7`, `82a6496`.
  - Initial process-ratchet baseline earned through the native `ledger-report` → `check-process-ratchet --update` → `--strict` sequence; measured acceptance coverage is 26/215 (12.1%) and vacuous passes are 0. The dependency check is acyclic and the locked baseline was resealed under the approved PD-14 adaptation. Evidence: `docs/qa/phase-4/slice-1-process-baseline-evidence.md`.
  - Final selected prearchive G4 consumer run passes: `node scripts/gate-status.mjs --change add-content-foundation` reports traceability, active trajectory, scoped acceptance, process ratchet and integrity all PASS. The command still exits 1 for strict global/release G6/G7 obligations (scope 0 trajectory/recordings and 131 global acceptance artifacts), which remain later/release work. Evidence: `docs/qa/phase-4/slice-1-prearchive-independent-review.md`, `trace/trajectory-add-content-foundation.json`.
  - Dependency remediation remains validated by the committed zero-vulnerability audit artifact, tar compatibility test, and `npm ls tar` showing overridden `tar@8.0.5`; a fresh network audit attempt was unavailable (`ENOTFOUND`) and did not alter the dependency evidence. Evidence: `docs/qa/phase-4/slice-1-audit-remediated.json`, `docs/qa/phase-4/slice-1-audit-remediation-tests.txt`.
  - Slice 1 archive completed through the native OpenSpec workflow; both deltas were merged into the main specs, the question-catalogue Purpose was corrected to 43 image questions, and post-archive strict OpenSpec validation plus trajectory passed. Evidence: `openspec/changes/archive/2026-12-03-add-content-foundation/`, `openspec/specs/question-catalogue/spec.md`, `docs/qa/phase-4/slice-1-final-g4-validation.md`.
  - PD5 native RED-before-GREEN repair:26 unchanged regression cases pass, existing20 release cases retain strict empty-release failure, only one of27 existing locked hashes changed under owner approval; evidence: `docs/qa/improvements/PD-5/red-current.json`, `docs/qa/improvements/PD-5/green-current.json`, `docs/qa/improvements/PD-5/independent-review.md`. Commits d24e4e9/4187580.
  - PD-5 trajectory freshness repair: generated-only evidence commits retain required Slice trailers but are excluded from the historical count by an exact path allowlist; source/test/spec/mixed commits remain invalidating. RED/GREEN evidence and the 27-case regression are recorded in `docs/qa/improvements/PD-5/red-generated-evidence-cycle.txt` and `docs/qa/improvements/PD-5/green-generated-evidence-cycle.txt`.
  - PD-16 incremental CI repair: the existing reviewed applicability matrix now supports an archived slice consumer through `--incremental`; PRs check 90 current parts while retaining 30 later parts and 215 method pairs, and push-to-main/master retains complete-MVP artifact mode. Focused GREEN evidence is `docs/qa/improvements/PD-16/green-incremental-ci-scope.txt`; RED evidence is `docs/qa/improvements/PD-16/red-incremental-ci-scope.txt`.
  - Independent review of the two framework repairs passed 74 focused regressions and identified one PD-16 omission; the implementation now fails closed on any additional archive without a reviewed applicability union. Review result is retained in the session handoff and the corrected GREEN evidence above; integrity reseal remains the next milestone.
  - Actual PR CI after the repairs: GitHub Actions run `47003758872` passed. Traceability and trajectory freshness, PD-16 incremental acceptance, dependency audit, unit/coverage/eval/integration, E2E and the default Turbopack build all passed; complete-MVP release acceptance was correctly skipped for the pull request. Evidence: [run 47003758872](https://github.com/ana-ya/leben_in_deutschland/actions/runs/47003758872).
  - Owner-accepted temporary merge/release limitation: PD-16 incremental acceptance passes for slice 1, while the strict complete-MVP artifact audit remains red for later-slice evidence on pushes to `main`. This is not a waiver or requirement disposition; the active main ruleset still requires `verify`. Independent process-auditor evidence and proposed future fix: `docs/qa/phase-4/pd17-merge-release-limitation-review.md`; registry entry: `PD-17` in `docs/qa/process-defects.json`.
  - Owner-accepted temporary framework limitation: the post-merge trajectory freshness check can reject a merge commit until generated reports are refreshed. PD-18 records the reproduction and its relationship to PD-5. (Historical, 2026-12-03: at that time no repair was made. Superseded 2026-12-05: the PD-18 repair landed on `slice/2-app-shell` with RED/GREEN evidence and an independent review, see `docs/qa/improvements/PD-18/`; owner approved applying it on 2026-12-09, `docs/qa/improvements/PD-18/owner-approval.md`.) Evidence: `docs/qa/phase-4/pd5-postmerge-trajectory-freshness-review.md`, `docs/qa/process-defects.json`.
  - Slice 2 current-slice prearchive checks are earned: active trajectory was fresh and PASS, independent review was clean with two fresh reviewers, strict OpenSpec/integrity/vision-wiring/PD-5 regressions passed, fixture Turbopack build and Chromium/WebKit E2E/S0/a11y evidence passed, and the four synthetic vision verdicts are bound. Evidence: `docs/qa/trajectory-report.md`, `openspec/changes/archive/2026-12-03-add-app-shell/review-findings.json`, `openspec/changes/archive/2026-12-03-add-app-shell/green-evidence.txt`, `trace/trajectory.json`.
  - Global artifact acceptance remains strict and red only because the complete-MVP audit still evaluates later-slice obligations (`node scripts/check-acceptance-methods.mjs --mode=artifact`); no later requirement was waived. Recording scope is 0 for this fixture-only shell and no recording method is declared by the slice-2 delta. Evidence: `docs/qa/traceability-report.md`, `trace/acceptance-contracts.json`, `openspec/changes/archive/2026-12-03-add-app-shell/specs/`.
  - Slice 2 is archived and the committed axe report records 0 serious/critical violations. The fresh vision review supersedes the earlier NFR-20 and NFR-30 claims. NFR-16 is earned on the sampled frames. Evidence: `openspec/changes/archive/2026-12-03-add-app-shell/`, `docs/qa/a11y-report.json`, `docs/qa/phase-4/pr4-review-r1/vision-rejudge.md`, `docs/qa/vision-report.json`.
  - Slice 2 shell implementation GREEN: typed de/en/ru messages, S0 missing-content screen, responsive Klar shell, security headers, audit command, fixture build/browser wiring and dedicated S0 E2E are implemented. Targeted evidence and the honest sequencing note are in `openspec/changes/archive/2026-12-03-add-app-shell/green-evidence.txt` and `red-evidence.txt`; fresh independent vision evidence is `docs/qa/vision-report.json`.
  - Post-reseal G4 command inventory retained: lint/types/unit/integration/gate regressions/OpenSpec/traceability/integrity/eval pass, trajectory NOT-EARNED and acceptance/process FAIL. Sandboxed build failed on worker port binding; fresh unrestricted build passes without source/config change. Evidence: `docs/qa/phase-4/pd5-postfix-g4-validation.txt`, `docs/qa/phase-4/pd5-postfix-unrestricted-build.txt`, `docs/qa/phase-4/pd5-postfix-native-battery.txt`. G4 remains not earned.
  - PD15 recovery proposal committed e15c338; exact eleven incident identities/provenance independently checked, no disposition or gate waiver. Evidence: `docs/qa/improvements/PD-15/recovery-events.proposed.json`, `docs/qa/improvements/PD-15/recovery-independent-review.md`.
  - Resume test battery: lint/typecheck, 388 unit tests (1 inactive-placeholder skip), 66 integration tests, gate regression suite, strict OpenSpec 10/10, traceability and integrity checks succeeded — evidence: `docs/qa/phase-4/slice-1-resume-battery.txt`. E2E and archive trajectory have zero scope; they are SKIP-pending / NOT-EARNED, never PASS.
  - Real-data negative smoke probes refused source/generated/local files, copied passage/PDF/image/key and corrupt datasets without changing the primary index/dataset — evidence: `openspec/changes/archive/2026-12-03-add-content-foundation/smoke-evidence.txt` (2026-12-02 section).
  - Three independently judged synthetic error-clarity cases scored 100; coverage and eval baselines established and sealed in local commit5dcd586, independently reviewed (see `docs/qa/phase-4/slice-1-followup-independent-review.md`) — evidence: `docs/qa/eval-report.md`, `evals/results/latest.json`, `quality/coverage-baseline.json`, `quality/eval-baseline.json`, `docs/qa/phase-4/slice-1-resume-battery.txt`.
  - G0 earned — evidence: `docs/phase-0-checklist.md` § 3.1; GitHub CI run 46441685399 green
  - G1 approved — evidence: `docs/qa/phase-1/g1-signoff.md`, `docs/qa/phase-1/g1-battery-2026-11-30.txt`
  - Klar design system integrated — evidence: `docs/qa/phase-0-audit/design-integration-2026-11-30.txt`
  - PD-1 landed (release hygiene on PRs into main; checkout fetch-depth 0; integrity re-sealed) — evidence: `docs/qa/improvements/PD-1/proposal.md` (red 5/9 → green 9/9), `docs/qa/improvements/PD-1/review-findings.json`
  - G3 earned (plan approved at Checkpoint 2; acceptance existence green with 6 owner-approved Future waivers, COR-3; vision-verify mechanism PD-6) — evidence: `docs/qa/phase-3/g3-battery-2026-12-01.txt`, `docs/qa/improvements/PD-6/proposal.md`
  - COR-2 resolved with evidence (owner, 2026-12-01) — evidence: `retro/corrections/002-claim-corrected-pr-1-review-release-mode-timing-.correction.json`, `docs/qa/phase-2/owner-decisions-pending.md`
  - PD-12 landed (release mode cannot silently deactivate; fail-closed selector; integrity re-sealed) — evidence: `docs/qa/improvements/PD-12/proposal.md` (red 9/20 → green 20/20), `docs/qa/improvements/PD-12/review-findings.json`
  - G2 earned: 9 baseline specs, every MVP FR/NFR owned once, strict validate 9/9 — evidence: `docs/qa/phase-2/baseline-specs.md`, `docs/qa/phase-2/g2-battery-2026-12-01.txt`
  - WX-3 closed, design handoff integrated, F-1..F-8 reconciled with approvals preserved — evidence: `docs/qa/phase-1/design-reconciliation.md`, `docs/qa/phase-1/design-reconciliation-battery-2026-11-30.txt`

> This header is machine-read: keep the exact formats `Phase <N>` and `G<N>`,
> and give every done/verified claim an evidence path — `gate-status`
> hard-fails on divergence between this header and computed gate status.

## Source Of Truth

1. `AGENTS.md` — project agent rules.
2. `docs/workflow-extensions.md` — project-specific additions to the factory playbook (WX-1…WX-6).
3. `docs/current-state.md` — this handoff.
4. `docs/phase-0-checklist.md` — Phase 0 / G0 status with evidence.
5. `docs/requirements.md` — canonical FR/NFR/TC/BC requirements (approved at G1).
6. `docs/product-brief.md` — product narrative; `docs/clarifications.md` — Checkpoint 1 answers; `docs/input/` — owner input and source facts.
7. `docs/mvp-capability-plan.md` — change sequence and scope (Phase 3).
8. `openspec/project.md` + `openspec/specs/` — accepted behavior.
9. `docs/adr/` — architecture decisions.
10. `docs/qa/` — QA proof pack and recordings.

## OpenSpec Status

```bash
npx openspec validate --all --strict   # 2026-12-01: exit 0, 9 specs passed
npx openspec list
```

Active change: none. Archived changes: `2026-12-03-add-content-foundation` (slice 1, merged in `a1665e9`) and `2026-12-03-add-app-shell` (slice 2, on `slice/2-app-shell`, PR #4 open).

Historical G0–G3 approvals below do not mean the current audit/build passes. Scope NOT delivered: merge/push of this branch, slices 3–8, deployment. See `openspec/changes/archive/2026-12-03-add-app-shell/green-evidence.txt` for the current slice evidence.

## Validation Commands

```bash
npm run lint && npm run typecheck && npm run build
npm run test:run && npm run test:integration
npm run test:e2e   # 0 e2e files → SKIP-pending (not a pass)
node scripts/qa-verify.mjs   # NOT-EARNED until evidence exists (strict mode: app/ present)
node scripts/gate-status.mjs
npx openspec validate --all --strict
```

## Environment / Deployment

- GitHub remote `origin` (the owner pushes; no push or deploy without explicit owner approval). Not deployed (BC-10).
- Design system: Klar 1.2, `docs/design-system.md` (ADR-0003). Approved product design: `design/product/`. Stack: `docs/adr/0001-default-stack.md`. No DB/auth/email in the MVP. Node >=22.18 (native TS stripping); Node 24 locally, Node 22 in CI.

## Agent Rules / Gotchas

- `gate-status` prints G0, G2 and G8 PASS from weak or empty evidence (checklist V-02, V-03, F-02, F-20). Do not cite them as gate evidence; cite the phase records under `docs/qa/`.
- The PostToolUse ESLint hook exits 2 on ESLint *errors* in edited files. Fix them; never bypass.
- `qa-verify`/`gate-status` run in strict mode because `app/` exists, so NOT-EARNED lines are expected until real evidence exists (checklist § 3.1, F-08).
- `next dev` re-adds the Next.js agent-rules block to AGENTS.md. It is already committed there; keep it.
- CI release hygiene is phase-aware (`scripts/check-release-mode.mjs`): it switches on when the capability plan or any OpenSpec change exists. Deleting or lowering a trigger no longer switches it off: anything ever committed in HEAD's ancestry keeps it ON, and unreadable history fails the CI step (PD-12). From then on `main` must never hold an unarchived change: merge a slice only after `openspec archive`. PR runs into main apply the same flag since PD-1; `npm run test:gates` guards it. Improvement proposals live in `docs/qa/improvements/PD-<n>/`, never in `openspec/changes/` (PD-4).
- Never commit third-party content (BAMF texts and images, the answer compilation, screenshots of the real dataset): it is generated locally only (G1 condition, TC-9, A-35).
- Never commit absolute home paths or the OS username. The pre-commit hook blocks them (checklist E-23); write `~` instead. History was rewritten on 2026-11-30 to remove one (V-07).
- Do not archive OpenSpec changes before implementation and smoke test.
- `package.json` `overrides` pins `cross-spawn` 7.1.2 for the OpenSpec CLI (critical advisory GHSA-ghv9-86vm-4v8m). It is temporary: remove it when OpenSpec ships a patched `cross-spawn` itself (`docs/dependency-overrides.md`). Never relax the audit gate instead.
