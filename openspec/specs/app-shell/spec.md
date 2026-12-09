# app-shell Specification

## Purpose

The app shell is the single frame every screen renders in: the four main destinations (Start, Topics,
Progress, Settings) with a bottom TabBar below 1024 px and a SideNav from 1024 px, the focus mode that hides
navigation during practice and a running exam, and the app language (German by default, switchable to
English and Russian, FR-14) with its language button and dialog S11c. It is also the platform baseline for
the cross-cutting quality gates that apply to EVERY screen (zero cookies and no third-party requests,
security headers, dependency audit, performance baselines, browser matrix, layout, axe, keyboard, reflow,
localization); other capability specs cross-reference these gates instead of restating them. The app has a
light theme only (TC-4). Text assertions normalise whitespace or expect U+00A0 between numbers and nouns
("Frage 12 von 310"). Out of scope: choosing the first language from the browser preference (FR-15,
Future); the privacy policy page (FR-65, Future); live-site header checks (NFR-38, Future); the wider
browser matrix (NFR-39, Future); manual screen-reader checks (NFR-40, Future); stricter render budgets
(NFR-8, NFR-9, Future); offline use (NFR-14, Future); right-to-left layouts (NFR-31); the prototype's hash
routes and its "Nur im Prototyp" controls (design reference only, not product features).

## Requirements

### Requirement: Main destinations and focus mode

The app SHALL offer exactly four main destinations, Start (S2), Topics (S3), Progress (S10) and Settings
(S11), in one shared main shell, and SHALL hide all navigation on the focus-mode screens (practice S4,
running exam S8 with S8a to S8c), on setup S0, on first run S1 and on About S12 opened from S1 before setup.
Design-derived (Design: "Information architecture and navigation"); the touch, mouse and keyboard reach of
the navigation is NFR-17.

Covers: NFR-17

#### Scenario: German labels of the four destinations

- **GIVEN** a learner who has chosen a Bundesland and the app language is German
- **WHEN** the Start screen (S2) is shown
- **THEN** the main navigation landmark, labelled "Hauptnavigation", contains exactly four links in the order "Start", "Themen", "Fortschritt", "Einstellungen"
- **AND** each link has an icon and a visible text label

#### Scenario: Destination labels follow the app language

- **GIVEN** the app language is English, respectively Russian
- **WHEN** the Start screen (S2) is shown
- **THEN** the four links read "Start", "Topics", "Progress", "Settings" in English, respectively "Главная", "Темы", "Прогресс", "Настройки" in Russian
- **AND** the landmark is labelled "Main navigation", respectively in Russian from the catalog

#### Scenario: Active destination is marked

- **GIVEN** the learner is on the Progress screen (S10) in German
- **WHEN** the navigation is inspected
- **THEN** only the "Fortschritt" link has `aria-current="page"`
- **AND** the active link differs from the others by more than colour (TabBar: a 4 px ink bar; SideNav: ink fill with white text)

#### Scenario: Sub-screens mark their parent destination

- **GIVEN** the learner opens the exam intro (S7), an exam result (S9), a set-complete screen (S5) or the no-mistakes screen (S6)
- **WHEN** the navigation is inspected
- **THEN** the "Start" link has `aria-current="page"`
- **AND** on "Bundesland ändern" (S11a) and on About (S12, Bundesland chosen) the "Einstellungen" link has `aria-current="page"`

#### Scenario: Focus mode hides navigation in practice

- **GIVEN** a practice session is open on a question (S4) at 375 × 760 and at 1440 × 900
- **WHEN** the page is inspected
- **THEN** no TabBar, no SideNav, no element with role `navigation` labelled "Hauptnavigation" and no language button is present
- **AND** the header shows only the close button, the set name and the progress bar

#### Scenario: Focus mode hides navigation in a running exam

- **GIVEN** an exam is running (S8) at 375 × 760 and at 1440 × 900
- **WHEN** the page is inspected with no dialog open, then with the overview sheet (S8a), the submit dialog (S8b) and the leave dialog (S8c) open in turn
- **THEN** in each state no TabBar, no SideNav, no "Hauptnavigation" landmark and no language button is present

#### Scenario: No navigation before setup and on first run

- **GIVEN** the dataset is missing (S0), or no Bundesland has been chosen yet (S1), or About (S12) is opened from S1
- **WHEN** the screen is shown
- **THEN** no TabBar, no SideNav and no "Hauptnavigation" landmark is present

### Requirement: Responsive navigation shell

Below 1024 px the main shell SHALL show a sticky top bar (symbol, product name, language button) and a
fixed bottom TabBar 64 px tall with 4 equal cells; from 1024 px it SHALL show a 256 px SideNav with the
logo at its head and the language button at its foot, and no top bar or TabBar. Design-derived (Design:
"Information architecture and navigation", "Responsive layouts"; Klar 1.2 TabBar, SideNav).

Covers: NFR-16

#### Scenario: Phone and tablet shell

- **GIVEN** the Start screen (S2) at 375 × 760 and at 1023 × 768
- **WHEN** the layout settles
- **THEN** a TabBar with 4 links is fixed at the bottom with a rendered height of 64 px and 4 cells of equal width (±1 px)
- **AND** a top bar with the symbol, the product name "Leben in Deutschland" and the language button is visible
- **AND** no SideNav is visible

#### Scenario: Desktop shell

- **GIVEN** the Start screen (S2) at 1024 × 768 and at 1440 × 900
- **WHEN** the layout settles
- **THEN** a SideNav 256 px wide with the same 4 links is visible, with the logo link at its head and the language button as its last element (logo link target size: see NFR-25, owned by practice-session)
- **AND** no TabBar and no top bar are visible

#### Scenario: Content never hides under the TabBar

- **GIVEN** the Start screen (S2) at 320 × 640 with content taller than the viewport
- **WHEN** the page is scrolled to the end
- **THEN** the bottom edge of the last content element lies above the top edge of the TabBar

### Requirement: App language selection

The app language SHALL be German by default, and the learner SHALL be able to switch it between German,
English and Russian from the main screens (language button and dialog S11c, Settings S11) and the
first-run screen S1, never during a practice session or a running exam (FR-14, as amended by F-3). The
change SHALL apply at once without losing progress.

Covers: FR-14

#### Scenario: German is the default on the first visit

- **GIVEN** a browser with no stored app data and a preferred browser language of English
- **WHEN** the app is opened
- **THEN** S1 shows "Willkommen" and `document.documentElement.lang` is "de"

#### Scenario: Language dialog S11c content

- **GIVEN** the app language is German on Start (S2)
- **WHEN** the learner activates the language button
- **THEN** a dialog titled "Sprache der App" opens with `role="dialog"` and `aria-modal="true"`
- **AND** it offers exactly the radio options "Deutsch", "English", "Русский", with "Deutsch" checked
- **AND** it shows the note "Die Prüfungsfragen bleiben immer auf Deutsch." ("The exam questions always stay in German." in English, "Вопросы экзамена всегда остаются на немецком." in Russian)

#### Scenario: Choosing in the dialog with a pointer applies at once

- **GIVEN** the language dialog is open on Topics (S3), and question 1 has the status "latest answer correct" and question 2 "latest answer incorrect"
- **WHEN** the learner clicks or taps "Русский"
- **THEN** the dialog closes, the learner stays on Topics, the page heading is "Темы", `document.documentElement.lang` is "ru" and focus is on the language button, which reads "RU"
- **AND** question 1 still has "latest answer correct" and question 2 "latest answer incorrect"

#### Scenario: Keyboard in the dialog (derived)

- **GIVEN** the language dialog is open in German with focus on the checked option "Deutsch"
- **WHEN** the learner presses the Down arrow twice
- **THEN** focus and the checked state move to "English" and then to "Русский" (native radio behaviour, Klar RadioList) while the UI stays German and the dialog stays open
- **AND** when the learner then presses Enter, the dialog closes, the UI is Russian and focus returns to the language button
- **AND** if the learner presses Escape instead of Enter, the dialog closes, the UI stays German and focus returns to the language button

#### Scenario: Switching on Settings applies without a save step

- **GIVEN** the Settings screen (S11) in German
- **WHEN** the learner selects "English" in the "Sprache der App" list by click or by arrow key
- **THEN** the page heading is "Settings" at once, without any save button, and the radio "English" is checked and focused

#### Scenario: Switching on the first-run screen

- **GIVEN** the first-run screen (S1) in German with no Bundesland chosen
- **WHEN** the learner selects "English" in the inline "Sprache der App" list
- **THEN** S1 shows "Welcome" and `document.documentElement.lang` is "en"
- **AND** the start button stays `aria-disabled="true"` and the 16 Bundesland names are unchanged German text

#### Scenario: Choice is restored on the next visit

- **GIVEN** the learner switched the app language to Russian and browser storage is available
- **WHEN** the page is reloaded
- **THEN** the app opens in Russian (stored preference, see FR-59, owned by learning-progress)

#### Scenario: Storage unavailable keeps the choice for the visit

- **GIVEN** browser storage is unavailable and the storage warning is shown (see FR-62, owned by learning-progress)
- **WHEN** the learner switches the app language to English on Settings (S11)
- **THEN** the page heading is "Settings" and no error message or uncaught error appears

#### Scenario: Unsupported stored language

- **GIVEN** the stored app-language preference is "fr"
- **WHEN** the app is opened
- **THEN** the stored data is treated as corrupt: full reset and reset notice on S1 (see NFR-36, owned by learning-progress)

### Requirement: Language button placement

The language button SHALL be present on every main-shell screen (S2, S3, S5, S6, S7, S9, S10, S11, S11a,
S12 with a Bundesland chosen), with S1 offering the inline list instead, and SHALL be absent on S0, S4,
S8, S8a to S8c and S12 opened before setup. Design-derived reading of the owner's FR-14 list "main screens
(Start, Topics, Progress, Settings)": the design shows the main shell, and with it the button, on their
sub-screens too.

Covers: FR-14

#### Scenario: Present on main-shell screens

- **GIVEN** a learner with a chosen Bundesland in German
- **WHEN** each of S2, S3, S5, S6, S7, S9, S10, S11, S11a and S12 is shown at 375 × 760 and at 1440 × 900
- **THEN** exactly one visible button with visible text "DE", accessible name "DE – Sprache: Deutsch" and `aria-haspopup="dialog"` is present

#### Scenario: Absent in focus mode and before setup

- **GIVEN** each of S0, S4, S8 (with S8a, S8b and S8c open in turn) and S12 opened from S1
- **WHEN** the page is inspected
- **THEN** no language button and no other control that changes the app language is present

### Requirement: Language is not part of the URL

The app SHALL keep the app language out of the URL: no route path segment, query parameter or fragment
SHALL encode it, and switching the language SHALL NOT change the URL (FR-14, Q-23). The product uses App
Router paths; the prototype's hash routes are design reference only.

Covers: FR-14

#### Scenario: URL unchanged by a switch

- **GIVEN** the learner is on Progress (S10) in German
- **WHEN** the learner switches the app language to English
- **THEN** `location.href` is identical before and after the switch

#### Scenario: No language in any route

- **GIVEN** the e2e suite visits every route of the app in German, English and Russian
- **WHEN** each URL is recorded
- **THEN** no URL contains a path segment, query parameter value or fragment equal to "de", "en" or "ru", and no query key "lang" or "locale"

### Requirement: Page language and German exam content

On every screen `<html lang>` SHALL equal the app language ("de", "en", "ru"); exam content SHALL carry
`lang="de"` in every app language (screen checks: see FR-9, owned by question-catalogue); each language name
in a language list (S1, S11, S11c) SHALL carry its own `lang`.

Covers: NFR-22, FR-14

#### Scenario: html lang follows the app language on every screen

- **GIVEN** the e2e suite visits every screen of the NFR-18 scan scope in each app language
- **WHEN** `document.documentElement.lang` is read
- **THEN** it equals "de", "en" or "ru" matching the app language on every visit

#### Scenario: Exam content lang is checked under FR-9

- **GIVEN** exam content shown on S4, S8 and S9 in an English or Russian UI
- **WHEN** its `lang` marking is verified
- **THEN** the screen checks are those of FR-9 (see FR-9, owned by question-catalogue), not restated here

#### Scenario: Language names carry their own lang

- **GIVEN** S1, S11 and the open dialog S11c in English
- **WHEN** the language options are inspected
- **THEN** in each list the options "Deutsch", "English" and "Русский" carry `lang` "de", "en" and "ru" respectively

#### Scenario: Automated scan checks language attributes

- **GIVEN** the NFR-18 axe scan in German, English and Russian
- **WHEN** its results for the rules `html-has-lang`, `html-lang-valid` and `valid-lang` are read
- **THEN** each rule has 0 violations

### Requirement: Runtime privacy

At runtime the app SHALL make no analytics, tracking, advertising or other third-party requests and SHALL
set no cookies; every font and asset SHALL be served from the app's own origin, with fonts self-hosted
through `next/font`. This requirement owns the zero-cookie and no-third-party assertions for all specs.

Covers: NFR-3

#### Scenario: Only same-origin requests through the core flows

- **GIVEN** a local production build and an e2e run that records every network request, with outbound navigation intercepted
- **WHEN** the learner completes first run, a practice session, an exam to its result, a language switch and a visit to Settings and About
- **THEN** every recorded request URL has the app's own origin
- **AND** no request goes to `fonts.googleapis.com` or `fonts.gstatic.com`

#### Scenario: No cookies

- **GIVEN** the same recorded run
- **WHEN** response headers and the browser context cookies are read
- **THEN** no response carries a `Set-Cookie` header and the context holds 0 cookies

#### Scenario: Fonts are self-hosted

- **GIVEN** the Start screen (S2) in Russian
- **WHEN** font requests are recorded
- **THEN** at least one font file is loaded and every font file, including the Cyrillic face, comes from the app's own origin

### Requirement: Security headers on the local production build

A local production build (`npm run build` then `npm run start`) SHALL send on every HTML response a
Content-Security-Policy limited to the app's own origin, `X-Content-Type-Options: nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin`, and a framing denial.

Covers: NFR-4

#### Scenario: Headers present on app routes

- **GIVEN** the app started with `npm run start` after `npm run build`
- **WHEN** a test requests the Start route, the About route and a non-existent route
- **THEN** every response has `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`
- **AND** a `Content-Security-Policy` header whose `default-src` is `'self'` and that names no other host in any fetch directive
- **AND** framing is denied by `frame-ancestors 'none'` in the CSP or by `X-Frame-Options: DENY`

#### Scenario: CSP does not break the app

- **GIVEN** the production build with the CSP in force
- **WHEN** the e2e core flows run
- **THEN** the browser console reports 0 Content-Security-Policy violations

### Requirement: No vulnerable production dependencies

A release SHALL have no known high or critical vulnerability in its production dependencies, checked by
`npm run check:audit`, which runs `npm audit --omit=dev --audit-level=high` and is wired into CI.

Covers: NFR-5

#### Scenario: Audit passes

- **GIVEN** the release commit with its lockfile
- **WHEN** `npm run check:audit` runs
- **THEN** it exits with code 0

#### Scenario: A high finding blocks the release

- **GIVEN** a production dependency with a known high-severity advisory
- **WHEN** `npm run check:audit` runs locally or in CI
- **THEN** it exits non-zero and the CI job fails

### Requirement: Responsiveness and bundle baselines

On a local production build with 4x CPU throttling, answer feedback after "Antwort prüfen" and the move to
the next question after "Weiter" SHALL each complete within 1 s, measured by an e2e test; first-load
JavaScript per route SHALL be measured from the build report and recorded as a committed baseline, with no
threshold in the MVP.

Covers: NFR-7, NFR-10

#### Scenario: Feedback within 1 s under throttling

- **GIVEN** the production build in Chromium with CPU throttling rate 4 and a practice question with an option chosen
- **WHEN** the learner activates "Antwort prüfen"
- **THEN** the feedback panel is visible within 1000 ms of the click

#### Scenario: Next question within 1 s under throttling

- **GIVEN** the same setup with feedback shown on "Frage N von 310"
- **WHEN** the learner activates "Weiter"
- **THEN** the heading "Frage N+1 von 310" is visible within 1000 ms of the click

#### Scenario: First-load JS baseline recorded

- **GIVEN** a completed `npm run build`
- **WHEN** the baseline recording step runs
- **THEN** a committed baseline file lists a first-load JavaScript size for every app route
- **AND** a size larger than the previous baseline does not make the step exit non-zero

### Requirement: Supported browser matrix

The MVP SHALL be supported and tested in Chromium and WebKit, both run by Playwright; every e2e and
accessibility test SHALL run in both engines.

Covers: NFR-15

#### Scenario: Both engines run the suite

- **GIVEN** the Playwright configuration
- **WHEN** `npm run test:e2e` runs
- **THEN** each test runs in a project using Chromium and a project using WebKit
- **AND** a failure in either engine makes the run exit non-zero

### Requirement: Layout from 320 px to 1440 px

Every screen SHALL work from 320 px to 1440 px wide, portrait and landscape, in all three app languages,
with no horizontal scrolling and labels that wrap instead of truncating; strings up to 40% longer than
German SHALL NOT break any layout. The check SHALL declare its sample viewports and report coverage as
sampled.

Covers: NFR-16, NFR-30

#### Scenario: No horizontal scroll at the sample viewports

- **GIVEN** every screen state of the NFR-18 scan scope at 320 × 640, 375 × 760, 768 × 1024, 1024 × 768, 1440 × 900 and 740 × 360, in German, English and Russian
- **WHEN** the layout settles with the real fonts loaded
- **THEN** `document.documentElement.scrollWidth` is not greater than the viewport width
- **AND** no visible element's bounding box extends past the left or right viewport edge

#### Scenario: Labels wrap, never truncate

- **GIVEN** the same screen states and viewports
- **WHEN** every text leaf element, button and form label is inspected
- **THEN** none has a `scrollWidth` greater than its `clientWidth`, and none has computed `text-overflow: ellipsis`
- **AND** at 320 × 640 in Russian the product name in the top bar wraps to a second line instead of being cut

#### Scenario: Pseudo-locale 40% longer than German

- **GIVEN** a test-only pseudo-locale in which every German UI string is lengthened by 40% of its character count with extra words
- **WHEN** every screen state is rendered in it at the six sample viewports
- **THEN** there is no horizontal scroll and no text leaf, button or label has a `scrollWidth` greater than its `clientWidth`

#### Scenario: Coverage is declared as sampled

- **GIVEN** the layout check report
- **WHEN** it is read
- **THEN** it lists the six sampled viewports and states coverage as "sampled", not "all widths"

### Requirement: Touch, mouse and keyboard input

Every flow SHALL work with touch, mouse and keyboard alone; no content or action SHALL depend on hover or
dragging.

Covers: NFR-17

#### Scenario: Core flows by touch

- **GIVEN** a Playwright context with `hasTouch` at 375 × 760
- **WHEN** first run, a practice session, an exam to its result and a language switch are completed using taps only
- **THEN** each flow reaches its end screen (S2, S5, S9, and the Start screen in the new language)

#### Scenario: Core flows by keyboard only

- **GIVEN** a 1440 × 900 viewport and no pointer input
- **WHEN** the same flows are completed with Tab, Shift+Tab, Enter, Space, arrow keys and Escape only
- **THEN** each flow reaches the same end screen

#### Scenario: Nothing hover-only

- **GIVEN** the app's own CSS and Tailwind class names
- **WHEN** a static check scans every `:hover` rule and `hover:` variant
- **THEN** none sets `display`, `visibility` or `content`, or sets `opacity` to or from 0

#### Scenario: No drag interactions

- **GIVEN** the app's source and the rendered DOM of every screen state
- **WHEN** they are scanned
- **THEN** there is no `draggable="true"` element and no `drag`, `dragstart` or `drop` handler

### Requirement: Keyboard focus and visible focus

All flows SHALL be keyboard-operable with a visible focus indicator that sticky or fixed bars never hide,
and focus SHALL move as defined in Klar `accessibility.md` (to the page heading after navigation, to
"Weiter" after a check). Design: "Interaction and accessibility". Other specs cross-reference this gate.

Covers: NFR-19

#### Scenario: Focus moves to the heading after navigation

- **GIVEN** the Start screen (S2)
- **WHEN** the learner activates the "Fortschritt" link
- **THEN** the focused element is the `h1` of the Progress screen (S10), which has `tabindex="-1"`

#### Scenario: Focus is not moved on first load

- **GIVEN** a fresh page load of Start
- **WHEN** the page settles
- **THEN** `document.activeElement` is `document.body`

#### Scenario: Skip link

- **GIVEN** a main-shell screen just loaded in German
- **WHEN** the learner presses Tab once
- **THEN** the visible, focused element is the link "Zum Inhalt springen" ("Skip to content" in English, "Перейти к содержанию" in Russian)
- **AND** activating it moves focus to the page `h1`

#### Scenario: Focus after a check

- **GIVEN** a practice question (S4) with an option chosen
- **WHEN** the learner activates "Antwort prüfen" by keyboard
- **THEN** focus is on "Weiter"

#### Scenario: Dialog focus returns to the opener

- **GIVEN** the language dialog S11c opened from the language button
- **WHEN** the learner presses Tab repeatedly and then Escape
- **THEN** focus never leaves the dialog while it is open, and after Escape focus is on the language button

#### Scenario: Sticky bars never cover the focused element

- **GIVEN** S2, S4 and S8 at 320 × 640 with a sticky top bar and a fixed TabBar or bottom action bar
- **WHEN** the learner tabs through every focusable element
- **THEN** each focused element's bounding box lies fully inside the viewport area not covered by those bars
- **AND** it shows a visible focus indicator

### Requirement: Accessibility scan has zero violations

Every screen state SHALL meet WCAG 2.2 AA, verified by an axe-core scan with the WCAG 2.2 A and AA tags
reporting zero violations in German, English and Russian, in Chromium and WebKit (NFR-15), light theme only
(TC-4). Scope: the design's Screens table states plus the system-message banners. Other specs
cross-reference this gate.

Covers: NFR-18

#### Scenario: Zero violations per screen state, language and engine

- **GIVEN** each state in the States column of the design's Screens table for S0 to S12 (e.g. S2 new learner, in progress, all 310 answered, no mistakes; S8 first, last, untimed, 5-minute warning), the dialogs S8a, S8b, S8c, S11b and S11c open, and the banners "storage unavailable", "data reset" and "time ran out"
- **WHEN** axe-core runs in German, English and Russian in Chromium and in WebKit
- **THEN** each scan reports 0 violations

#### Scenario: Dark scheme preference still renders light

- **GIVEN** the harness emulates `prefers-color-scheme: dark`
- **WHEN** the Start screen (S2) is scanned
- **THEN** the app renders its light theme and the scan reports 0 violations

#### Scenario: Scan scope is never empty

- **GIVEN** the accessibility check run
- **WHEN** its report is produced
- **THEN** it states the number of screen states, languages and engines scanned, and a run that scanned 0 states exits non-zero

### Requirement: Reflow, zoom and text spacing

At 320 px width and at 200% zoom, and with the WCAG text-spacing overrides applied, every screen SHALL show
no horizontal scroll and no clipped or truncated exam content. Other specs cross-reference this gate.

Covers: NFR-20

#### Scenario: 320 px and 200% zoom

- **GIVEN** a 320 px wide window at 100%, and a 1280 × 800 window at 200% zoom (640 CSS px), on S4, S8 and S9 in all three languages
- **WHEN** the layout settles
- **THEN** there is no horizontal scroll and every question text, option text and image text alternative is fully visible when scrolled to

#### Scenario: Text-spacing overrides

- **GIVEN** a style injecting line-height 1.5, paragraph spacing 2em, letter spacing 0.12em and word spacing 0.16em on every element
- **WHEN** S4, S8 and S9 are rendered at 320 px in Russian
- **THEN** no horizontal scroll appears, and no question, option or answer text element hides overflow with a `scrollHeight` greater than its `clientHeight`

### Requirement: Reduced motion

With `prefers-reduced-motion: reduce`, every transition and animation SHALL be instant, and nothing in the
app SHALL flash more than 3 times in any one-second period.

Covers: NFR-24

#### Scenario: Instant transitions under reduced motion

- **GIVEN** a browser context with `reducedMotion: 'reduce'`
- **WHEN** S11c opens, the feedback appears on S4 and the screen changes from S2 to S3
- **THEN** every element's computed `transition-duration` and `animation-duration` is at most 0.01ms

#### Scenario: No flashing

- **GIVEN** the 5-minute time warning on S8 and the correct and wrong feedback states on S4
- **WHEN** each appears
- **THEN** no element changes its appearance more than 3 times within one second

### Requirement: Complete UI strings in three languages

Every UI string SHALL exist, non-empty, in German, English and Russian, and a missing key in any language
SHALL fail the build or test run. Exam content is not a UI string and stays German (see FR-9, owned by
question-catalogue).

Covers: NFR-28, FR-14

#### Scenario: Key parity

- **GIVEN** the German, English and Russian message catalogs
- **WHEN** the localization unit test runs
- **THEN** the three catalogs have identical key sets and no value is an empty string

#### Scenario: Missing key fails

- **GIVEN** a key present in German but removed from Russian
- **WHEN** the localization unit test or the type check runs
- **THEN** it exits non-zero and its output names the missing key

#### Scenario: No German UI text leaks into English

- **GIVEN** the Start screen (S2) rendered in English
- **WHEN** its visible text outside exam content and official names is read
- **THEN** it contains none of "Einstellungen", "Themen", "Fortschritt" or "Zum Inhalt springen"

### Requirement: Locale-aware numbers and plurals

Numbers and plurals SHALL be formatted with the app language's rules through `Intl`, including all Russian
plural forms; a no-break space SHALL keep a number with its noun and precede the Russian dash. The MVP
displays no dates, so no date format is specified.

Covers: NFR-29

#### Scenario: German plurals

- **GIVEN** the app language is German
- **WHEN** counts of 1 and 2 questions are formatted
- **THEN** the results are "1 Frage" and "2 Fragen"

#### Scenario: Russian plurals

- **GIVEN** the app language is Russian
- **WHEN** counts of 1, 2, 5, 11, 21 and 22 questions are formatted
- **THEN** the results are "1 вопрос", "2 вопроса", "5 вопросов", "11 вопросов", "21 вопрос", "22 вопроса"

#### Scenario: Number and noun do not break apart

- **GIVEN** the position label "Frage 12 von 33"
- **WHEN** its raw text is read
- **THEN** the characters between "Frage" and "12" and between "von" and "33" are U+00A0

#### Scenario: No-break space before the Russian dash

- **GIVEN** the Russian wrong-answer feedback "Правильный ответ — C: …"
- **WHEN** its raw text is read
- **THEN** the character before "—" is U+00A0

### Requirement: Klar voice in UI copy

UI copy in all three languages SHALL follow the Klar voice: plain language at about A2 to B1, *du* in
German, polite *вы* in Russian, sentence case, verb-first button labels, digits for numbers, no emoji. No
emoji and digits SHALL be checked by an automated string test; the rest by a rubric eval.

Covers: NFR-26

#### Scenario: No emoji

- **GIVEN** all three message catalogs
- **WHEN** the string test scans every value for the Unicode property Extended_Pictographic
- **THEN** it finds 0 matches

#### Scenario: Digits, not number words

- **GIVEN** all three message catalogs and the test's committed list of spelled-out number words (German, English, Russian, 1 to 12)
- **WHEN** the string test scans values for a listed number word directly before a count noun ("zwei Fragen", "two questions", "два вопроса")
- **THEN** it finds 0 matches

#### Scenario: Rubric review of tone

- **GIVEN** the copy-tone eval cases for German, English and Russian
- **WHEN** the eval judge grades them and `node scripts/check-eval-ratchet.mjs` runs
- **THEN** the ratchet exits 0, i.e. the score is not below its committed value

### Requirement: Logical properties without RTL

Layouts SHALL use CSS logical properties as Klar requires; a right-to-left layout SHALL NOT be required.

Covers: NFR-31

#### Scenario: No physical inline-direction properties

- **GIVEN** the app's own styles and class names (vendored Klar files excluded)
- **WHEN** a static check scans them
- **THEN** it finds none of the declarations `margin-left/right`, `padding-left/right`, `border-left/right`, `left`, `right`, `float: left/right`, `text-align: left/right`, `border-*-left/right-radius`
- **AND** none of the Tailwind utilities `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `border-l`, `border-r`, `rounded-l`, `rounded-r`, `rounded-tl/tr/bl/br`, `text-left`, `text-right`, `float-left`, `float-right`; logical forms (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`, `rounded-s`, `text-start`) are used instead

### Requirement: Slice 2 provides a usable shared shell
The application SHALL provide the shared four-destination shell and app-language behavior for a valid synthetic dataset while keeping the URL independent of the selected language.

#### Scenario: Fixture opens in the shell
- **GIVEN** the synthetic fixture is configured
- **WHEN** the root route is opened
- **THEN** the page shows the Start heading and exactly the four destinations Start, Topics, Progress and Settings in the main navigation

#### Scenario: Responsive navigation switches at the desktop breakpoint
- **GIVEN** the Start destination is open
- **WHEN** the viewport is below 1024 px, respectively at or above 1024 px
- **THEN** the fixed 64 px TabBar, respectively the 256 px SideNav, is visible and the other navigation form is hidden

#### Scenario: Language switch preserves the route
- **GIVEN** the shell is open in German
- **WHEN** the learner chooses English in the language dialog
- **THEN** the UI language and `html[lang]` become English, focus returns to the language button, and the URL is unchanged

### Requirement: Slice 2 UI copy follows the Klar voice
Slice-scoped instance of the app-shell requirement "Klar voice in UI copy". The slice 2 UI catalogues (German, English, Russian) SHALL follow the Klar voice: no emoji and digits for numbers, checked by an automated string test; tone (plain language at about A2 to B1, *du* in German, polite *вы* in Russian, sentence case, verb-first button labels) checked by a rubric eval.

Covers: NFR-26

#### Scenario: No emoji
- **GIVEN** all three UI catalogues
- **WHEN** the string test scans every value for the Unicode property Extended_Pictographic
- **THEN** it finds 0 matches

#### Scenario: Digits, not number words
- **GIVEN** all three UI catalogues and the test's committed list of spelled-out number words (German, English, Russian, 1 to 12, with inflected forms; German "ein/eine" are excluded because they are also the article)
- **WHEN** the string test scans values for a listed number word before a count noun, German compounds included ("zwei Fragen", "two questions", "два вопроса")
- **THEN** it finds 0 matches

#### Scenario: Rubric review of tone
- **GIVEN** the copy-tone eval cases for German, English and Russian, graded by a fresh eval judge on the current copy
- **WHEN** `node scripts/check-eval-ratchet.mjs` runs
- **THEN** every case passes, the graded output matches the current copy, and the ratchet exits 0

### Requirement: Slice 2 UI catalogues keep official names
Slice-scoped instance of the question-catalogue requirement "Official names are never translated". The slice 2 UI catalogues SHALL keep the official terms BAMF, Bundestag, Bundesrat, Grundgesetz, "Leben in Deutschland", "Einbürgerungstest" and the 16 Bundesland names in their German form in every app language. The Bundesland list on the welcome screen (S1) is verified with onboarding (slice 4).

Covers: NFR-27

#### Scenario: Listed terms survive in English and Russian strings
- **GIVEN** the de, en and ru UI catalogues
- **WHEN** a unit test checks, for each listed term, every de string containing it
- **THEN** the en and ru counterparts contain the same term verbatim
- **AND** the app name is "Leben in Deutschland" in all three catalogues

#### Scenario: No translated forms in English and Russian strings
- **GIVEN** the en and ru UI catalogues
- **WHEN** a unit test searches them with the denylist of translated forms from the question-catalogue requirement "Official names are never translated"
- **THEN** none occurs

### Requirement: Slice 2 styles use logical properties
Slice-scoped instance of the app-shell requirement "Logical properties without RTL". The app's own styles and class names SHALL use CSS logical properties as Klar requires; a right-to-left layout SHALL NOT be required.

Covers: NFR-31

#### Scenario: No physical inline-direction properties
- **GIVEN** the app's own styles, class names (including arbitrary properties and `@apply`), style objects and inline styles under `app/` and `lib/` (vendored Klar files and tests excluded)
- **WHEN** a static check scans them
- **THEN** it finds none of the declarations `margin-left/right`, `padding-left/right`, `border-left/right`, `left`, `right`, `float: left/right`, `text-align: left/right`, `border-*-left/right-radius`, and none of the Tailwind utilities `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `border-l`, `border-r`, `rounded-l`, `rounded-r`, `rounded-tl/tr/bl/br`, `text-left`, `text-right`, `float-left`, `float-right`
