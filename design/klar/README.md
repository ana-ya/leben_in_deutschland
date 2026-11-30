# Klar snapshot (design system for Leben in Deutschland)

A read-only, versioned copy of the approved **Klar** design system. Do not edit files in this
folder by hand. How to use it: [`docs/design-system.md`](../../docs/design-system.md).

| | |
|---|---|
| Source | Claude Design artifact "Klar — Leben in Deutschland" (owner-private; link is held by the project owner) |
| Version | `1796039733-09be` (index `lastChange` 2026-11-30T11:54:56Z, "Brand identity 1.1") |
| Approved | 2026-11-30, by the project owner ("reviewed and approved in Claude Design") |
| Imported | 2026-11-30 (Phase 0, WX-1) |
| Canonical tokens | `tokens.json`, sha256 `085585794eeae0e0…` |
| Cross-checked | owner's zip export (2026-11-30 15:38, sha256 `6128a3480ccc72b6…`): 55 of 56 mapped files byte-identical, including every logo, icon, doc, port and the theme. `tokens.css` differs only in form (design-page variant with usage comments and 11 extra `--text-*` shorthands); all 69 shared variables have equal values. The repo keeps the `build-tokens.mjs` output that `check:tokens` verifies. The zip's favicon PNGs equal the `favicon.ico` entries. |

## Contents

| Path | What | Used by the app? |
|---|---|---|
| `tokens.json` | **Canonical token source** (colour, type, spacing, radius, shadow, size) | input to `npm run tokens:build` |
| `klar-theme.css` | Tailwind CSS 4 `@theme` + base layer, **generated** | yes, imported by `app/globals.css` |
| `tokens.css`, `klar-tokens.json` | plain CSS variables / flat JSON, **generated** | no (non-Tailwind surfaces, scripts) |
| `docs/` | brand book (`overview.md`), `brand.md`, `accessibility.md`, `localization.md`, `nextjs-tailwind.md`, asset-group notes | guidance |
| `components/*.md`, `components/index.d.ts.txt` | component guidelines and the public API | guidance for ports |
| `reference/*.txt` | the design system's Next.js/Tailwind TSX ports, stored as text so nothing compiles or ships them | source to port from, test-first, per slice |

Brand assets copied to the app: `app/icon.svg` (favicon drawing), `app/favicon.ico` (see below), `app/apple-icon.png`,
`public/icons/icon-{192,512,512-maskable}.png`, `public/brand/*.svg` (12 lockups, symbols, wordmarks).

## Deliberately not imported

- `components/bundle.js` / `bundle.css` and the HTML previews: React 18 prototype runtime for the design-system page.
- Native app icons (`app-icon-1024.png`, Android adaptive foreground): no native app in scope.
- Favicon PNGs 16/32/48 as separate files: they are packed into `app/favicon.ico` instead.

## Derived asset

`app/favicon.ico` was not in the artifact (Klar ships it in an "engineering handoff package" we did not receive).
On the owner's approval (2026-11-30, checklist D-07) it was packed from the artifact's own `favicon-16.png`, `favicon-32.png`
and `favicon-48.png`. It is a PNG-in-ICO container holding those three files byte for byte (entry sha256 prefixes
`ac17ddb2fd6f03f1`, `e2bf78d285e6adad`, `fceb0e25a357193b`), so the pixels are unchanged. Replace it if the handoff `.ico` arrives.

## Integrity

`npm run check:tokens` regenerates the three generated files in memory and fails on any drift from
`tokens.json`. At import, all three matched the artifact's copies byte for byte.
