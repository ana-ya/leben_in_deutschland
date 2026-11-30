# Leben in Deutschland — MVP product design specification

> **Standalone copy for the engineering handoff.** This file contains the complete MVP product design specification as approved on 30 November 2026, including the owner decisions F-1 to F-8. It needs nothing outside this package: the prototype is `../prototype/index.html`, the diagrams are in `diagrams/`, the components are in `../reference/`, and the reconciliation brief is `../docs/07-phase2-reconciliation.md`. The Markdown and the SVG diagrams are the reference for Phase 2.

30 November 2026 · Ana

## Overview

The MVP has 14 screens, 5 dialogs and sheets, and 3 system messages, which together cover every MVP requirement and nothing marked Future. It is designed mobile-first from 320 px, built only from the Klar 1.2 tokens and components, and prototyped in German, English and Russian with synthetic questions.

- **Sources:** `requirements.md` and `product-brief.md` (both APPROVED, G1, 2026-11-30), Klar design system 1.2 (tokens, components, `localization.md`, `accessibility.md`, `brand.md`).
- **Scope rule:** every screen, state and control below cites the requirement it serves. Where the requirements and Klar disagree, or a requirement leaves a gap, the conflict is listed under *Flagged inconsistencies* with what the prototype does; nothing is silently changed.
- **Out of this spec:** content ingestion and the commit guard (FR-83 to FR-89) are developer tooling with no UI except the setup screen S0; the README (FR-80) is not a screen.
- **Prototype:** [Leben in Deutschland — MVP prototype](../prototype/index.html). How to use it and what was verified is under *Prototype guide and verification*.

## Confirmed behaviours and decisions

Both behaviours you asked me to confirm match the approved requirements as written, and the prototype implements them exactly.

| Behaviour | Confirmed design | Requirements |
|---|---|---|
| Mistakes practice | The set is fixed when it starts. A question answered correctly leaves the mistakes list at once, so it is absent from the next mistakes session, but it stays in the current session until the set ends. The Start card count updates when the learner returns. | FR-32, FR-33, FR-34, FR-35 |
| Exam timeout | At 0:00 the exam submits itself without a dialog. Every answer already given is kept and scored; unanswered questions count as incorrect. The result is labelled "time ran out". | FR-45, FR-48, FR-49 |

Owner decisions from the proposal round (30 Nov 2026):

| Decision | Design |
|---|---|
| Main navigation | Bottom tab bar on phones and tablets (Start, Topics, Progress, Settings); side navigation from 1024 px. Hidden in practice and exam (focus mode). |
| Exam navigation | Zurück and Weiter on every question, plus an "Übersicht" sheet with 33 numbered tiles (answered or open). From 1024 px the tiles sit in a panel beside the question. |
| Language switcher | A compact button in the header of Start, Topics, Progress and Settings, plus Settings and the first-run screen. |
| Time warning | At 5:00 left the countdown changes to the warning style and one polite screen-reader announcement is made. |
| First run | One screen: language, Bundesland, "not official" note. |
| Start over | "Von vorn beginnen" needs no confirmation; earlier answers stay until replaced (FR-27). |
| Exam result | All 33 questions, with the learner's answer (or "not answered") and the correct one; no filter, no topic breakdown (FR-51 is Future). |
| Check action | Disabled with `aria-disabled` until an option is chosen; no inline empty-check error (FR-18, owner decision A-27). |

## Flagged inconsistencies — owner decisions

All eight points were decided on 30 Nov 2026, and the design and prototype now follow those decisions. Where a decision changes or clarifies requirement text, the last column names the requirement. The proposed wording is in the handoff brief [`docs/07-phase2-reconciliation.md`](../docs/07-phase2-reconciliation.md), for Claude Code to apply to `requirements.md` before Phase 2. Under BC-6, IDs are not renumbered and the new requirement is appended.

| # | Issue | Owner decision | Design now | Requirements to reconcile |
|---|---|---|---|---|
| F-1 | A restarted "all questions" run cannot be resumed after leaving: FR-26 resumes at the first unanswered question and FR-59 stores no restart position. | Keep the current behaviour. | Restart works within the visit. On re-entry the card offers "Weiter bei Frage N" (first unanswered) and "Von vorn beginnen". | FR-27 clarifying note; FR-26 and FR-59 unchanged |
| F-2 | A fully answered topic had no way to be practised again. | Allow learners to practise a completed topic again from the beginning, keeping previous progress until new answers replace it. | On Topics (S3), a completed topic shows "Alle Fragen beantwortet" and a secondary "Von vorn üben" button. The topic-complete state (S5) offers the same button and a note that earlier results stay saved. A restart opens the topic's first question, and each new answer replaces only that question's status. | New FR-90 (topic restart); FR-29 and FR-31 unchanged |
| F-3 | FR-14 says "at any time", but the switcher was approved for main screens only. | Restrict language switching to main screens. | No switcher during practice or a running exam (unchanged). | FR-14 amended |
| F-4 | FR-28 localizes topic names; NFR-27 says official terms are never translated. | Localize topic labels. Official German exam content and institutional names stay German. | Topic names follow the app language. Question text, answer options, BAMF, Bundestag, Bundesland names, "Leben in Deutschland" and "Einbürgerungstest" stay German, marked `lang="de"`. | FR-28 and NFR-27 clarifying note |
| F-5 | Klar Chip was 44 px; NFR-25 requires 48 px targets. | Interactive chips get a touch target of at least 48 px. Non-interactive chips may stay smaller. | Klar 1.2 Chip has a 48 px minimum; Badge, which is not interactive, is unchanged. The prototype still uses no chip. | NFR-25 amended |
| F-6 | Browser Back during an exam. | Approved. | Back opens "Leave the exam?". Reload and tab close discard the exam without a prompt. | FR-47 clarifying note |
| F-7 | Klar 1.1 lacked the shell, dialog, sheet, radio, status, navigator and countdown patterns and some icons. QuestionCard differs from FR-18 and FR-19. | Add the required reusable patterns to Klar without redesigning the existing foundation. | Klar 1.2 ships TabBar, SideNav, Dialog (with sheet variant), RadioList, StatusBreakdown, QuestionNavigator, Countdown and 8 icons; tokens are unchanged. The prototype now uses them. Practice still composes AnswerGroup, Button and Feedback; QuestionCard stays a learn-mode reference. | TC-4 / ADR-0003 note |
| F-8 | Whether unanswered exam questions also change progress. | They count as incorrect for exam scoring but do not change existing learning progress. | Unchanged: the score counts them wrong, and status changes only for answers given. | FR-53 amended; FR-45 unchanged |

Also decided in the design, within the requirements: if a dialog is open when the countdown reaches 0:00, the dialog closes and the exam submits (FR-45 wins); the exam always opens at question 1; the storage warning (FR-62) shows on every screen, in focus mode as a compact banner.

## Information architecture and navigation

The app has four destinations (Start, Topics, Progress, Settings) and two focus-mode screens (practice and exam) that hide the navigation so the question fills the screen.

![navigation structure · 4 tabs, 2 focus-mode screens](diagrams/navigation-structure.svg)

*Figure: navigation structure · 4 tabs, 2 focus-mode screens*

Leaving practice keeps every checked answer; leaving the exam, by its close button or the browser's Back, opens the "Leave the exam?" dialog.

| Shell | Width | Navigation | Header |
|---|---|---|---|
| Main | 320–1023 px | Bottom tab bar, 4 items, 64 px tall, icon + label, `aria-current="page"` | Symbol, product name, language button |
| Main | 1024 px and up | Side navigation, 256 px, horizontal logo, language button at its foot | none |
| Focus (practice) | all | none | Close, set name, progress bar; sticky bottom bar with the one action |
| Focus (exam) | all | none; from 1024 px the overview sits in a side panel | Close, countdown, overview button (below 1024 px), progress bar; bottom bar Zurück / Weiter |

Routes are plain hash names, never containing the language (FR-14): `#start`, `#topics`, `#progress`, `#prefs`, `#prefs-land`, `#about`, `#exam`, `#practice`, `#exam-run`, `#exam-result`, `#practice-done`, `#mistakes-empty`, `#welcome`. A reload on `#practice` or `#exam-run` lands on Start (FR-21, FR-81).

## Screens

Each screen below names its content, the Klar components it reuses (K) or the patterns added to Klar 1.2 for the MVP (N, see *UI patterns added in Klar 1.2*), its states and the requirements it satisfies.

| # | Screen | Content and components | States (empty, error, completion) | Requirements |
|---|---|---|---|---|
| S0 | Setup needed | Logo, warning icon, title, three numbered setup steps with `npm run content:ingest`, Reload button (K Button). No navigation. | Error state of the whole app | FR-86 |
| S1 | Welcome | Horizontal logo, title, lead, app language (N RadioList, inline), Bundesland (N RadioList, 16 options, 2 columns from 560 px), Los geht’s (K Button lg, `aria-disabled` until a Bundesland is chosen), non-affiliation note with About link. | Nothing chosen · chosen · storage warning · data reset notice | FR-10, FR-14, FR-66, FR-62, NFR-36 |
| S2 | Start | Title; cards (K Card): All questions with progress bar and "Weiter bei Frage N" + "Von vorn beginnen"; Repeat mistakes with count; Topics with four category badges (K Badge); Exam (inverse card, accent button); Progress summary (N StatusBreakdown); non-affiliation note. | New learner ("Mit Frage 1 beginnen", no restart) · in progress · all 310 answered (completion note, restart primary) · no mistakes (empty text + link to Topics) | FR-24 to FR-27, FR-35, FR-36, FR-54, FR-66 |
| S3 | Topics | Title, lead; four cards with count badge, name in the app language, compact StatusBreakdown and "Üben" button (topic name in its accessible name). A fully answered topic shows "Alle Fragen beantwortet" and a secondary "Von vorn üben" button instead (F-2). Grouping note. | Topic with open questions · fully answered topic ("Von vorn üben" restarts at the topic's first question, F-2) | FR-28 to FR-31, FR-55, FR-7, FR-90 |
| S4 | Practice question | Focus header (close, set name, K ProgressBar); topic badge, catalogue number, "Frage 12 von 310" (page heading), question text `lang="de"`, image with visible description, K AnswerGroup + AnswerOption, K Feedback after the check; sticky bottom bar with one K Button lg. | No selection (check `aria-disabled`) · selected · correct · wrong (chosen answer keeps its ring, correct answer marked) · image question · last question ("Abschließen") | FR-16 to FR-23, FR-4, FR-9, FR-53 |
| S5 | Set complete | Success icon, title per mode, session summary (answered, correct), mistakes remaining; Zur Startseite, Fehler wiederholen when any remain. When a topic is fully answered: "Von vorn üben" and a note that earlier results stay saved until replaced (F-2). | All / topic / mistakes completion · "all answered" on entry · topic complete on entry (F-2) · "all mistakes corrected" | FR-22, FR-34, FR-90 |
| S6 | No mistakes | Success icon, "Keine Fehler", text, buttons to All questions and Topics. | Empty state | FR-36 |
| S7 | Exam intro | Title, lead, three rules, time choice (N RadioList: with 60-minute limit, default / without limit), note that a running exam is not saved, Start button. | Timed (default) · untimed | FR-37, FR-44, FR-81 |
| S8 | Exam question | Focus header with close, N Countdown, overview button with count, ProgressBar of answered questions; catalogue number, "Frage 5 von 33", question, image, K AnswerGroup without reveal; bottom bar Zurück / Weiter ("Prüfung abgeben" on question 33). Desktop: N QuestionNavigator in a side panel. | Unanswered · answered · first (Zurück disabled) · last · timed · untimed ("Ohne Zeitlimit") · 5-minute warning | FR-38 to FR-41, FR-9 |
| S8a | Overview sheet | N Dialog (sheet variant) with N QuestionNavigator: count, 33 tiles (answered = ink fill + check, open = outline, current = yellow ring), legend, "Prüfung abgeben". | — | FR-40, FR-41 |
| S8b | Submit dialog | N Dialog: open count and "they count as wrong", or "all 33 answered"; Abgeben, Weiter bearbeiten (focused). | 0 open · n open (pluralised) | FR-42 |
| S8c | Leave dialog | N Dialog: "not scored, not saved, progress unchanged"; Prüfung verlassen (danger), Weiter bearbeiten (focused). | Opened by close, browser Back (F-6) | FR-47, FR-81 |
| S9 | Exam result | Title; time-out notice when it applies; score card ("24 von 33 richtig", timed or untimed badge), two pass rows (icon + Bestanden / Nicht bestanden + rule), progress note, Neue Prüfung, Zur Startseite; list of all 33 with status word, question, your answer or "Nicht beantwortet", correct answer when different. | Passed both · only Leben in Deutschland (15–16) · neither · timed out · untimed | FR-44, FR-45, FR-48, FR-49 |
| S10 | Progress | Title, lead (310 questions), overall StatusBreakdown with large numbers, mistakes count + Fehler wiederholen; four topic cards with compact breakdowns. | Nothing answered (empty card with "Mit Frage 1 beginnen") · partial · no mistakes (button hidden) | FR-35, FR-54, FR-55 |
| S11 | Settings | App language (RadioList, applies at once), current Bundesland + "Bundesland ändern", data note, "Alle Daten löschen" (danger), About link, prototype-only controls (not part of the product). | Success notice after a Bundesland change · storage warning | FR-12, FR-14, FR-60, FR-61 |
| S11a | Change Bundesland | Info note on what happens to progress (FR-56), RadioList of 16, Speichern, Abbrechen. | — | FR-12, FR-56 |
| S11b | Delete dialog | N Dialog: what is deleted, cannot be undone; Alles löschen (danger), Abbrechen (focused). After deleting: S1. | — | FR-61 |
| S11c | Language dialog | N Dialog with RadioList of Deutsch / English / Русский (each with its own `lang`), note that exam questions stay German. | — | FR-14, FR-9 |
| S12 | About | Not-official notice, catalogue version (Stand 07.05.2025), BAMF as source, answers from lid-einbuergerung.de and not checked by the project, topics as the project’s AI-assisted grouping, links to the catalogue PDF and the Online-Testcenter. Reachable before setup too. | — | FR-6, FR-7, FR-66, NFR-41 |
| — | System messages | Storage unavailable: warning banner on every screen (compact in focus mode). Data reset: info banner with "Verstanden". Time ran out: warning banner on S9. | — | FR-62, NFR-36, FR-45 |

## User flows

Eight flows cover the MVP; each was clicked through in the prototype and checked by an automated behaviour test.

1. **First run:** open the app → S0 if the dataset is missing → S1: optionally switch the language, choose a Bundesland, "Los geht’s" → S2.
2. **All questions:** S2 → "Weiter bei Frage N" (first unanswered, FR-26) or "Von vorn beginnen" (FR-27) → S4: choose → Antwort prüfen → feedback, focus on Weiter → next … → S5. Closing S4 returns to where it started; every checked answer is already saved (FR-21).
3. **Topic:** S3 → "Üben" → S4 from the topic’s first unanswered question → S5. A fully answered topic offers "Von vorn üben" instead, which starts again at its first question and keeps earlier results until they are replaced (F-2).
4. **Mistakes:** S2 or S10 → Fehler wiederholen → S4 over the list as it was at the start. A correct answer removes the question from the list at once but not from the running set → S5 shows how many remain. With no mistakes: S6.
5. **Exam:** drawn below.
6. **Progress:** tab → S10 → optionally Fehler wiederholen.
7. **Settings:** language (immediate) · Bundesland → S11a → Speichern → S11 with a success notice · Alle Daten löschen → S11b → S1.
8. **About:** S11 or the non-affiliation note on S1 and S2 → S12.

![exam flow · 2 endings, scored or discarded](diagrams/exam-flow.svg)

*Figure: exam flow · 2 endings, scored or discarded*

Scored answers update progress and the mistakes list (FR-53); unanswered questions count as wrong in the score but leave their status unchanged (F-8).

## Responsive layouts

All 24 screen states pass at six viewports in all three languages (432 automated runs): no horizontal scrolling, no element past the viewport, no clipped text, every target at least 48 px (NFR-16, NFR-20, NFR-25, NFR-30).

| Range | Main screens | Practice and exam |
|---|---|---|
| 320–767 px (phone) | One column; sticky top bar (symbol, name, language); bottom tab bar; cards stacked; Bundesland list in one column below 560 px, two above | Full-width question column; sticky header; fixed bottom bar with the action (practice) or Zurück / Weiter (exam); overview as a bottom sheet |
| 768–1023 px (tablet) | Two-column card grid, wide cards span both; tab bar stays | Question column capped at 640 px, centred |
| 1024–1440 px (desktop) | 256 px side navigation; three-column card grid up to 1120 px | Exam overview as a 300 px side panel beside the question (own scroll area); overview button hidden |
| Landscape phone (740 × 360) | As phone; header and tab bar are short enough to leave the content readable | Sticky header and bottom bar remain; the content scrolls between them |

Verified viewports: 320 × 640, 375 × 760, 768 × 1024, 1024 × 768, 1440 × 900 and 740 × 360, each in German, English and Russian, with the real fonts loaded (Golos Text for Cyrillic). Long-label cases that wrap correctly: "Mecklenburg-Vorpommern", "С ограничением времени (60 минут)", "29 вопросов с последним неверным ответом", and the product name, which wraps to two lines in the 320 px Russian header.

Two issues were found and fixed during verification: the desktop logo link was 32 px tall (now 48 px), and the desktop exam panel ran under the bottom bar at 1440 × 900 (now scrolls on its own).

## Interaction and accessibility

Every screen passes an axe-core WCAG 2.2 A/AA scan in German, English and Russian with zero violations (NFR-18); the rules below are what the build must keep.

| Topic | Rule | Requirements |
|---|---|---|
| Focus after navigation | Moves to the page heading (`h1`, `tabindex=-1`), except on first load. In practice the heading is the position ("Frage 12 von 310"), so each new question is announced. | NFR-19 |
| Focus after a check | Moves to "Weiter"; the feedback panel scrolls into view and is a polite live region. | NFR-19, FR-19 |
| Check action | `aria-disabled` until an option is chosen, focusable, described by a hidden hint ("Wähle zuerst eine Antwort."); clicks do nothing. No inline error. | FR-18, A-27 |
| Answers | Klar AnswerGroup radio group: one tab stop, arrows move and select, Home/End; read-only after the check with the choice still `aria-checked`. Letter shortcuts off. | FR-17, FR-19, FR-20 |
| Not colour alone | Results: icon + word on every option, feedback and review row; the chosen answer keeps an ink ring. Progress: icon + word + number for correct, wrong, open; wrong segments hatched. Exam tiles: answered = filled + check; current = ring. | FR-19, NFR-21 |
| Dialogs and sheet | `role=dialog`, `aria-modal`, labelled by the title, focus trapped, Escape and backdrop close, focus returns to the opener. The safe action (Weiter bearbeiten, Abbrechen) takes initial focus in destructive dialogs. | FR-42, FR-47, FR-61 |
| Countdown | `role=timer` with a spoken label ("Restzeit 04:59"); no per-second announcements. At 5:00 one polite announcement and the warning style (yellow ground, ink border, not colour alone because the text also changes). Untimed: "Ohne Zeitlimit". | FR-38, FR-44, NFR-23 |
| Sticky bars | `scroll-padding` keeps focused elements clear of the top and bottom bars. | NFR-19 |
| Language | `<html lang>` follows the app language; question, options, image description and quoted answers carry `lang="de"`; each language name in a switcher carries its own `lang`. | FR-9, NFR-22 |
| Language button | Visible "DE" starts its accessible name ("DE – Sprache: Deutsch"), meeting WCAG 2.5.3; found and fixed by the axe scan. | NFR-18 |
| Images | The visible description under the image is the text alternative; the image itself is `alt=""` so it is not read twice. | FR-4 |
| Targets | All buttons, radios, tabs and tiles at least 48 px; answer options at least 56 px. | NFR-25 |
| Motion | Klar transitions only, all instant under `prefers-reduced-motion`. Nothing flashes. | NFR-24 |
| Skip link | "Zum Inhalt springen" moves focus to the page heading. | NFR-19 |

## Localization and copy

Every UI string exists in German, English and Russian (about 200 keys in the prototype), while exam content stays German in all three (FR-9, NFR-28). The English and Russian copy is machine-drafted and needs the review noted in FR-80.

| Key | Deutsch | English | Русский |
|---|---|---|---|
| Tabs | Start · Themen · Fortschritt · Einstellungen | Start · Topics · Progress · Settings | Главная · Темы · Прогресс · Настройки |
| Continue | Weiter bei Frage 129 | Continue at question 129 | Продолжить с вопроса 129 |
| Restart | Von vorn beginnen | Start over | Начать сначала |
| Check | Antwort prüfen | Check answer | Проверить ответ |
| Wrong feedback | Nicht ganz · Richtig ist C: … | Not quite · The correct answer is C: … | Не совсем · Правильный ответ — C: … |
| Position | Frage 12 von 310 | Question 12 of 310 | Вопрос 12 из 310 |
| Mistakes count | 29 Fragen zuletzt falsch beantwortet | 29 questions last answered wrong | 29 вопросов с последним неверным ответом |
| Submit dialog | 1 Frage ist noch nicht beantwortet. | 1 question is not answered yet. | Без ответа: 1 вопрос. |
| Time warning | Noch 5 Minuten. | 5 minutes left. | Осталось 5 минут. |
| Timeout | Die Zeit ist abgelaufen. Deine Antworten wurden automatisch abgegeben; offene Fragen zählen als falsch. | Time ran out. Your answers were handed in automatically; open questions count as wrong. | Время вышло. Ваши ответы сданы автоматически; вопросы без ответа засчитаны как неверные. |
| Result | 24 von 33 richtig · Bestanden / Nicht bestanden | 24 of 33 correct · Passed / Not passed | 24 из 33 верно · Сдан / Не сдан |
| Not official | Diese App ist kein Angebot des BAMF und nicht mit dem BAMF verbunden. | This app is not a BAMF service and is not affiliated with BAMF. | Это приложение не является сервисом BAMF и не связано с BAMF. |

Topic names follow FR-28 (F-4): Leben in der Demokratie / Life in a democracy / Жизнь в демократии; Geschichte und Verantwortung / History and responsibility / История и ответственность; Mensch und Gesellschaft / People and society / Человек и общество; Bundesland / Federal state / Федеральная земля.

Conventions:

- German uses *du*, Russian the polite *вы*; sentence case, verb-first buttons, digits, no emoji (NFR-26).
- Plurals through `Intl.PluralRules`: 1 Frage / 2 Fragen; 1 вопрос / 2 вопроса / 5 вопросов (NFR-29).
- A no-break space keeps numbers with their noun ("Frage 12 von 33") and precedes the Russian dash.
- Never translated: *Leben in Deutschland*, *Einbürgerungstest*, *Bundestag* and other official terms, Bundesland names, catalogue names and links (NFR-27).
- Buttons and chips break between words only; running text hyphenates by its `lang` (Klar rule).
- The Klar component strings ("Richtig · Deine Antwort", "Ответ A:") come from Klar's message sets for each app language.

## UI patterns added in Klar 1.2

The MVP needed patterns that Klar 1.1 did not ship. Following decision F-7, they are now part of Klar 1.2, built only from the existing tokens and without changes to the foundation, and the prototype uses them directly. Klar components reused unchanged: Button, IconButton, Card, AnswerGroup, AnswerOption, Feedback, Badge, ProgressBar, Icon, KlarProvider.

| Pattern | Used on | Spec | Boundary (Klar terms) |
|---|---|---|---|
| TabBar | Main shell below 1024 px | Fixed bottom, 4 equal cells, 64 px tall, 24 px icon + 13 px label, active = ink text + 4 px ink bar, `aria-current="page"` | shared |
| SideNav | Main shell from 1024 px | 256 px, logo, 48 px items, active = ink fill with white text | shared |
| Dialog | Submit, leave, delete, language | `role=dialog` + `aria-modal`, `radius-xl`, `shadow-raised`, focus trap, Escape, backdrop close, actions right-aligned and full width below 480 px | client |
| Sheet | Exam overview below 1024 px | Dialog anchored to the bottom, top corners `radius-xl`, up to 88% height | client |
| RadioList | Language, Bundesland, exam time | Native radios styled as 48 px rows (2 px `ink-400` border, checked = ink border + dot), optional description line, inline or two-column | shared |
| StatusBreakdown | Start, Topics, Progress | Segmented bar (correct solid green, wrong hatched red, open track) + legend rows with icon, word and number; compact and large variants | server-safe |
| QuestionNavigator | Exam sheet and side panel | Grid of 33 square tiles, min 48 px; answered = ink fill + yellow check; open = outline; current = yellow ring; legend; submit button | client |
| Countdown | Exam header | Pill with clock icon and mm:ss in tabular figures; warning style at 5:00 (`signal-100` ground, `signal-800` text and border); `role=timer` | client |
| App icons | Tab bar, side nav, links | Home, topics (layers), progress (bars), settings (gear), chevron, grid, external link: Lucide geometry, 2 px stroke, as Klar's Icon guidance says | server-safe |

Klar 1.2 also raises the interactive Chip to a 48 px minimum (F-5); Badge, which is not interactive, keeps its size. Still open for Klar: a `size` option or wrapper for a compact Feedback used as a banner.

## Prototype guide and verification

The [MVP prototype](../prototype/index.html) (`prototype/index.html` in this package) is one self-contained page built on the Klar 1.2 bundle, with all 14 screens, 5 dialogs and sheets, three languages and a synthetic dataset. It passed 432 layout runs, 72 accessibility scans and 22 behaviour checks.

**Using it**

- Start at the welcome screen, choose a Bundesland, and use the app as a learner would. Progress is kept in this browser like the real app (FR-59).
- Settings › *Nur im Prototyp* (dashed box) holds switches that exist only to show states: load sample progress (about 130 answered, some wrong), clear progress, block storage, simulate damaged data, simulate missing content.
- In the exam overview, *Nur im Prototyp* sets the countdown to 5:02 (to see the warning) or 0:04 (to see the automatic submission).

**Synthetic content** (FR-88 shape, no BAMF or third-party text): 300 general questions in the three topics (138 / 74 / 88, an invented split), 10 questions for each of the 16 Bundesländer, 21 image questions with abstract emblem images and German descriptions, each question with 4 options and one correct answer. Texts are invented, plainly fictional ("die fiktive Gemeinde Lindenau"), and repeat across numbers.

**Verification** (Chromium via Playwright, 30 Nov 2026):

| Check | Scope | Result |
|---|---|---|
| Layout | 24 screen states × 6 viewports × de/en/ru = 432 runs: horizontal scroll, off-screen elements, clipped text, targets under 48 px | 432 pass |
| Accessibility | axe-core WCAG 2.2 A/AA on 24 screen states × 3 languages at 375 px | 0 violations |
| Behaviour | Mistakes session fixed and corrected question leaving the list; timeout auto-submits with 5 answers kept and 28 counted wrong; unanswered status unchanged; Back asks before leaving; reload discards the exam; check `aria-disabled`; Bundesland change keeps per-state progress; delete all; storage fallback; data reset; language switch; `lang="de"` on content; completed topic offers "Von vorn üben", restarts at its first question and replaces only re-answered results (F-2) | 22 of 22 pass |
| String parity | 198 strings per language | No missing keys |

Not verified here: WebKit (NFR-15, needs the Phase 2 test run), real screen readers (NFR-40, Future), and the prototype is not the product code: Phase 2 ports these screens into Next.js with the Klar React port.

**Phase 2 handoff:** the owner decisions and the proposed requirement amendments are in [`docs/07-phase2-reconciliation.md`](../docs/07-phase2-reconciliation.md) in this package. Claude Code reconciles `requirements.md` from it before Phase 2 starts.
