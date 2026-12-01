# Validation report — Klar 1.2

Run on 30 November 2026 against the files in this package (tokens.json sha256 `085585794eeae0e0`). Browser: Chromium (Playwright). Fonts: the real Atkinson Hyperlegible Next and Bricolage Grotesque, with Golos Text loaded with Cyrillic subsets only, as configured in `src/klar/fonts.ts`.

## Narrow layouts (320px and 360px)

Each run checks for horizontal page scroll, elements extending past the viewport, and clipped text.

| Preview | Languages | 320px | 360px |
| --- | --- | --- | --- |
| Localization lab (KlarProvider) | de, en, ru, uk | 4/4 pass | 4/4 pass |
| 15 component previews | de (plus mixed en/ru/uk samples) | 15/15 pass | 15/15 pass |

Total: **38/38 pass**. The screenshot `lab-320px-de-en-ru-uk.png` shows the lab at 320px in all four languages; the exam content stays German in every column.

The stress strings include "Повторить вопросы о федеральной земле", "Законодательство о гражданстве и требования к натурализации", "Запитання з неправильними відповідями", "Mecklenburg-Vorpommern" and a 13-word German answer option.

## Accessibility

- axe-core 4 (WCAG 2.0/2.1/2.2 A and AA rules) on all 16 previews, with the lab in Ukrainian: **0 violations**.
- AnswerGroup keyboard (scripted):
  - one tab stop
  - ↓/↑ move and select
  - Home/End work
  - Tab out and back returns to the chosen option
  - after reveal the group is `aria-readonly`, arrows move focus only, Space changes nothing, and the chosen option stays `aria-checked`
- Accessible names after reveal, for example: "Antwort B: Der Bundestag, Richtige Antwort" and "Antwort C: Der Bundesrat, Falsch · Deine Antwort".
- Colour contrast: all text/ground pairs are listed with ratios in `docs/04-accessibility.md` (computed, not estimated).

## Code

- `src/klar/*` type-checks with TypeScript 5 (strict), React 19 types and Next.js 15.5. next/font 15.5 provides `Bricolage_Grotesque`, `Atkinson_Hyperlegible_Next` and `Golos_Text`.
- `tokens/klar-theme.css` compiles with Tailwind CSS v4.3, and every class used in `src/klar/*.tsx` resolves against it.
- `node tokens/build-tokens.mjs tokens/tokens.json --check` reports all generated token files in sync.
- `reference/index.d.ts` declares exactly the 20 exports of `reference/bundle.js`, and every component has a preview.
- Messages render correctly in all four languages, for example "Lernsprache: Deutsch", "Learning language: German", "Язык обучения: немецкий", "Мова навчання: німецька", with plural forms "5 Tage", "5 days", "5 дней", "5 днів".

## Not covered here (to do on devices)

- VoiceOver (iOS Safari) and TalkBack (Chrome Android) passes in German and one Cyrillic app language.
- Hyphenation on older Android WebViews, where dictionaries may be missing (text then wraps whole).
- Native-speaker review of the Russian and Ukrainian strings and of the polite address form.

## Brand identity (1.1)

- Rendered at 1× on paper, card, ink and yellow grounds: the symbol at 24, 32, 48 and 64px; the favicon drawing at 16 and 20px. The three bars stay distinct at 16px, and the tick is dropped below 24px by design.
- `favicon.ico` contains 16, 32 and 48px images. `apple-touch-icon.png` and `app-icon-1024.png` are opaque full-bleed. The PWA "any" icons have transparent corners, and the maskable icon is full-bleed.
- Contrast: tile vs `surface-page` 13.4:1, white bars vs tile 14.2:1, yellow pick vs tile 8.8:1, reversed white tile vs ink 14.2:1.
- All wordmark text is outlined, so the SVGs need no fonts.

## Klar 1.2 additions

Run on 30 November 2026 against this package. Tokens are unchanged (sha256 `085585794eeae0e0`).

- **Reference previews:** all 24 previews (the 7 new ones included) at 320 and 360 px: **48/48 pass** (no horizontal scroll, nothing past the viewport, no broken images, no script errors). The showcase renders 24 sections without errors.
- **axe-core** (WCAG 2.0/2.1/2.2 A and AA) on every preview at 360 px: **0 violations**. A separate design-system run also had 0 violations with the Dialog open.
- **Dialog:**
  - focus moves into the dialog (`data-autofocus` first), Tab and Shift+Tab are trapped, and Escape and backdrop click close it
  - focus returns to the opener
  - the sheet variant is anchored to the bottom
- **Targets:** interactive Chip measures 48 px high; QuestionNavigator tiles, RadioList rows, TabBar and SideNav items are at least 48 px.
- **TabBar at 320 px:** long labels ("Einstellungen", "Настройки") hyphenate inside their cell instead of overflowing.
- **API:** `reference/index.d.ts` declares exactly the 27 exports of `reference/bundle.js`.
- **Messages:** `src/klar/messages.ts` type-checks with the 35 new keys per locale.

## MVP prototype (built on Klar 1.2)

`prototype/index.html`, Chromium via Playwright, real fonts:

- **Layout:** 24 screen states × 6 viewports (320×640, 375×760, 768×1024, 1024×768, 1440×900, 740×360) × de/en/ru = **432/432 pass**.
- **axe-core:** 24 states × 3 languages at 375 px = 72 scans, **0 violations**.
- **Behaviour:** **22/22 pass**, including:
  - F-2: a completed topic offers "Von vorn üben", the restart opens question 1 with storage unchanged, a new answer replaces only that status, and open topics still show "Üben"
  - F-8: after a timeout with 5 answers, exactly 5 statuses change
- **Strings:** 198 per language, no missing keys.
