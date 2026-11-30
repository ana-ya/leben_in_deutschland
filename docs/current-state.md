# Current State

> Persistent handoff file for future agent windows. A quick map, not a
> replacement for source-of-truth artifacts. Always verify with OpenSpec,
> tests, and the repo.

## Last Updated

- **Date and time:** 2026-11-30 10:45:00 (Europe/Berlin)
- **Current phase:** Phase 0
- **Last completed gate:** none — G0 is open (see `docs/phase-0-checklist.md` § 3.1)
- **Active change:** none
- **Progress:** The Project Factory loop is installed (agents, workflows, check scripts, git hooks, CI file, OpenSpec, integrity lock). A read-only Phase 0 audit found G0 not met: no stack ADR-0001, no scaffold, lint/build scripts missing, no `.env.example`, PostToolUse ESLint hook not yet effective, design foundation (WX-1) not started.
- **Next task:** PAUSED, waiting for the design-system handoff from Claude Design (checklist D-01). Do NOT start Phase 1. Stack is decided: the default, Next.js (App Router) + React (ADR-0001 still to write). Remaining G0 work: ADR-0001, then the scaffold, then the design import (WX-1), then re-run the checklist § 3.3 to earn G0.
- **Claims:**
  - Loop installed and git hooks fire — evidence: `trace/ledger.jsonl` (hook-run events), `docs/phase-0-checklist.md` rows E-09, E-10, E-14
  - Phase 0 audit performed — evidence: `docs/phase-0-checklist.md`, `docs/qa/phase-0-audit/battery-2026-11-30.txt`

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

The stack is not scaffolded yet, so `lint`, `build` and `test:*` are not defined. See checklist E-12.

```bash
node scripts/qa-verify.mjs
node scripts/gate-status.mjs
npx openspec validate --all --strict
```

## Environment / Deployment

- Local only: standalone git repo on `main`, no remote. No push or deploy without explicit user approval.
- Stack: the default, Next.js (App Router) + React, decided by the user on 2026-11-30. ADR-0001 is still to be written.

## Agent Rules / Gotchas

- `gate-status` prints G0 PASS and G2 PASS today; both are weaker than the gate checklist (checklist V-02, V-03). Do not cite them as gate evidence.
- The PostToolUse ESLint hook exits 2 on `.ts/.js/.mjs` edits until ESLint and an `eslint.config.*` are installed (checklist E-11).
- Do not archive OpenSpec changes before implementation and smoke test.
