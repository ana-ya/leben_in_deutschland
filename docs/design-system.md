# Design System: Klar

How this app uses the approved **Klar** design system. Read this before building any UI.
Decision record: [ADR-0003](adr/0003-klar-design-system.md). Snapshot and provenance:
[`design/klar/README.md`](../design/klar/README.md).

## Where it lives

| Layer | Location | Edit? |
|---|---|---|
| Source of truth | the Klar artifact in Claude Design (owner-held link) | yes, by design, then re-import |
| Canonical tokens in repo | `design/klar/tokens.json` | only by re-import |
| Generated theme | `design/klar/klar-theme.css` (+ `tokens.css`, `klar-tokens.json`) | never; run `npm run tokens:build` |
| App wiring | `app/globals.css` (imports the theme), `app/fonts.ts`, `app/layout.tsx` | yes |
| Brand assets | `app/icon.svg`, `app/apple-icon.png`, `app/manifest.ts`, `public/icons/`, `public/brand/` | only by re-import |
| Guidelines | `design/klar/docs/*.md`, `design/klar/components/README.md` (all components, boundary table) | read-only |
| Component API contract | `design/klar/reference/index.d.ts.txt` | read-only |
| Component port sources | `design/klar/reference/*.tsx.txt`, `*.ts.txt` (typed ports), `bundle.js.txt` / `bundle.css.txt` (reference implementation of all components) | read-only; port from them |
| Approved product design | `design/product/` (spec, prototype, validation, reconciliation brief); see its README | read-only; specs cite it (WX-4) |

`design/` is excluded from TypeScript, ESLint and Tailwind's class scan, so nothing in it compiles or ships.

## Using it in code

- **Tokens through Tailwind utilities only.** The theme resets Tailwind's default colours, radii
  and shadows, so `bg-red-500` or `rounded-2xl` do not exist. Use the role tokens first:
  `bg-surface-page`, `bg-surface-card`, `text-text-primary`, `text-text-secondary`, `border-ink-400`,
  and only then the raw scale (`ink-900`). Never write a hex value in a component.
- **Type styles:** `text-question` (question stems, never in the display face), `text-body-lg`
  (answers, explanations), `text-body`, `text-label`, `text-caption`, `text-overline`; headings use
  `font-display` + `text-display` / `text-heading-1…3` / `text-stat`. From `md`, `display` steps up to 48px and `heading-1` to 36px.
- **Spacing:** the 4px scale is Tailwind's default multiplier, so `p-4` = `space-4`. Sizes:
  `min-h-control-md`/`-lg`, `size-target-min` (48px tap targets), `max-w-content-max` (640px learning column), `max-w-page-max`.
- **Shape and depth:** `rounded-md` (controls), `rounded-lg` (cards), `rounded-xl` (heroes), `rounded-pill`;
  `shadow-card`, `shadow-raised`, `shadow-lift` / `shadow-lift-accent` (primary/accent buttons only).
- **Wrapping:** `text-running` on questions, answers and explanations; `text-label-wrap` on buttons,
  chips, badges. Never truncate exam content.
- **Logical properties only** (`ps-*`, `pe-*`, `ms-*`, `text-start`), so layouts mirror in RTL.
- **Motion:** `duration-150` + `ease-snap` for state changes; `prefers-reduced-motion` is handled by the theme's base layer.
- **Signal yellow** (`signal-400`) is a fill for reward/accent with ink on it; never text, never a lone border.

## Language

- `<html lang="de" dir="ltr">` today. Klar separates the **app language** (UI chrome) from the
  **learning language** (exam content, always German). Phase 1 added the app languages de/en/ru
  (FR-14: switchable from the main screens only, not stored in the URL), so the port of `KlarProvider`
  (`design/klar/reference/`) lands with the first UI slice.
- Exam content always carries `lang="de"`, even inside a German UI, so hyphenation and screen-reader
  voices are right. Official terms (*Bundestag*, *Grundgesetz*) are never paraphrased.
- German UI copy: *du*, sentence case, verb-first buttons ("Weiter", "Antwort prüfen"), digits for
  numbers, no emoji. Product name is always **Leben in Deutschland**, never translated or shortened.
- Fonts: Bricolage Grotesque (display), Atkinson Hyperlegible Next (body), Golos Text (Cyrillic
  fallback, loaded with Cyrillic subsets only), via `next/font` in `app/fonts.ts`.

## Components

Klar 1.2 defines 23 components including KlarProvider (guidelines in `design/klar/components/README.md`, API in
`design/klar/reference/index.d.ts.txt`). 1.2 added TabBar, SideNav, Dialog (dialog and sheet), RadioList,
StatusBreakdown, QuestionNavigator and Countdown (owner decision F-7): the product uses these instead of
app-local versions. Practice composes AnswerGroup, Button and Feedback; QuestionCard is a learn-mode
reference only and is not used for the FR-18/FR-19 flow. **None are in the app yet.** A slice that needs one:

1. ports it from `design/klar/reference/` (typed port if one exists, otherwise `bundle.js.txt` plus the
   guideline and `index.d.ts.txt`), keeping the client boundary from the components README, into the
   slice's module, keeping props, classes and accessibility attributes as designed;
2. writes its tests first (Factory test-first rule), including the keyboard and ARIA behaviour in
   `design/klar/docs/accessibility.md`;
3. adds `lucide-react` the first time an icon is needed (Klar's icon source);
4. fixes the known lint error in the `AnswerGroup` port (`prefer-const` on `cur`, line 52); it is a
   lint rule, not a visual or behaviour change.

The ports type-check against this stack (Next 16.4, React 19, strict TS) as delivered (verified 2026-11-30).

**Known defects in the Klar reference: fix them when porting** (each is an acceptance check, KP-1 to KP-7, of the slice that first ports the component; see `docs/qa/phase-2/klar-port-acceptance-checks.md`) (found by the PR #1 review, 2026-12-01, verified against
`design/klar/reference/`). The snapshot stays verbatim, so each port fixes its defect and adds a test for it:

| Component | Defect in `bundle.js.txt` / `bundle.css.txt` | Port must |
|---|---|---|
| Dialog | the focus trap's `button` selector also matches `tabindex="-1"` buttons (e.g. inside AnswerGroup), so Tab can leave the dialog | build the trap from visible, enabled, sequentially tabbable elements only |
| Card | `k-card-head` renders only with `title`, `aside` or `eyebrow`, so a lone `description` is dropped | include `description` in the condition |
| Button (as link) | `href` stays on a disabled or loading link, so middle-click and the context menu still navigate | drop `href` while disabled or loading |
| Feedback | `live={false}` omits `aria-live`, but `role="status"` is still an implicit polite live region | set `aria-live="off"` when `live` is false |
| Countdown | `say` keeps the old message, so a second crossing of `warnAt` is not announced | clear `say` when the countdown leaves the warning window |
| ProgressRing (CSS) | `.k-ring-box svg` also rotates the 100 % check icon | rotate only the ring's direct SVG child |
| Spinner (CSS) | the reduced-motion rule restores an infinite spin | show a static indicator under `prefers-reduced-motion` |

The prototype (`design/product/prototype/`) is reference behaviour, not code to copy. Its `store.js` accepts stored
shapes that crash it, and its `data.js` shuffles with a comparator, so its content is engine-dependent. The product
follows the learning-progress spec instead (corrupt or invalid data → reset with a notice). Its question data is the
locally generated dataset (`content:ingest`, FR-83; read only by `lib/content/loader.ts`, NFR-37). The committed
static synthetic fixture (FR-88) is for CI and automated tests only, never the product's dataset.

Exploratory patterns in Klar (StreakCounter, Achievement, segmented exam tracker, QuestionCard
tools/assist slots, read-aloud, bookmarks, translation) are **not requirements**. Build them only if
a numbered requirement asks for them after Phase 1.

## Brand assets

- Logos: `<img src="/brand/lid-logo-horizontal-colour.svg" alt="Leben in Deutschland">` on light
  grounds, `…-reversed.svg` on ink. If the name is visible beside the symbol, use `alt=""`.
- Minimum sizes, clear space and don'ts: `design/klar/docs/brand.md`. Never combine the mark with
  federal colours, the eagle or anything that looks official.
- `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png` and `app/manifest.ts` are wired. Since 1.2, `favicon.ico` is the
  official handoff file (it replaced the one packed under D-07).

## Verification (visual validation, WX-5)

Every UI slice's definition of done includes:

- `npm run check:tokens`: theme matches `tokens.json`;
- `node scripts/check-a11y.mjs` (axe, light + dark) with `BASE_URL` pointing at the running app;
- the `vision-verify` workflow on settled screenshots;
- Klar's own per-screen checklist (`design/klar/docs/accessibility.md` › Testing checklist):
  keyboard order, screen readers in German, 320px width at 200% zoom, greyscale;
- `check-visual-fidelity` only if a pixel-fidelity requirement is adopted (D-05).

## Updating Klar

1. Change the design system in Claude Design and get it approved.
2. Download `tokens.json` (and any changed docs, assets or ports) into `design/klar/`.
3. `npm run tokens:build`, then `npm run check:tokens`.
4. Update the version row in `design/klar/README.md`. Commit tokens and generated files together.
5. Renaming or removing a token is breaking: search for `--<name>` and `*-<name>` utilities first.
