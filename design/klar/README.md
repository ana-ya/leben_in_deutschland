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

## Contents

| Path | What | Used by the app? |
|---|---|---|
| `tokens.json` | **Canonical token source** (colour, type, spacing, radius, shadow, size) | input to `npm run tokens:build` |
| `klar-theme.css` | Tailwind CSS 4 `@theme` + base layer, **generated** | yes, imported by `app/globals.css` |
| `tokens.css`, `klar-tokens.json` | plain CSS variables / flat JSON, **generated** | no (non-Tailwind surfaces, scripts) |
| `docs/` | brand book (`overview.md`), `brand.md`, `accessibility.md`, `localization.md`, `nextjs-tailwind.md`, asset-group notes | guidance |
| `components/*.md`, `components/index.d.ts.txt` | component guidelines and the public API | guidance for ports |
| `reference/*.txt` | the design system's Next.js/Tailwind TSX ports, stored as text so nothing compiles or ships them | source to port from, test-first, per slice |

Brand assets copied to the app: `app/icon.svg` (favicon drawing), `app/apple-icon.png`,
`public/icons/icon-{192,512,512-maskable}.png`, `public/brand/*.svg` (12 lockups, symbols, wordmarks).

## Deliberately not imported

- `components/bundle.js` / `bundle.css` and the HTML previews: React 18 prototype runtime for the design-system page.
- Native app icons (`app-icon-1024.png`, Android adaptive foreground): no native app in scope.
- Favicon PNGs 16/32/48: `app/icon.svg` plus `apple-icon.png` cover current browsers.
- `favicon.ico`: **not in the artifact**. Klar says it ships in the "engineering handoff package", which we have not received (Phase 0 checklist D-07).

## Integrity

`npm run check:tokens` regenerates the three generated files in memory and fails on any drift from
`tokens.json`. At import, all three matched the artifact's copies byte for byte.
