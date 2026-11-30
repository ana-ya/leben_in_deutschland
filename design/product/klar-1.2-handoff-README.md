# Klar 1.2 — engineering handoff

Klar is the approved design foundation for **Leben in Deutschland**: design tokens, 23 React components, usage guidelines, localization conventions, accessibility notes, and the brand identity (the Antwort mark). It contains no product screens. Translation, read-aloud, bookmarks, exam modes and gamification appear only as **exploratory patterns**, not requirements.

Klar is maintained as a design system on claude.ai. This package is a complete snapshot of release 1.2 and does not need access to it. It also carries the approved MVP prototype and the **Phase 2 reconciliation brief** (`docs/07-phase2-reconciliation.md`): the owner decisions F-1 to F-8 of 30 Nov 2026 and the requirement amendments Claude Code applies to `requirements.md` before Phase 2.

> **Start here for Phase 2:** read `docs/07-phase2-reconciliation.md` first, reconcile `requirements.md`, then implement. The complete product design specification is in `spec/product-design-specification.md`. It is a standalone Markdown copy, with its diagrams as SVG in `spec/diagrams/`.

The package is self-contained: the spec, prototype, components, docs and brief all link to each other with relative paths and need no external documents. The only network use is optional: Google Fonts in the reference previews and the prototype, which fall back to system fonts offline.

## What's inside

```
tokens/
  tokens.json          canonical tokens: the only place a value is defined
  build-tokens.mjs     generates the three files below (Node 18+, no dependencies)
  klar-theme.css       Tailwind CSS 4 @theme + base layer + text-running / text-label-wrap utilities
  tokens.css           plain CSS custom properties + type classes
  klar-tokens.json     flat JSON for scripts, charts, email, native
src/klar/              Next.js (App Router) port, typed
  messages.ts          built-in strings: de, en, ru, uk; resolveMessages(), getDir()      server-safe
  KlarProvider.tsx     app language vs learning language; useKlar()                       client
  AnswerGroup.tsx      AnswerGroup + AnswerOption (WAI-ARIA radio group)                   client
  Button.tsx           shared (no hooks)
  ProgressBar.tsx      server-safe
  cn.ts, index.ts      helper, barrel
  fonts.ts             next/font setup; move to app/fonts.ts
reference/
  showcase.html        open in a browser: every component, live and interactive
  bundle.js / .css     reference implementation of all 23 components (window.Klar, React 18+)
  index.d.ts           the API contract: props, messages, Next.js boundary per component
  previews/, vendor/   showcase pages and React 18.3.1 UMD (MIT)
docs/
  01-brand-book.md     principles, voice, colour, type, space, motion, iconography
  02-components.md     guidelines for every component, with boundary table
  03-localization.md   language model, messages, fonts, wrapping and hyphenation conventions
  04-accessibility.md  WCAG 2.2 AA notes, contrast table, keyboard and screen-reader behaviour
  05-nextjs-tailwind.md setup, client boundaries, token synchronisation
  06-brand.md          logo variants, construction, clear space, minimum sizes, don'ts, app icons and favicons
  07-phase2-reconciliation.md  owner decisions F-1..F-8 and proposed requirement amendments (BC-6 style)
spec/
  product-design-specification.md  the complete MVP product design spec (screens, flows, layouts, a11y, copy, decisions)
  diagrams/            navigation-structure.svg, exam-flow.svg
prototype/
  index.html           the approved MVP prototype, self-contained (reference, not product code)
  src/, tests/         prototype sources and the verification scripts as executable specs
brand/
  svg/                 symbol, wordmark, horizontal and stacked logos in colour, reversed, mono and white;
                       app icon, Android adaptive foreground, favicon.svg (all text outlined)
  png/                 app-icon-1024, apple-touch-icon (180), icon-192/512, icon-512-maskable,
                       favicon-16/32/48, favicon.ico
validation/            report.md, 320px screenshot in four languages
```

The docs were written for the design system, so a few paths in them differ here:

| In the docs | In this package |
| --- | --- |
| `components/bundle.js`, `components/index.d.ts` | `reference/` |
| `assets/Exports/` | `tokens/` and `src/klar/` |
| component READMEs | `docs/02-components.md` |
| Logos, App icons and Favicon asset groups | `brand/svg/`, `brand/png/` |

## Quick start (Next.js 15 + Tailwind 4)

1. Copy `src/klar/` into `src/klar/`, and `fonts.ts` into `app/`.
2. Copy `tokens/klar-theme.css` and `tokens/tokens.json` into your app (e.g. `src/klar/`), and import the theme in `app/globals.css`:

   ```css
   @import "tailwindcss";
   @import "../src/klar/klar-theme.css";
   ```

3. Install the dependency: `npm i lucide-react`.
4. Icons: copy `brand/svg/favicon.svg` → `app/icon.svg`, `brand/png/favicon.ico` → `app/favicon.ico` and `brand/png/apple-touch-icon.png` → `app/apple-icon.png`, plus the manifest icons (`docs/06-brand.md` › Implementation).
5. Root layout: `<html lang={locale} dir={getDir(locale)} className={fontVariables}>` with `<KlarProvider locale={locale} contentLang="de">` around the app (full example in `docs/05-nextjs-tailwind.md` §1).
6. Port the remaining components from `reference/bundle.js`, using `src/klar/` as the pattern. Keep the props in `reference/index.d.ts` and the boundaries below.

## Rules that matter most

- **Two languages.** App language = UI chrome, via `KlarProvider locale` and `<html lang dir>`. Learning language = exam content, always `lang="de"`. Never translate questions in place; assistance goes in its own element with its own `lang`.
- **No hard-coded UI strings in components.** Built-in strings come from `messages.ts`, and everything else is a prop. Name the learning language with `messages.learningLanguage('de')`.
- **Client boundaries:**
  - *server-safe* (Badge, Card, Feedback, Icon, ProgressBar, ProgressRing, StatusBreakdown, StreakCounter, Achievement): no hooks; pass `labels={resolveMessages(locale)}`.
  - *shared* (Button, IconButton, Chip, RadioList, TabBar, SideNav): no hooks, no built-in text.
  - *client* (KlarProvider, TextField, AnswerGroup, AnswerOption, QuestionCard, Dialog, QuestionNavigator, Countdown): `'use client'`.
  - Never pass message objects (they contain functions) across the server→client boundary; pass `locale`.
- **Tokens.** Edit only `tokens.json`. Then `node tokens/build-tokens.mjs tokens/tokens.json --out <dir>`, and run it with `--check` in CI. Renaming a token is a breaking change.
- **Wrapping.** Use `text-running` for questions, answers and explanations, and `text-label-wrap` for buttons, chips, badges and tags. Always set `lang`. Keep numbers attached with U+00A0. Never truncate exam content.
- **Accessibility.** Keep the AnswerGroup keyboard model and `aria-checked` after reveal, 48px targets, the 3px focus ring, and colour plus icon plus word for every state.

## Verify

```bash
node tokens/build-tokens.mjs tokens/tokens.json --out <your token dir> --check   # tokens in sync
npx tsc --noEmit                                                                 # types
```

Results for this release: `validation/report.md`. Reference previews: 48/48 layout runs at 320/360 px with axe 0 violations. Prototype: 432/432 layout runs, 72 axe scans with 0 violations, 22/22 behaviour checks. Types and the token build are verified.

## Release notes

**1.2** (owner decisions F-5 and F-7, 30 Nov 2026)

- **New components:** TabBar, SideNav, Dialog (dialog and bottom-sheet variants), RadioList, StatusBreakdown, QuestionNavigator and Countdown, each with a preview, README, types and boundary.
- **New icons:** home, layers, barChart, settings, chevronRight, grid, externalLink, minus.
- **New message keys:** 35 per locale (de/en/ru/uk), in `messages.ts` and `bundle.js`.
- **Chip:** an interactive Chip now has a target of at least 48 px (`--target-min`). Badge, which is not interactive, is unchanged.
- **Foundation unchanged:** tokens are unchanged (`tokens.json` sha256 `085585794eea…`), and no existing component was redesigned.
- **Prototype:** the MVP prototype now uses the 1.2 components and adds the topic restart (F-2).
- **Phase 2:** the reconciliation brief is in `docs/07-phase2-reconciliation.md`. The complete product design spec is in `spec/` as a standalone copy.

**1.1**

- Brand identity: the Antwort mark (answer bars with the picked answer in signal yellow), chosen from three concepts.
- Assets: symbol, outlined wordmark, horizontal and stacked lockups (colour, reversed, one-colour ink and white), app icon (iOS full-bleed and Android adaptive foreground), favicon drawn separately for 16–23px, and PNG, ICO and PWA exports.
- Usage guidelines in `docs/06-brand.md`.
- The Klar tokens and components are unchanged.

**1.0 (approved)**

- Wrapping and hyphenation:
  - Running text hyphenates only words of 10+ letters with 4+ letters on each side.
  - Paragraphs avoid one-word last lines (`text-wrap: pretty`), and headings balance.
  - Buttons, chips, badges and tags break between words only.
  - Messages keep numbers attached with no-break spaces, and a no-break space precedes the em dash in Russian and Ukrainian.
- The learning-language label is localized: "Lernsprache: Deutsch", "Learning language: German", "Язык обучения: немецкий", "Мова навчання: німецька" (`messages.learningLanguage`).

**0.9**

- Localization-ready: app vs learning language, de/en/ru/uk messages, Golos Text for Cyrillic, RTL-safe logical layout.
- AnswerGroup radio-group semantics, with the choice kept after reveal.
- 320/360px validation, aligned types, React exports and boundaries, and the token build script.

**0.1**

- Initial Klar direction: tokens, components, accessibility notes and Tailwind 4 theme.

## Licences

- Fonts: Bricolage Grotesque, Atkinson Hyperlegible Next and Golos Text are SIL Open Font License, served by Google Fonts / next/font.
- React (vendor, reference only): MIT.
- Icons: built-in paths (original); `lucide-react` (ISC) for the app.
- Logo and icons: original artwork for Leben in Deutschland. The wordmark is outlined Bricolage Grotesque (OFL), which permits embedding outlined glyphs in a logo.

## Open items for the product phase

- Native-speaker review of the ru/uk strings and the address form.
- Screen-reader passes on real devices.
- Decide which exploratory patterns (assistance, read-aloud, bookmarks, exam mode, gamification) become requirements.
- Port the remaining components, including the 7 added in 1.2.
- Apply `docs/07-phase2-reconciliation.md` to `requirements.md` (owner review) before Phase 2.
- Klar: a `size` option or wrapper for a compact Feedback used as a banner (still open).
- Run a trademark clearance on the name and mark before launch.
