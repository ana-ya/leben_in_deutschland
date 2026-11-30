# ADR-0002: Lean static context, everything else loaded on demand

- **Status:** Accepted
- **Date:** 2026-11-30
- **Deciders:** orchestrator + user (Project Factory G0)

## Context

Every agent turn pays for the static context (`CLAUDE.md` → `AGENTS.md`).
Per-domain rules, procedures and large references only matter on some turns.
The stack and domains of Leben in Deutschland are not decided yet (pre-Phase 1),
so the boundary is set now, before content piles up.

## Decision

We will hold the static layer to **≤ 4k tokens**: `AGENTS.md` keeps only durable
cross-cutting rules plus the managed factory-lessons region. Domain detail goes
in `lib/<domain>/` + `openspec/specs/<domain>/`. Procedures go in on-demand
skills. Framework APIs come from bundled package docs. The split is documented
in `docs/context-architecture.md`.

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| Lean static + dynamic layer (chosen) | Cheap turns; rules stay findable | Needs regular demotion of content |
| Everything in AGENTS.md | One place to look | Token cost on every turn; rules get diluted |

## Consequences

- At G0, AGENTS.md is ~3.4k tokens (mostly the 6 lessons). Little headroom is
  left, so new domain rules default to the dynamic layer.
- Crossing the budget is a reason to demote content, recorded as a new ADR,
  never a silent budget increase.
