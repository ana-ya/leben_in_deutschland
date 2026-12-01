# Klar snapshot (design system for Leben in Deutschland)

A read-only, versioned copy of the approved **Klar** design system. Do not edit files in this
folder by hand. How to use it: [`docs/design-system.md`](../../docs/design-system.md).

| | |
|---|---|
| Source | Claude Design artifact "Klar — Leben in Deutschland" (owner-private; link is held by the project owner) |
| Version | **1.2** (owner decisions F-5 and F-7, 2026-11-30). Previous: 1.1, artifact version `1796039733-09be` |
| Approved | 1.1: 2026-11-30, by the project owner ("reviewed and approved in Claude Design"). 1.2: 2026-11-30, by the project owner ("The product design, interactive prototype and Klar 1.2 are approved.") |
| Imported | 1.1: 2026-11-30 (Phase 0, WX-1). 1.2: 2026-11-30 (WX-3 close), from the owner's handoff zip `klar-design-system-1.2.zip`, sha256 `5ffa4c95e976e1b0…` |
| Canonical tokens | `tokens.json`, sha256 `085585794eeae0e0…` |
| Cross-checked | owner's zip export (2026-11-30 15:38, sha256 `6128a3480ccc72b6…`): 55 of 56 mapped files byte-identical, including every logo, icon, doc, port and the theme. `tokens.css` differs only in form (design-page variant with usage comments and 11 extra `--text-*` shorthands); all 69 shared variables have equal values. The repo keeps the `build-tokens.mjs` output that `check:tokens` verifies. The zip's favicon PNGs equal the `favicon.ico` entries. |

## Contents

| Path | What | Used by the app? |
|---|---|---|
| `tokens.json` | **Canonical token source** (colour, type, spacing, radius, shadow, size) | input to `npm run tokens:build` |
| `klar-theme.css` | Tailwind CSS 4 `@theme` + base layer, **generated** | yes, imported by `app/globals.css` |
| `tokens.css`, `klar-tokens.json` | plain CSS variables / flat JSON, **generated** | no (non-Tailwind surfaces, scripts) |
| `docs/` | brand book (`overview.md`), `brand.md`, `accessibility.md`, `localization.md`, `nextjs-tailwind.md`, asset-group notes (1.1) | guidance |
| `components/README.md` | guidelines for all 23 components, with the client-boundary table | guidance for ports |
| `reference/index.d.ts.txt` | the public API contract (27 exports, boundary per component) | contract for ports |
| `reference/*.tsx.txt`, `*.ts.txt` | the typed Next.js/Tailwind ports (KlarProvider, AnswerGroup, Button, ProgressBar, messages, cn, index, fonts) | source to port from, test-first, per slice |
| `reference/bundle.js.txt`, `bundle.css.txt` | the reference implementation of all 23 components (React 18 runtime of the design-system page) | port source for components without a typed port, including the 7 added in 1.2 |

The snapshot's own docs keep the package's paths (`reference/index.d.ts`, `reference/showcase.html`, per-component READMEs, `src/klar/`). Read them through the mapping below; the snapshot is not hand-edited to change them.

Everything is stored as text or under `design/`, which TypeScript, ESLint and Tailwind's class scan exclude, so nothing here compiles or ships.

### 1.2 file mapping (handoff package → this folder)

| Handoff package | Here | Note |
|---|---|---|
| `tokens/*` | `tokens.json`, `klar-theme.css`, `tokens.css`, `klar-tokens.json`, `scripts/build-tokens.mjs` | byte-identical to 1.1 (tokens unchanged) |
| `docs/01-brand-book.md` | `docs/overview.md` | 1.2 adds the new component groups |
| `docs/02-components.md` | `components/README.md` | replaces the per-component `components/*.md` of 1.1 |
| `docs/03-localization.md`, `04-accessibility.md` | `docs/localization.md`, `docs/accessibility.md` | 1.2: new message keys; F-5 target sizes |
| `docs/05-nextjs-tailwind.md`, `06-brand.md` | `docs/nextjs-tailwind.md`, `docs/brand.md` | unchanged |
| `src/klar/*` | `reference/*.txt`, `app/fonts.ts` | only `messages.ts` changed (35 new keys per locale) |
| `reference/index.d.ts`, `bundle.js`, `bundle.css` | `reference/index.d.ts.txt`, `bundle.js.txt`, `bundle.css.txt` | |
| `brand/png/favicon.ico` | `app/favicon.ico` | the official handoff file now replaces the D-07 derived one |
| `brand/svg/*` | `app/icon.svg`, `public/brand/*.svg` | 1.2 bytes. Same drawings as 1.1; only the SVG serialisation differs (`/>` instead of `></path>`) |
| `docs/07-phase2-reconciliation.md`, `spec/`, `prototype/`, `validation/`, `README.md` | `design/product/` | product design, not design system: see `design/product/README.md` |

Brand assets copied to the app: `app/icon.svg` (favicon drawing), `app/favicon.ico` (see below), `app/apple-icon.png`,
`public/icons/icon-{192,512,512-maskable}.png`, `public/brand/*.svg` (12 lockups, symbols, wordmarks).

## Deliberately not imported

- `reference/previews/`, `showcase.html` and `vendor/` (React 18 UMD): the design-system page runtime. `bundle.js` / `bundle.css` are kept as text since 1.2, because they are the only port source for the 7 new components.
- Native app icons (`app-icon-1024.png`, Android adaptive foreground): no native app in scope.
- Favicon PNGs 16/32/48 as separate files: they are packed into `app/favicon.ico` instead.

## Favicon

1.1 had no `favicon.ico`. On the owner's approval (checklist D-07) one was packed from the artifact's 16/32/48 PNGs.
The 1.2 handoff ships the official `favicon.ico` (sha256 `dc6d589c48a76c9f…`; PNG entries at 16, 32 and 48 px), which
replaced the derived file on 2026-11-30, as D-07 planned.

## Integrity

`npm run check:tokens` regenerates the three generated files in memory and fails on any drift from
`tokens.json`. At import, all three matched the artifact's copies byte for byte.
