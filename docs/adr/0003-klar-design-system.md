# ADR-0003: Adopt the Klar design system as a token snapshot; port components per slice

- **Status:** Accepted
- **Date:** 2026-11-30
- **Deciders:** project owner (approved Klar in Claude Design); orchestrator recorded it

## Context

WX-1 (`docs/workflow-extensions.md`) requires the approved design foundation in place before
Phase 1. The approved export contains canonical tokens, a generated Tailwind 4 theme, next/font
setup, brand assets, guidelines, a React 18 prototype bundle, and TSX ports of six modules
(KlarProvider, messages, Button, AnswerGroup/AnswerOption, ProgressBar, cn). The factory requires
test-first implementation per slice, and every app file must be traceable to a requirement. No
requirements exist yet.

## Decision

1. Treat `design/klar/tokens.json` as the in-repo canonical copy. Generate the theme with the
   design system's own `build-tokens.mjs` (vendored as `scripts/build-tokens.mjs`). Guard drift with
   `npm run check:tokens`.
2. Wire into the app only foundations that every screen needs and that carry no product
   behaviour: theme import, fonts, `<html lang="de">`, theme colour, icons, manifest and logo files.
3. Keep the TSX ports, guidelines and API as **non-compiled reference** in `design/klar/`. The
   slice that first needs a component ports it test-first.
4. Do not import the prototype bundle, previews, native app icons or `lucide-react` now.

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| Snapshot + foundation now, components per slice (chosen) | Small G0 diff; components arrive with tests and FR refs; nothing unused ships | Each first-use slice carries a port |
| Copy all ports into `lib/klar/` now | Components ready on day one | Untested feature code at G0, no FR to trace to; adds `lucide-react` before any use; a lint error ships |
| Load `bundle.js` (`window.Klar`) | Exact prototype behaviour | React 18 global-script runtime in a React 19 server-component app; not production-shaped |

## Consequences

- `app/` gets no visual change beyond paper background, ink text and fonts until Phase 4.
- The design system remains the source of truth. Token changes flow design → `tokens.json` →
  `npm run tokens:build`, and are never hand-edited in CSS.
- Adaptations without visual change: (a) the theme is imported from `design/klar/` instead of being
  copied into `app/`; (b) `design/` is excluded from TS, ESLint and Tailwind source scanning;
  (c) the layout uses a fixed `lang="de"` (no locale routing yet); (d) the manifest omits `display`
  mode (PWA behaviour is a product decision).
- Open: `favicon.ico` is missing from the export (checklist D-07). The token drift check is not yet
  in CI, because CI is integrity-locked (D-08).
