# Current State

> Persistent handoff file for future agent windows. A quick map, not a
> replacement for source-of-truth artifacts. Always verify with OpenSpec,
> tests, and the repo.

## Last Updated

- **Date and time:** 2026-11-30 11:30:00 (Europe/Berlin)
- **Current phase:** Phase 0
- **Last completed gate:** none — G0 is open (see `docs/phase-0-checklist.md` § 3.1)
- **Active change:** none
- **Progress:** The loop is installed; the default stack is scaffolded (ADR-0001); the approved Klar design system is integrated (ADR-0003): tokens and theme, fonts, `lang="de"`, icons, manifest and logos. Components are kept as reference and ported per slice. The G0 commands are green and axe reports 0 serious/critical violations. G0 is ready for owner sign-off; it waits only on the human disposition of correction COR-1 and acceptance of CI's expected pre-Phase-1 red.
- **Next task:** PAUSED for the owner: disposition COR-1 and sign off G0 (checklist § 3.1). Optional: provide `favicon.ico` (D-07). Then Phase 1 via the requirements-analyst (WX-2). Do NOT start Phase 1 before that.
- **Claims:**
  - Loop installed and git hooks fire — evidence: `trace/ledger.jsonl` (hook-run events), `docs/phase-0-checklist.md` rows E-09, E-10
  - G0 command set green after scaffold — evidence: `docs/qa/phase-0-audit/g0-battery-2026-11-30.txt`
  - Klar design system integrated and verified — evidence: `docs/qa/phase-0-audit/design-integration-2026-11-30.txt`, `design/klar/README.md`
  - Integrity lock verifying — evidence: `factory-lock.json`, `docs/qa/phase-0-audit/design-integration-2026-11-30.txt`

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
- Open correction COR-1 makes `gate-status` and `correct --check` render red until a human dispositions it. That is intended.
- Never commit absolute home paths or the OS username. The pre-commit hook blocks them (checklist E-23); write `~` instead. History was rewritten on 2026-11-30 to remove one (V-07).
- Do not archive OpenSpec changes before implementation and smoke test.
