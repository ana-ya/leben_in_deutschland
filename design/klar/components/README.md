# Component reference

Props are typed in `reference/index.d.ts`; live examples are in `reference/showcase.html`. Next.js boundary per component:

| Component | Boundary |
| --- | --- |
| KlarProvider | client |
| Icon | server-safe |
| Button | shared |
| IconButton | shared |
| Card | server-safe / client with onClick |
| TextField | client |
| Chip | shared |
| RadioList | shared |
| AnswerGroup | client |
| AnswerOption | client |
| QuestionCard | client |
| QuestionNavigator | client |
| Countdown | client |
| Feedback | server-safe |
| Dialog | client |
| TabBar | shared |
| SideNav | shared |
| Badge | server-safe |
| ProgressBar | server-safe |
| ProgressRing | server-safe |
| StatusBreakdown | server-safe |
| StreakCounter | server-safe · exploratory |
| Achievement | server-safe · exploratory |

Components marked **1.2** were added in Klar 1.2 (owner decision F-7, 30 Nov 2026).

## KlarProvider

Sets the **app language** (UI chrome, feedback, screen-reader text) separately from the **learning language** (questions and answers, German by default), and supplies the messages that client components render.

**Boundary:** client. **Consumer provides:** `locale` (e.g. `"ru"`), optional `dir` (defaults to `getDir(locale)`), `contentLang` (default `"de"`), and `messages` overrides.

The preview is a localization lab: switch the app language (de, en, ru, uk) and the width (320px, 360px, full) to see every component with long real-world labels. The exam content stays German throughout. The label above the answers uses `messages.learningLanguage('de')`, which gives "Lernsprache: Deutsch", "Learning language: German", "Язык обучения: немецкий" or "Мова навчання: німецька".

- Do set `<html lang dir>` from the same locale; KlarProvider does not render a wrapper element.
- Do name the learning language with `messages.learningLanguage(contentLang)`; never hard-code "Lernsprache: Deutsch".
- Do keep `contentLang="de"`: the test is in German, and translation is assistance, not a replacement.
- Server-safe components can't read the provider. Pass them `labels={resolveMessages(locale)}` (Next.js) or `labels={Klar.messages.ru}` (bundle).
- Don't pass message objects (they contain plural functions) from a Server Component into a client component. Pass the `locale` string instead.

## Icon

The built-in 24px stroke icons, drawn on Lucide-compatible geometry.

**Boundary:** server-safe. **Consumer provides:** `name`, optional `size` and `label` (only when the icon alone carries meaning).

Klar 1.2 adds `home`, `layers`, `barChart`, `settings`, `chevronRight`, `grid`, `externalLink` and `minus` for navigation and status. `arrowRight`, `chevronRight` and `externalLink` are directional and mirrors under `dir="rtl"`. In the Next.js port, use `lucide-react` and add the `icon-directional` class to directional icons.

## Button

Triggers an action. `primary` (ink, with a tactile bottom edge) is the one thing the screen is for.

**Boundary:** shared (no hooks; client only when a client parent passes `onClick`). **Consumer provides:** a verb-first label in the app language, `onClick` or `href`, and optional `iconLeft`/`iconRight`. Button has **no built-in text**: while `loading`, swap the label yourself ("Wird gespeichert").

| Variant | Use |
| --- | --- |
| `primary` | The main action. **One per view.** |
| `accent` | Signal yellow. Only for a celebratory start. Never beside a primary. |
| `secondary` | Alternatives: "Später", "Zurück". |
| `ghost` | Low-priority escapes. Underlined, so it reads as an action without colour. |
| `danger` | Destructive actions, behind a confirmation. |

States: hover, pressed (sinks 3px onto its edge), focus (3px `focus-ring`), `loading` (spinner and `aria-busy`), `disabled` (`aria-disabled`, so it stays focusable).

Text expansion: the label wraps at spaces onto a second line rather than overflowing, and the height grows from `control-md`/`control-lg`. Labels are not hyphenated.

- Do use `size="lg"` + `fullWidth` for the sticky bottom CTA on mobile.
- Do budget for about 40% longer labels than German; Russian and Ukrainian often run 20–40% longer than English.
- Don't put two `primary` buttons, or a `primary` and an `accent`, side by side.

## IconButton

A 48×48 icon-only button with a required accessible name; becomes a toggle when given `pressed`.

**Boundary:** shared. **Consumer provides:** `icon`, `label` in the app language (becomes `aria-label` and tooltip), `onClick`, and optional `pressed` and `variant` (`quiet`, `outline`, `inverse`).

The question tools shown in previews (read aloud, bookmark) are **exploratory examples**, not approved features. Put any such tools in QuestionCard's `tools` slot.

- Do use `variant="inverse"` on `surface-inverse`; focus switches to `focus-ring-inverse`.
- Don't use an IconButton for a primary action.

## Card

The container for topics, Bundesländer, stats and tips. Becomes one large tap target with `href` or `onClick`.

**Boundary:** server-safe when static or given `href`; client when given `onClick`. **Consumer provides:** `title`, optional `eyebrow`, `description`, `aside` (ProgressRing, Badge) and `children`, all in the app language.

Variants: default, `sunken`, `inverse`; `size="lg"` for heroes. On narrow screens the `aside` wraps below the title instead of squeezing it, and long titles hyphenate.

- Do make the whole card the link; don't nest buttons inside an interactive card.
- Don't stack cards inside cards.

## TextField

A labelled single-line input.

**Boundary:** client (`useId`). **Consumer provides:** a visible `label`, optional `hint`, `error` and `icon`, and native input props. All text is in the app language.

States: default (`ink-400` border), hover, focus, error (`aria-invalid` and `aria-describedby`), disabled. The icon and padding use logical properties, so they mirror in RTL.

- Do write errors as "what happened + what to do".
- Do set `inputMode`, `autoComplete` and, for names, `lang`/`spellCheck` that match what the user types.

## Chip

A toggle button for filters (topic area, Bundesland, wrong answers).

**Boundary:** shared. **Size:** at least 48 px tall, because a chip is interactive (NFR-25, owner decision F-5). Non-interactive labels use Badge, which may stay smaller. **Consumer provides:** label, `selected`, `onToggle(next)`, optional `icon` and `count`. Selected chips fill with ink and show a check; `aria-pressed` reflects the state.

Text expansion: labels wrap to two lines inside the chip; the corner radius keeps the pill shape at one line and softens to a rounded rectangle at two.

- Do wrap a set in `role="group"` with an `aria-label` in the app language.

## RadioList (1.2)

A labelled group of native radio inputs, styled as 48 px rows with an optional description line.

**Boundary:** shared. **Consumer provides:** `legend`, `name`, `options` (`value`, `label`, optional `description` and `lang`), `value`, `onChange`, optional `hint` and `layout` (`stack`, `inline`, `columns` from 560 px).

Keyboard and screen readers get native radio behaviour (arrow keys move and select). Give each language name its own `lang` in a language picker.

## AnswerGroup

The radio group that owns answer selection: it labels the options by the question, manages focus, and keeps the learner's choice through reveal.

**Boundary:** client. **Consumer provides:** `labelledBy` (id of the question stem) or `label`; `value`/`onChange` (controlled) or `defaultValue`; `revealed` and `correctValue` after checking; AnswerOptions as children. Optional `contentLang` (defaults to the provider's, `"de"`), `labels` and `letterShortcuts`.

Keyboard, following the WAI-ARIA radio group pattern:

| Key | Before reveal | After reveal (`aria-readonly`) |
| --- | --- | --- |
| Tab / Shift+Tab | one stop: the selected option, else the first | the selected option |
| ↓ → / ↑ ← | move focus **and select** (↔ mirror in RTL) | move focus only |
| Home / End | first / last, and select | first / last |
| Space / Enter | select the focused option | no change |
| A–D, 1–4 | only with `letterShortcuts`, and only while focus is in the group | no change |

Selection semantics: `aria-checked` always reflects the learner's choice, including after reveal. Results are added to each option's name ("Antwort C: Der Bundesrat, Falsch · Deine Antwort"), and nothing about the choice is lost.

- Do keep `letterShortcuts` off unless the screen has no text input; it is off by default.
- Don't disable options after reveal; read-only keeps them reviewable by keyboard and screen reader.

## AnswerOption

One answer inside AnswerGroup: a letter tile, the answer text in the learning language, and after reveal a result label in the app language.

**Boundary:** client. **Consumer provides:** `value`, `letter` and the answer text. Its state comes from the group and can't be set directly.

| Derived state | When | Shows |
| --- | --- | --- |
| default | not chosen | white, `ink-400` border, 4px bottom edge |
| selected | chosen, not revealed | `ink-900` border, ink letter tile |
| correct | revealed, this is the right answer | green, check tile; "Richtig · Deine Antwort" if chosen, else "Richtige Antwort" |
| incorrect | revealed, chosen and wrong | red, x tile, "Falsch · Deine Antwort" |
| dimmed | revealed, neither chosen nor right | quiet border, secondary text |

The chosen option also keeps a 2px ink ring after reveal, so "your answer" is visible without colour. Result words, icons and the ring together carry the meaning.

Text expansion: the result label sits beside the answer when it fits and drops below it on narrow screens. Long German answers hyphenate (they carry `lang="de"`) and never truncate.

## QuestionCard

A **reference composition**, not a product screen: it shows how the components combine for one question, with German content inside an app in another language.

**Boundary:** client. **Consumer provides:** `question`, `options`, `correctIndex`, optional `explanation` (+ `explanationLang`), `category`/`categoryLabel`, `index`/`total`, `contentLang` (default `"de"`), `labels`, `onAnswer(correct, index)`, `onNext()`.

Language model:

- Stem and options render with `lang={contentLang}`, German by default.
- Chrome ("Antwort prüfen", "Question 12 of 33", feedback titles) comes from the app language via KlarProvider or `labels`.
- `assist` = `{ content, lang, dir?, title? }`: optional learning-language help (a gloss, a simplified German version, a translation from your own source) with its own `lang` and `dir`. It shows only when you pass it. There is no per-question translation toggle; whether and how assistance appears is a product decision.
- `tools` is an empty slot. Read-aloud, bookmarks and similar are exploratory and not built in.

Flow, an exploratory learn-mode sketch: choose → "Antwort prüfen" (if nothing is chosen, an inline message appears, linked to the group, and focus returns to it) → reveal (the choice is kept; focus moves to "Weiter") → "Weiter".

## QuestionNavigator (1.2)

Numbered 48 px tiles for moving between the questions of a set, for example the 33 exam questions: answered tiles are ink with a yellow check, open tiles are outlined, and the current one has a yellow ring.

**Boundary:** client. **Consumer provides:** `answered` (one boolean per question), `current`, `onSelect(index)`, optional `labels` and children (for example the submit button below the legend).

Each tile is a button named "Frage 5, beantwortet" or "Frage 5, offen"; the current one has `aria-current="step"`. Use it inside a sheet on phones and in a side panel from 1024 px.

## Countdown (1.2)

A pill with a clock and the remaining time as mm:ss, with `role="timer"`. When the time crosses `warnAt` (default 5 minutes) it switches to the warning style and announces it once, politely. With `remainingMs={null}` it reads "Ohne Zeitlimit".

**Boundary:** client. **Consumer provides:** `remainingMs` (the consumer owns the clock and ends the exam at 0), optional `warnAt` and `labels`.

There are no per-second announcements; the timer's name gives the time when focused. The warning changes text as well as colour.

## Feedback

A coloured panel with an icon, a title and a body that says what just happened.

**Boundary:** server-safe. **Consumer provides:** `tone`, `title`, children and an optional `action`, in the app language. Quoted exam content inside keeps `lang="de"`. Optional `lang`/`dir` apply when the whole panel is in another language.

| Tone | Icon | Use |
| --- | --- | --- |
| `success` | check | correct, passed |
| `danger` | x | wrong (always give the right answer) |
| `info` | i | explanations, tips |
| `warning` | ! | time, unanswered questions |

Announced politely (`role="status"`). Set `live={false}` for panels present from the start.

## Dialog (1.2)

A modal dialog, or with `variant="sheet"` a bottom sheet, for confirmations, choices and overviews.

**Boundary:** client. **Consumer provides:** `open`, `title`, children, optional `actions` and `onClose`, all in the app language. Put `data-autofocus` on the safe action so it takes initial focus in destructive dialogs ("Weiter bearbeiten", "Abbrechen").

Behaviour: `role="dialog"` with `aria-modal`, labelled by its title; focus is trapped and returns to the opener; Escape, the backdrop and the close button call `onClose`. Without `onClose` the dialog can only be left through its actions. Actions sit right-aligned, primary first in reading order, full width below 480 px.

- Do state the consequence in the body ("Die Prüfung wird nicht bewertet und nicht gespeichert.").
- Use the sheet on phones for long content like the exam overview; it takes up to 88% of the height.

## TabBar (1.2)

Bottom navigation for phones and tablets: up to five destinations, each an icon and a label, the current one marked with an ink bar and `aria-current="page"`.

**Boundary:** shared. **Consumer provides:** `items` (`key`, `label`, `href`, `icon`, optional `onClick`), `current`, and `label` for the navigation landmark, in the app language.

- Do hide it from 1024 px and show SideNav with the same items.
- Do hide it in focus mode (practice, exam).
- Do keep labels to one or two words; they wrap rather than truncate.
- Cells are 64 px tall and share the width equally.

## SideNav (1.2)

Desktop navigation from 1024 px: the same destinations as TabBar, as 48 px rows, with header (logo) and footer (language button) slots.

**Boundary:** shared. **Consumer provides:** `items`, `current`, `label`, optional `header` and `footer`. Place it in a sticky 256 px column.

## Badge

A short, non-interactive status or category label.

**Boundary:** server-safe. **Consumer provides:** `tone` and a short label in the app language; optional `icon` and `lang`.

Category tones (`politik`, `geschichte`, `gesellschaft`, `land`) add a fixed icon, so they stay recognisable without reading or colour. Long translated names wrap inside the pill instead of overflowing.

## ProgressBar

Progress through a session or the catalogue.

**Boundary:** server-safe. **Consumer provides:** `value`, `max`, `label`, optional `valueDisplay`, a spoken `valueText` and `labels`/`locale` for the default label and percent formatting (`Intl.NumberFormat`: "42 %" in German, "42%" in English).

`segments` (one entry per question: `todo`, `answered`, `current`, `correct`, `incorrect`) is an **exploratory exam-mode pattern**. Wrong segments are hatched, so they differ from correct ones without colour, and `valueText` must state the counts.

## ProgressRing

A circular percentage for mastery. At 100% it turns `success-600` and shows a check.

**Boundary:** server-safe. **Consumer provides:** `value` (0–100), optional `label`, `size` and `locale` (percent format). The accessible name is "label: 42 %", formatted for the locale.

## StatusBreakdown (1.2)

Shows how many questions are last answered correctly, last answered wrong and not yet answered: a segmented bar plus an icon, a word and a number for each, so it never relies on colour.

**Boundary:** server-safe. **Consumer provides:** `correct`, `wrong`, `open`, optional `variant` (`compact` with short words in one wrapping row, `full` with long words and large numbers), `locale` and `labels`.

The bar is decorative (`aria-hidden`); the legend carries the information. Wrong segments are hatched so they differ from correct ones in greyscale.

## StreakCounter

**Exploratory pattern, not an approved requirement.** A pill showing consecutive learning days.

**Boundary:** server-safe. **Consumer provides:** `days`, `active` and `labels` for the app language. Units are plural-aware: 1 Tag / 7 Tage, 1 day / 7 days, 3 дня / 5 дней, 2 дні / 5 днів.

If adopted: frame streaks as encouragement, never guilt.

## Achievement

**Exploratory pattern, not an approved requirement.** A medal row for milestones, unlocked or locked with progress.

**Boundary:** server-safe. **Consumer provides:** `title`, `description`, `icon`, `unlocked`, `progress` as `[done, total]`, and `labels` for the hidden locked/unlocked state and progress label.
