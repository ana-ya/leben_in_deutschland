# Project: Leben in Deutschland

> OpenSpec project context. Capability specs live under `openspec/specs/<capability>/spec.md`;
> per-slice changes under `openspec/changes/<change-id>/`. Tool config: `openspec/config.yaml`.

## Purpose

A mobile-first web app that helps immigrants prepare for the German "Leben in Deutschland" test and the
Einbürgerungstest: choose a Bundesland, practise the official catalogue questions (all, by topic, mistakes),
take a timed 33-question exam simulation and follow progress across sessions. The MVP is a non-commercial,
locally runnable portfolio project (BC-10), not a deployed service. Narrative: `docs/product-brief.md`;
numbered requirements (FR/NFR/TC/BC): `docs/requirements.md` (G1-approved, reconciled with design decisions
F-1..F-8).

Key facts every spec relies on:

- Exam content (questions, options, image text alternatives) is German and marked `lang="de"` (FR-9). The UI
  language is de/en/ru (FR-14). Official names are never translated (NFR-27).
- No third-party content in the repository: the dataset is generated locally (`npm run content:ingest`,
  FR-83 to FR-89). Tests and CI use the committed synthetic fixture (FR-88).
- All learner data stays in the browser on this device (FR-59, NFR-2). No accounts, no server state.

Approved product design (WX-4): `design/product/spec/product-design-specification.md` (screens S0–S12,
flows, layouts, copy) and the prototype `design/product/prototype/index.html`. Scenarios cite screen IDs.

## Tech stack

Next.js 16 (App Router) + React 19, TypeScript, Tailwind CSS 4 with the Klar 1.2 design system, Vitest
(unit/integration), Playwright (e2e, axe). No database, auth or email in the MVP (ADR-0001, ADR-0003).

## Conventions

See `AGENTS.md` (module conventions, correctness rules, test-first, validation cadence).
