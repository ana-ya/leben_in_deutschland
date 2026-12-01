Klar is the design foundation for **Leben in Deutschland**, a web app that helps immigrants prepare for the German *Leben in Deutschland* and *Einbürgerungstest*. It is editorial and confident: ink navy on warm paper, with one signal yellow kept for rewards. It is playful in its motion and milestones, never childish in its look. Every rule here serves an adult learner who may still be reading German slowly, on a phone, in a noisy place.

Light mode only for the MVP. Mobile-first from 320px, localization-ready: the app language (UI) is set separately from the learning language (German exam content). See *Localization*.

**Scope.** Klar is a foundation: tokens, components and rules. Product screens come later. Translation, read-aloud, bookmarks, exam modes and gamification (streaks, medals, XP) appear here only as **exploratory patterns** to evaluate, not as approved requirements. They are labelled where they occur.

## Principles

1. **Clarity before charm.** One question, one decision, one primary button per screen. Gamification sits around the learning, never on top of it.
2. **Encourage, don't judge.** Wrong answers get the right answer and a reason, in a calm tone. Streaks and medals reward real learning, not app opens.
3. **Readable by design, in any app language.** The body face is Atkinson Hyperlegible Next, drawn so similar letters stay distinct, with Golos Text for Cyrillic. Text never goes below 14px, labels may wrap but never truncate, and exam content always keeps `lang="de"`.
4. **Never colour alone.** Correct and wrong, selected and unselected, every category: each carries an icon or a word too.
5. **Premium through restraint.** Flat paper, one shadow family, generous space. No gradients, no mascots, no confetti storms.

## Content and voice

- German UI copy is at roughly A2–B1 level: short sentences, common words, verbs first. Use **du**. Other app languages follow the same plain style (Russian and Ukrainian use the polite *вы*/*ви*); see *Localization*.
- Never translate exam content in place. Help in the learner's language goes beside the German, in its own panel and language.
- Sentence case everywhere: "Antwort prüfen", not "Antwort Prüfen". No exclamation marks in system copy, except one in success feedback ("Richtig – stark!").
- Name the action on buttons: "Weiter", "Test starten", "Später wiederholen". Never "OK" or "Hier klicken".
- Feedback states what happened, then what's next: "Nicht ganz. Richtig ist B: Der Bundestag."
- Official terms stay exact: *Bundestag*, *Bundesrat*, *Grundgesetz*. The translation feature explains them; the UI never paraphrases them.
- Numbers are digits: "Frage 12 von 33", "17 richtige Antworten".
- No emoji in UI copy.

## Colour

The palette is semantic. Always reach for the role token (`text-primary`, `surface-card`) before the raw scale (`ink-900`).

- **Grounds:** `surface-page` (warm paper) is the app background. `surface-card` (white) holds content. `surface-sunken` is for insets and letter tiles. `surface-inverse` (ink) is for at most one hero block per screen, such as the exam header or a streak card.
- **Text:** `text-primary` for everything that must be read; `text-secondary` for support; `text-muted` for placeholders and counters. All three pass 4.5:1 on every ground listed above. Use `text-on-inverse` on ink and on the success/danger/info fills, and `text-on-accent` (ink) on yellow.
- **Signal yellow** (`signal-400`) means *reward and momentum*: the accent button, the current item, and any rewards the product adopts (streaks, medals). It is a fill, always with ink on it. It is never text, and never a lone border on white (1.6:1).
- **Feedback:** `success-*` = correct or learned, `danger-*` = wrong or destructive, `info-*` = explanation or translation, `signal-100`/`signal-800` = warning. Use the `-100` ground with `-800` text and a `-600` border or icon tile.
- **Categories:** the three official topic areas and the Bundesland questions each have a `cat-*-100` ground and `cat-*-800` text (≥7:1), paired with a fixed icon. Politik is landmark, Geschichte is book, Gesellschaft is people, and Land is map pin.
- **Lines:** `ink-400` outlines every interactive control (3.9:1). `line-200` is for decorative dividers only.

## Typography

Two brand families plus a Cyrillic companion, all on Google Fonts:

- **Bricolage Grotesque** (`display`) for headings, numerals and card titles: `display`, `heading-1`, `heading-2`, `heading-3`, `stat`. It gives Klar its editorial voice.
- **Atkinson Hyperlegible Next** (`body`) for everything people read closely: `question`, `body-lg`, `body`, `label`, `caption`, `overline`.
- **Golos Text** follows both in their stacks, and the browser uses it only for glyphs the brand faces lack. Neither brand face has Cyrillic, so Russian and Ukrainian render in Golos.

Rules:

- Set question stems in `question` (20/30, 600). Never set them in the display face, because long German compounds need the legible body face.
- Set answer options and explanations in `body-lg` (18/28). Use `body` (16/24) for general UI. 16px is the floor for running text.
- Use `caption` (14/20) for metadata only, and `overline` (13px, uppercase) for one- or two-word eyebrows only.
- Use tabular numerals (`font-variant-numeric: tabular-nums`) for counters and scores.
- From `md` (768px) up, step `display` to 48px and `heading-1` to 36px; everything else keeps its size.
- Running text hyphenates by its `lang`, so German compounds and Russian or Ukrainian inflections break cleanly. Buttons and chips break between words only.

## Space, shape and elevation

- Spacing is a 4px scale. Use `space-4` for mobile gutters and card padding, `space-3` between answer options, and `space-8` between sections. From `md` up, use `space-6` for gutters and `space-5`/`space-6` for card padding.
- Radii: `radius-md` (12px) for controls, `radius-lg` (16px) for cards, `radius-xl` (24px) for heroes, and `radius-pill` for chips, badges and bars.
- Elevation is quiet: `shadow-card` at rest and `shadow-raised` on hover or for sticky bars. The one tactile flourish is `shadow-lift`, a solid 3px bottom edge under primary and accent buttons, with a 4px border bottom on answer options. Both sink when pressed. This is the system's "game feel".
- Layout: the learning flow is a single column capped at `content-max` (640px). Overview screens use a grid up to `page-max` (1120px). Keep the primary CTA in a sticky bottom bar on mobile, sized `control-lg`.

## Motion

- Keep durations short: 120–150ms for state changes, 300–400ms for progress fills, using `cubic-bezier(.2,.8,.2,1)`.
- Feedback motion is small: a press sinks 3px, a progress bar fills, and a ring sweeps. Celebrations (a passed simulation, a new medal) may add one brief scale-in of the medal, never full-screen confetti.
- Under `prefers-reduced-motion`, all transitions become instant.

## Iconography

- Use the built-in `Icon` set: 24px grid, 2px stroke, round caps, outline only. Its geometry is compatible with **Lucide** (`lucide-react`), the recommended source for any icon the set lacks.
- Every icon in a button sits next to a text label, except the question tools in `IconButton` (read aloud, translate, bookmark, close), which always have an `aria-label`.
- No emoji, no filled or duotone icons, no illustrated mascots.

## Logo

The product's identity is the **Antwort** mark: three answer bars on an ink tile, the last one picked in signal yellow with a tick, beside the wordmark *Leben in Deutschland* in Bricolage Grotesque 700. See *Brand identity* for variants, construction, clear space, minimum sizes and don'ts. The files are in the Logos, App icons and Favicon asset groups.

- Use `lid-logo-horizontal-colour.svg` on light grounds and `…-reversed.svg` on ink.
- Below 24px, use the favicon drawing.
- Never combine the mark with state symbols or the federal colours.

## Components

The components are in `components/bundle.js` as `window.Klar`, which needs React 18+. Their API is `components/index.d.ts`, and each one's README gives guidelines and its Next.js boundary (server-safe, shared or client). The Next.js port pattern is in *Next.js and Tailwind*.

- **Foundations:** KlarProvider (with the localization lab preview), Icon
- **Actions:** Button, IconButton
- **Quiz:** AnswerGroup, AnswerOption, QuestionCard (a reference composition)
- **Feedback and status:** Feedback, Badge
- **Forms:** TextField, Chip (48 px, interactive)
- **Layout:** Card
- **Progress:** ProgressBar, ProgressRing
- **Navigation (1.2):** TabBar, SideNav
- **Overlays (1.2):** Dialog (with a sheet variant)
- **Choices and status (1.2):** RadioList, StatusBreakdown, QuestionNavigator, Countdown
- **Brand:** a reference card showing the logo in use
- **Exploratory:** StreakCounter, Achievement, the segmented exam tracker in ProgressBar, and the tools and assist slots in QuestionCard

## Learning patterns observed (exploratory)

Two popular apps were studied as functional references, not visual ones. Both group questions by topic and by Bundesland, offer a 33-question exam simulation, a "wrong answers" mode, bookmarks, one-tap translation and read-aloud. Reviewers asked for answer explanations, zoomable images and longer progress history.

These observations are inputs for the product phase, not requirements. Klar keeps room for them without committing to them:

- Categories appear as Badges and Chips.
- Explanations appear in Feedback.
- QuestionCard has an `assist` slot for learning-language help and a `tools` slot for any per-question actions.
- Progress components can carry mastery or exam tracking.
- StreakCounter and Achievement sketch how motivation could look if it is adopted.
