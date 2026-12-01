# Accessibility (WCAG 2.2 AA)

Klar targets WCAG 2.2 level AA, and meets several AAA criteria where it costs nothing. Many users read German as a second language, may use older Android phones, and may rely on zoom, translation or screen readers. Treat this page as the acceptance checklist for every screen.

## Contrast (1.4.3, 1.4.11)

Every text token was checked against every ground it is allowed on:

| Pair | Ratio |
| --- | --- |
| `text-primary` on `surface-page` / `surface-card` / `surface-sunken` | 13.4 / 14.2 / 12.4 |
| `text-secondary` on the same | 6.9 / 7.3 / 6.4 |
| `text-muted` on the same | 5.1 / 5.4 / 4.7 |
| `text-on-inverse` on `ink-900` / `ink-800` | 14.2 / 10.7 |
| `text-on-accent` (ink) on `signal-400` | 8.8 |
| `signal-800` on `signal-100` | 6.9 |
| `success-800` on `success-100` · `danger-800` on `danger-100` · `info-800` on `info-100` | 7.1 · 7.1 · 8.8 |
| White on `success-600` / `danger-600` / `info-600` | 5.0 / 5.1 / 6.6 |
| Category text on its tint (all four) | ≥ 7.2 |
| Control border `ink-400` on `surface-card` / `surface-page` | 3.9 / 3.7 |
| `focus-ring` on page / card / sunken | 5.5 / 5.8 / 5.1 |
| `focus-ring-inverse` (yellow) on `surface-inverse` | 8.8 |
| Progress fill `ink-900` on `progress-track` | 11.2 |

**Never:** yellow (`signal-400`) as text or as the only border on white (1.6:1); `line-200` as the only boundary of a control; `text-muted` for anything the user must read to proceed.

## Not by colour alone (1.4.1)

- AnswerOption: correct shows a check tile and a result word, and wrong shows an x tile and a result word. The learner's own pick keeps an ink ring and the words "Deine Antwort".
- Feedback: each tone has its own icon and a title in words.
- The segmented exam tracker hatches wrong segments and states the counts in `aria-valuetext`.
- Categories pair each tint with an icon and a name.
- Selected Chips swap their icon for a check and fill solid; toggled IconButtons get a border and ground.

`success-600` and `danger-600` have similar lightness, so they are never the only difference between two states.

## Focus (2.4.7, 2.4.11, 2.4.13)

- Every interactive element shows a solid 3px `focus-ring` outline with a 2px offset, which is ≥3:1 against all grounds. On ink areas (`k-on-inverse` / `.on-inverse`) it switches to `focus-ring-inverse`.
- Focus is never hidden by sticky bars: give the scroll container `scroll-padding-bottom` equal to the bar height (2.4.11 Focus Not Obscured).
- After an answer is checked, focus moves to "Weiter". After a route change, focus moves to the page `h1`.

## Targets and pointer (2.5.8, 2.5.7)

- `target-min` is 48px: every button, interactive chip, icon button, radio row, tab and navigator tile meets it (owner decision F-5: non-interactive chips such as Badge may be smaller), beyond the 24px AA minimum and the 44px AAA target. Answer options are at least 56px tall.
- Space adjacent targets at least `space-2` apart.
- Nothing requires dragging, and nothing depends on hover.

## Keyboard (2.1.1, 2.1.4, 2.4.3)

- AnswerGroup follows the WAI-ARIA radio group pattern. It is one tab stop (the selected option, or the first), arrows move and select, Home/End jump, and Space/Enter select. Horizontal arrows mirror in RTL.
- After reveal the group is `aria-readonly`: arrows still move focus so the learner can review every option, but the selection can't change.
- Letter shortcuts (A–D, 1–4) are off by default, and work only while focus is inside the group (2.1.4 Character Key Shortcuts).
- If "check" is pressed with nothing selected, an inline error appears, linked with `aria-describedby`, and focus returns to the group.
- Interactive Cards are a single `<a>` or `<button>` with no nested controls.
- Dialogs (later phase) trap focus and close on Escape.

## Screen readers (1.3.1, 4.1.2, 4.1.3)

- The question stem is a heading, and the AnswerGroup is labelled by it.
- `aria-checked` always reflects the learner's choice, **including after reveal**. Results are part of each option's name: "Antwort C: Der Bundesrat, Falsch · Deine Antwort" / "Antwort B: Der Bundestag, Richtige Antwort".
- Feedback is a polite live region. Use `role="alert"` only for blocking errors and the empty-check message.
- ProgressBar exposes `role="progressbar"` with a localized `aria-valuetext`. ProgressRing and StreakCounter expose one localized image label.
- IconButtons always carry an `aria-label` in the app language; toggles use `aria-pressed`.
- Disabled buttons use `aria-disabled`, so they stay focusable.

## Language and reading (3.1.1, 3.1.2, 3.3.x)

- `<html lang dir>` follows the app language. Exam content carries `lang="de"`, and assistance carries its own `lang` and `dir` (see *Localization*). Screen readers switch voices correctly, and hyphenation follows each language.
- Copy is in plain language, with no idioms in instructions.
- Form errors name the problem and the fix, are linked with `aria-describedby`, and never rely on colour.
- Never put a time limit on learning. If an exam simulation is adopted, its timer can be paused or switched off (2.2.1).

## Zoom, reflow and spacing (1.4.4, 1.4.10, 1.4.12)

- Font sizes ship in `rem` in the Tailwind theme, so the app honours the browser font size.
- Layouts reflow at 320 CSS px with no horizontal scroll, verified in German, English, Russian and Ukrainian (see *Localization › Validation*). Answers wrap, and nothing truncates.
- Long words hyphenate by language (10+ letters only), and labels break between words, so text reflows without clipping or truncation.
- Components survive WCAG text-spacing overrides (line-height 1.5, letter-spacing 0.12em), because no fixed heights clip text.

## Motion (2.3.3, 2.2.2)

- `prefers-reduced-motion` makes all transitions instant. Nothing flashes, and nothing animates for longer than 5 seconds.
- If read-aloud is adopted, it never auto-plays.

## Testing checklist per screen

1. Tab through everything: is the order logical and focus always visible?
2. Use VoiceOver (iOS Safari) and TalkBack (Chrome Android) in German and in one Cyrillic app language: does each control announce its name, role and state, with exam content read in German?
3. At 200% zoom and 320px width, is there no horizontal scroll and no clipped text?
4. Run axe or Lighthouse with zero violations. All current previews pass axe-core WCAG 2.2 A/AA.
5. View in greyscale: can you still tell correct, wrong and selected apart?
