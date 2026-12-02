# Current State

> Persistent handoff file for future agent windows. A quick map, not a
> replacement for source-of-truth artifacts. Always verify with OpenSpec,
> tests, and the repo.

## Last Updated

- **Date and time:** 2026-12-02 18:11:05 (Europe/Berlin)
- **Current phase:** Phase 4
- **Last completed gate:** G3
- **Active change:** `add-content-foundation` (slice 1), branch `slice/1-content-foundation`; not archived.
- **Progress:** Owner authorized Codex to resume slice 1 on 2026-12-02 and explicitly approved all 53 proposed topic assignments plus the narrow exact-Land-name exemption. Implemented F9 and round 2 correctness/security fixes with executed red→green evidence. Real ingestion: 460 automatic answers, 0 hand resolutions, 100 images/descriptions; real check: 25/25 structural/topic checks and 460 questions / 1,840 options / 0 mismatches. Evidence: `openspec/changes/add-content-foundation/f9-evidence.txt`, `openspec/changes/add-content-foundation/red-evidence-r2.txt`, `openspec/changes/add-content-foundation/guard-r2-evidence.txt`, `openspec/changes/add-content-foundation/smoke-evidence.txt`, `docs/qa/content-check-report.md`.
- **Next task:** Continue approved PD16 repair with persistent RED checkpoint before implementation. Owner explicitly reconciled FR85 on2026-12-02: README/setup+ingestion1, shell switch2, real S1 endpoint4; active design amendment being audited. All90 current data parts now have independently reviewed evidence (88 automated+2 local execution), committed523ec1f. PD5 honest producer/local-hook repair landed REDd24e4e9/GREEN4187580, but a separate confirmed prearchive consumer/applicability facet still needs a reviewed active-mode proposal. PD15 proposal-only recovery e15c338 preserves all11 unresolved historical events. Evidence: `docs/qa/phase-4/pd16-binding-validation.md`, `docs/qa/phase-4/pd16-current-evidence.md`, `docs/qa/phase-4/pd5-prearchive-applicability.md`, `docs/qa/improvements/PD-15/recovery-independent-review.md`. G4 not earned; no push/archive/merge/history rewrite/slice2.
- **Claims:**
  - PD5 native RED-before-GREEN repair:26 unchanged regression cases pass, existing20 release cases retain strict empty-release failure, only one of27 existing locked hashes changed under owner approval; evidence: `docs/qa/improvements/PD-5/red-current.json`, `docs/qa/improvements/PD-5/green-current.json`, `docs/qa/improvements/PD-5/independent-review.md`. Commits d24e4e9/4187580.
  - Post-reseal G4 command inventory retained: lint/types/unit/integration/gate regressions/OpenSpec/traceability/integrity/eval pass, trajectory NOT-EARNED and acceptance/process FAIL. Sandboxed build failed on worker port binding; fresh unrestricted build passes without source/config change. Evidence: `docs/qa/phase-4/pd5-postfix-g4-validation.txt`, `docs/qa/phase-4/pd5-postfix-unrestricted-build.txt`, `docs/qa/phase-4/pd5-postfix-native-battery.txt`. G4 remains not earned.
  - PD15 recovery proposal committed e15c338; exact eleven incident identities/provenance independently checked, no disposition or gate waiver. Evidence: `docs/qa/improvements/PD-15/recovery-events.proposed.json`, `docs/qa/improvements/PD-15/recovery-independent-review.md`.
  - Resume test battery: lint/typecheck, 388 unit tests (1 inactive-placeholder skip), 66 integration tests, gate regression suite, strict OpenSpec 10/10, traceability and integrity checks succeeded — evidence: `docs/qa/phase-4/slice-1-resume-battery.txt`. E2E and archive trajectory have zero scope; they are SKIP-pending / NOT-EARNED, never PASS.
  - Real-data negative smoke probes refused source/generated/local files, copied passage/PDF/image/key and corrupt datasets without changing the primary index/dataset — evidence: `openspec/changes/add-content-foundation/smoke-evidence.txt` (2026-12-02 section).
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

Active change: `add-content-foundation` (slice 1). Archived changes: none.

The previous Phase 3 / no-active-change header was stale; branch history and slice artifacts establish Phase 4. Historical G0–G3 approvals below do not mean the current audit/build passes. Scope NOT delivered: slice 1 archive/merge; slices 2–8; deployment. See `docs/qa/phase-4/slice-1-blockers.md`.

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
