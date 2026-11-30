# Current State

> Persistent handoff file for future agent windows. A quick map, not a
> replacement for source-of-truth artifacts. Always verify with OpenSpec,
> tests, and the repo.

## Last Updated

- **Date and time:** 2026-11-30 16:00:00 (Europe/Berlin)
- **Current phase:** Phase 1
- **Last completed gate:** G0
- **Active change:** none
- **Progress:** G0 earned on 2026-11-30 with owner sign-off. Done so far: loop installed, default stack scaffolded (ADR-0001), Klar design system integrated (ADR-0003), CI made phase-aware (F-12) and green in a clean-clone replay, favicon.ico packed, correction COR-1 resolved. Phase 1 has started.
- **Next task:** Phase 1 (WX-2). Run the requirements-analyst subagent on the owner's product input to produce `docs/product-brief.md`, `docs/requirements.md` and the batched clarification list, then Checkpoint 1. After G1: PAUSE for product design + prototype in Claude Design (WX-3).
- **Claims:**
  - G0 earned — evidence: `docs/phase-0-checklist.md` § 3.1, `docs/qa/phase-0-audit/g0-battery-2026-11-30.txt`
  - Klar design system integrated and verified — evidence: `docs/qa/phase-0-audit/design-integration-2026-11-30.txt`, `design/klar/README.md`
  - CI green on Phase 0 (local replay) — evidence: `docs/qa/phase-0-audit/ci-replay-2026-11-30.txt`
  - COR-1 resolved — evidence: `retro/corrections/001-g0-is-not-passed-yet.correction.json`

> This header is machine-read: keep the exact formats `Phase <N>` and `G<N>`,
> and give every done/verified claim an evidence path — `gate-status`
> hard-fails on divergence between this header and computed gate status.

## Source Of Truth

1. `AGENTS.md` — project agent rules.
2. `docs/workflow-extensions.md` — project-specific additions to the factory playbook (WX-1…WX-6).
3. `docs/current-state.md` — this handoff.
4. `docs/phase-0-checklist.md` — Phase 0 / G0 status with evidence.
5. `docs/requirements.md` — canonical FR/NFR/TC/BC requirements (not yet written).
6. `docs/product-brief.md` — product narrative (not yet written).
7. `docs/mvp-capability-plan.md` — change sequence and scope (Phase 3).
8. `openspec/project.md` + `openspec/specs/` — accepted behavior.
9. `docs/adr/` — architecture decisions.
10. `docs/qa/` — QA proof pack and recordings.

## OpenSpec Status

```bash
npx openspec validate --all --strict   # 2026-11-30: exit 0, "No items found to validate."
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

- Local only: standalone git repo on `main`, no remote. No push or deploy without explicit user approval.
- Design system: Klar, `docs/design-system.md` (ADR-0003). Stack: `docs/adr/0001-default-stack.md`. No DB/auth/email yet. Node 24 locally, Node 22 in CI.

## Agent Rules / Gotchas

- `gate-status` prints G0 PASS and G2 PASS today; both are weaker than the gate checklist (checklist V-02, V-03). Do not cite them as gate evidence.
- The PostToolUse ESLint hook exits 2 on ESLint *errors* in edited files. Fix them; never bypass.
- `qa-verify`/`gate-status` run in strict mode because `app/` exists, so NOT-EARNED lines are expected until real evidence exists (checklist § 3.1, F-08).
- `next dev` re-adds the Next.js agent-rules block to AGENTS.md. It is already committed there; keep it.
- CI release hygiene is phase-aware (`scripts/check-release-mode.mjs`): it switches on when the capability plan or any OpenSpec change exists. Don't delete either to dodge it.
- Never commit absolute home paths or the OS username. The pre-commit hook blocks them (checklist E-23); write `~` instead. History was rewritten on 2026-11-30 to remove one (V-07).
- Do not archive OpenSpec changes before implementation and smoke test.
