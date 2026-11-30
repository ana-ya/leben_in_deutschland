# Approved product design (WX-3 handoff)

This folder holds the product design for the MVP that the owner approved, in the form it was handed over. It is
read-only reference. Phase 2 specs cite it (WX-4), and Phase 4 slices port its screens to Next.js with the Klar components.
**It is not product code:** `design/` is excluded from TypeScript, ESLint, Vitest, Playwright and Tailwind's class
scan, so nothing here compiles, runs in CI or ships.

## Approval

> The product design, interactive prototype and Klar 1.2 are approved.

From the project owner, in chat, on 2026-11-30 (Europe/Berlin). In the same message the owner approved the eight design
decisions F-1 to F-8 that are recorded in `docs/07-phase2-reconciliation.md`. That approval closes WX-3
(`docs/workflow-extensions.md`). Record: `docs/qa/phase-1/design-reconciliation.md`.

## Provenance

| | |
|---|---|
| Source | the owner's handoff package `klar-design-system-1.2.zip` (sha256 `5ffa4c95e976e1b0541083c705be76decf683ed0216bc2ec3f256a1a09f2f4f8`), exported from Claude Design |
| Imported | 2026-11-30 |
| Design system part | moved to `design/klar/` (Klar 1.2; see the file mapping in `design/klar/README.md`) |
| Package README | `klar-1.2-handoff-README.md`, verbatim. Its paths refer to the package layout, not this repo |

## Contents

| Path | What | Used for |
|---|---|---|
| `spec/product-design-specification.md` (+ `spec/diagrams/*.svg`) | the complete MVP product design spec: screens S0–S12 (with sub-states S8a–c, S11a–c), flows, layouts, accessibility, copy and decisions | the source the Phase 2 scenarios cite |
| `prototype/index.html` | the approved clickable prototype, self-contained: Klar 1.2, React 18 UMD and a synthetic dataset are inlined. Open it in a browser | reference behaviour |
| `prototype/src/` | the prototype sources (screens, de/en/ru strings, synthetic data, storage) | reference behaviour, copy. Not to be copied as code |
| `prototype/tests/` | the design sign-off scripts: `matrix.mjs` (layout + axe) and `behave.mjs` (22 behaviour checks) | **executable specifications** to re-implement in Playwright (`e2e/`). They do not run here |
| `validation/report.md` (+ screenshot) | Klar 1.2 and prototype validation results from the design workspace | design-side evidence. It is not product evidence: product gates need their own runs |
| `docs/07-phase2-reconciliation.md` | the owner decisions F-1 to F-8 and the proposed requirement amendments | applied to `docs/requirements.md` on 2026-11-30 |

Relative links inside the spec and the brief (`../spec/…`, `../prototype/…`) resolve inside this folder. Links to
`../src/klar/` or `../reference/` point at the package layout; here they are `design/klar/reference/`.

## Checks at import (2026-11-30)

- **No third-party content (G1 condition, FR-87/FR-88, TC-9).** The prototype's questions are synthetic and invented
  for the design. Every 8-word sequence of the prototype source and page, the spec, the validation report,
  the component guidelines and `bundle.js` was compared with the text of the locally held BAMF catalogue. Shared sequences: **0**.
  The screenshot `validation/lab-320px-de-en-ru-uk.png` shows the Klar localization lab with sample strings, not
  catalogue content (A-35).
- **No machine paths.** The sign-off scripts hard-coded the design workspace's home directory. It is replaced with the
  placeholder `<design-workspace>/` (in `prototype/tests/*.mjs` and `prototype/README.md`).
- **Cross-reference update.** The brief asks to drop "(proposed)" after "FR-90" in the spec's screen table once the
  reconciliation merges. It is dropped in the same change that adds FR-90 to `docs/requirements.md`, so both land
  together. These two edits are the only changes to the handed-over files.
- **Tokens unchanged.** `tokens.json` sha256 `085585794eeae0e0…` equals the 1.1 snapshot. `npm run check:tokens` passes.

## Prototype-only behaviour

Settings › *Nur im Prototyp* and the exam overview have controls that load sample progress, block storage, simulate
damaged or missing data and warp the timer. They exist for review and testing only and are **not** product features.
