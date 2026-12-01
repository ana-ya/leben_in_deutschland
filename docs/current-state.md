# Current State

> Persistent handoff file for future agent windows. A quick map, not a
> replacement for source-of-truth artifacts. Always verify with OpenSpec,
> tests, and the repo.

## Last Updated

- **Date and time:** 2026-12-01 12:30:00 (Europe/Berlin)
- **Current phase:** Phase 3
- **Last completed gate:** G3
- **Active change:** none
- **Progress:** G1 approved 2026-11-30 (redistribution condition: third-party content is generated locally only, FR-83 to FR-89). WX-3 closed 2026-11-30: the owner approved the product design, the prototype and Klar 1.2; the handoff is in `design/product/` and `design/klar/` (1.2); the owner decisions F-1 to F-8 are reconciled into the requirements (FR-90 added; FR-14, FR-27, FR-28, FR-47, FR-53, NFR-25, NFR-27, TC-4 amended or annotated; § 5.1 design-derived acceptance criteria). Scope: FR 64 MVP / 26 Future, NFR 30 / 11, TC 12 / 1, BC 11 / 1. Work is on branch `docs/reconcile-f1-f8` (owner pushes and opens the PR).
- **Next task:** the owner reviews and merges PR #2 (capability plan, G3). After merge, Phase 4 starts with slice 1 `add-content-foundation` only when the owner says so (slices 1–3 sequential; executed RED evidence per slice). README legal text approved 2026-12-01 (`docs/qa/phase-3/readme-legal-approved.md`). `npm run check:vision` and `qa-verify` report NOT-EARNED [no-evidence-due] until slice 2 is archived; from then on `check:vision` must be a blocking CI step (`tests/ci-vision-wiring.test.mjs`).
- **Claims:**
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

Archived changes: none.

## Validation Commands

```bash
npm run lint && npm run typecheck && npm run build
npm run test:run && npm run test:integration && npm run test:e2e   # 0 tests → SKIP-pending
node scripts/qa-verify.mjs   # NOT-EARNED until evidence exists (strict mode: app/ present)
node scripts/gate-status.mjs
npx openspec validate --all --strict
```

## Environment / Deployment

- GitHub remote `origin` (the owner pushes; no push or deploy without explicit owner approval). Not deployed (BC-10).
- Design system: Klar 1.2, `docs/design-system.md` (ADR-0003). Approved product design: `design/product/`. Stack: `docs/adr/0001-default-stack.md`. No DB/auth/email yet. Node 24 locally, Node 22 in CI.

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
