# Workflow Extensions — Leben in Deutschland

> **Canonical, durable record** of the project-specific additions to the Project Factory
> playbook (`.project-factory/MASTER-PROMPT.md`, gates in
> `.project-factory/checklists/quality-gates.md`). Read this at session start together with
> `docs/current-state.md`.
>
> These extensions **add** steps and checkpoints only. Every original phase, gate (G0–G8),
> approval checkpoint, agent, workflow, hook and check stays in force, unchanged. Where an
> extension and the playbook seem to conflict, the stricter rule wins. Never skip a factory
> step because of this file.
>
> Recorded: 2026-11-30 from the user's instructions. Change this file only on explicit
> user instruction, and log the change in the history table at the bottom.

## Purpose of the project

Evaluate Project Factory as an AI-driven SDLC framework on a real greenfield product.
Rules that follow from that purpose:

- **Small MVP scope.** When in doubt, tag a requirement `Future`, not `MVP`.
- **Default stack** (MASTER-PROMPT Phase 0 §2) unless a numbered requirement justifies a
  deviation. Each deviation gets an ADR that cites that requirement.
- **Preserve the factory.** Do not modify the plugin (`tools/project-factory`). Do not
  weaken, bypass or remove any agent, workflow, guardrail, gate or check. Record framework
  defects found during the evaluation as findings (see `docs/phase-0-checklist.md` § 3.4),
  not as local patches.
- **No push to GitHub and no deploy** without the user's explicit approval for that action.

## Extensions by phase

| ID | Phase | Extension | Done when (evidence) |
|---|---|---|---|
| WX-1 | Phase 0 | **Design foundation before Phase 1.** Wait for the design-system handoff from Claude Design. Import the approved typography, colors, design tokens, component references and assets. Document how implementation agents use them (`docs/design-system.md`). **Do not** generate or implement product-specific screens. | Items D-01…D-04 in `docs/phase-0-checklist.md` are Done with evidence. This is an **added G0 criterion**: G0 is not earned without it. |
| WX-2 | Phase 1 | **Requirements via the built-in `requirements-analyst`** subagent, run on the user's product input. It produces `docs/product-brief.md`, `docs/requirements.md` and the batched clarification list. The original Checkpoint 1 (scope sign-off) still applies. | G1 as defined, plus the analyst's output committed. |
| WX-3 | After G1 | **Design pause (new checkpoint 1b).** After G1 approval, STOP before Phase 2. The user does the product design and builds an interactive prototype in Claude Design, then hands back the approved design artifacts. | The user explicitly says Phase 2 may start, and the approved artifacts are in the repo with an approval note. |
| WX-4 | Phase 2 | **Design-aware baseline specs.** Bring the approved design artifacts into the baseline OpenSpec specs: scenarios and acceptance criteria refer to the approved designs. Decide each UI requirement's verification method (e.g. vision-verify, a11y, visual-parity) so that `check-acceptance-methods` has a mechanism for every declared method. | G2 as defined; spec scenarios cite design artifacts; acceptance methods declared. |
| WX-5 | Phase 3 | **Design foundations and visual validation in the capability plan.** `docs/mvp-capability-plan.md` covers the design-system foundation (tokens, base components) as a planned slice or as a cross-cutting NFR. Each UI slice's definition of done lists its visual checks: `check-a11y` light+dark, `vision-verify`, and `check-visual-fidelity` with `quality/visual-parity.config.json` if a pixel-fidelity requirement exists. | G3 as defined; the plan shows these rows. Checkpoint 2 unchanged. |
| WX-6 | All | **AGENTS.md stays lean.** Design-system details live in `docs/design-system.md` (dynamic layer, per `docs/context-architecture.md`). AGENTS.md carries only pointers. | AGENTS.md ≤ 4k tokens (ADR-0002). |

## Resulting phase / checkpoint sequence

```
Phase 0 ─ loop (done) → stack ADR + scaffold → design-system import (WX-1) → G0
Phase 1 ─ requirements-analyst (WX-2) → Checkpoint 1: scope sign-off → G1
          ── PAUSE: product design + interactive prototype in Claude Design (WX-3, checkpoint 1b) ──
Phase 2 ─ design-aware baseline specs (WX-4) → G2
Phase 3 ─ capability plan incl. design foundations + visual validation (WX-5)
          → Checkpoint 2: plan approval → G3
Phase 4+ ─ unchanged factory loop (G4–G8), improvement-approval checkpoint unchanged
```

## Change history

| Date | Change | By |
|---|---|---|
| 2026-11-30 | Initial record of WX-1…WX-6 from the user's instructions | orchestrator (Phase 0 audit) |
