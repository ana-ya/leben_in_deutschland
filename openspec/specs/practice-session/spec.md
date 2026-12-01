# practice-session Specification

## Purpose

The practice session is the learning mode shared by every practice mode (all questions, by topic,
mistakes): one question at a time (Design: S4 practice question), an explicit check with immediate
feedback, a locked answer and a "Weiter" step, and the generic set-complete screen (Design: S5).
Which questions form a set, their order and where a set starts are owned by practice-modes; status
updates by learning-progress (FR-53); focus-mode chrome by app-shell. Practice composes Klar AnswerGroup,
Button and Feedback, not QuestionCard (TC-4, F-7). Copy uses U+00A0 between numbers and nouns ("Nr. 12",
"Frage 12 von 310"); text assertions normalise whitespace or expect U+00A0.
Out of scope: explanation text after a check (FR-19, Q-5); answer letter shortcuts; any practice timer;
persisting a running session or its position (FR-59); Klar exploratory patterns (streaks, achievements, read-aloud, translation, bookmarks); the
prototype's hash routes and prototype-only controls.

## Requirements

### Requirement: Practice question presentation

The practice screen (Design: S4) SHALL show, for the current question, its position in the current set
as the page heading ("Frage 12 von 310"), its catalogue number ("Nr. 12"), its topic as a badge, the
German question text, the image if the question has one, and exactly 4 answer options. Question text and
options MUST carry `lang="de"` whatever the app language; the position and "Nr." label follow the app
language.

Covers: FR-16

#### Scenario: Position, number, topic and text are shown (German)
- **GIVEN** an "Alle Fragen" set of 310 questions whose 12th question is general question number 12 in topic "Geschichte und Verantwortung"
- **WHEN** the learner reaches that question with app language German
- **THEN** the `h1` reads "Frage 12 von 310"
- **AND** the text "Nr. 12" and a badge "Geschichte und Verantwortung" are visible
- **AND** the question text element and the answer `role="radiogroup"` both have `lang="de"`
- **AND** exactly 4 elements with `role="radio"` are rendered

#### Scenario: UI labels follow the app language, content stays German (English)
- **GIVEN** app language English and the same set position
- **WHEN** the practice screen renders
- **THEN** the `h1` reads "Question 12 of 310", the number label reads "No. 12" and the topic badge reads "History and responsibility" (topic labels per FR-28, owned by practice-modes)
- **AND** the question text and the 4 option texts are identical to the German rendering and keep `lang="de"`

#### Scenario: Catalogue number of a Bundesland question (Bayern)
- **GIVEN** the learner's Bundesland is Bayern and the 3rd Bayern question (per-Land catalogue number 3) is open on S4 with app language German
- **WHEN** the practice screen renders
- **THEN** the number label reads "Nr. 3" with U+00A0 between "Nr." and "3" (not a general number 301 to 310)

#### Scenario: Number label in Russian
- **GIVEN** app language Russian and the same set position
- **WHEN** the practice screen renders
- **THEN** the `h1` reads "Вопрос 12 из 310" and the number label reads "№ 12"

#### Scenario: Image question
- **GIVEN** the current question has an image
- **WHEN** the practice screen renders
- **THEN** the image and its visible description are shown between the question text and the options (presence and caption per FR-4, owned by question-catalogue)

#### Scenario: Question without image
- **GIVEN** the current question has no image
- **WHEN** the practice screen renders
- **THEN** no `img` element is rendered between the question text and the options

#### Scenario: Focus moves to the position heading on every new question
- **GIVEN** the learner is on question 3 of a 20-question set after a check
- **WHEN** the learner activates "Weiter"
- **THEN** keyboard focus is on the `h1` reading "Frage 4 von 20", which has `tabindex="-1"`

### Requirement: Answer selection

The learner SHALL select exactly one of the 4 options through a Klar AnswerGroup that follows the
WAI-ARIA radio-group keyboard model (one Tab stop; arrow keys move and select; Home/End; Space/Enter),
using touch, mouse or keyboard. Letter shortcuts MUST be off.

Covers: FR-17

#### Scenario: Select by pointer
- **GIVEN** a practice question with no option selected
- **WHEN** the learner clicks option B
- **THEN** option B has `aria-checked="true"` and options A, C and D have `aria-checked="false"`

#### Scenario: Arrow keys move and select
- **GIVEN** no option is selected and the learner tabs into the answer group
- **WHEN** focus lands on option A and the learner presses ArrowDown twice
- **THEN** option C is focused and is the only option with `aria-checked="true"`
- **AND** pressing ArrowUp once then focuses and selects option B

#### Scenario: End selects the last option
- **GIVEN** option A is selected and focused
- **WHEN** the learner presses End
- **THEN** option D is focused and is the only option with `aria-checked="true"`

#### Scenario: Home selects the first option
- **GIVEN** option D is selected and focused
- **WHEN** the learner presses Home
- **THEN** option A is focused and is the only option with `aria-checked="true"`

#### Scenario: Space selects the focused option
- **GIVEN** focus is on option A with no option selected
- **WHEN** the learner presses Space
- **THEN** option A has `aria-checked="true"`

#### Scenario: One tab stop for the group
- **GIVEN** option C is selected
- **WHEN** the learner tabs into the answer group
- **THEN** focus lands on option C, and one further Tab moves focus out of the group

#### Scenario: Letter keys do not select
- **GIVEN** focus is in the answer group with no option selected
- **WHEN** the learner presses "B" and then "2"
- **THEN** no option has `aria-checked="true"`

#### Scenario: Changing the choice before the check
- **GIVEN** option A is selected and the answer is not checked
- **WHEN** the learner clicks option D
- **THEN** only option D has `aria-checked="true"`

### Requirement: Check action disabled until an option is chosen

The check action "Antwort prüfen" in the sticky bottom bar (Design: S4) SHALL confirm the selected
option, and MUST be disabled through `aria-disabled="true"` (focusable, announced as unavailable) until
an option is selected. Activating it while disabled SHALL do nothing and SHALL NOT show an inline
empty-check error (owner decision A-27; § 5.1 "Check action").

Covers: FR-17, FR-18

#### Scenario: Disabled before a selection
- **GIVEN** a practice question with no option selected
- **WHEN** the screen renders
- **THEN** the button "Antwort prüfen" has `aria-disabled="true"`, has no `disabled` attribute and receives focus by Tab
- **AND** its accessible description is "Wähle zuerst eine Antwort."

#### Scenario: Activating the disabled check does nothing
- **GIVEN** no option is selected and focus is on "Antwort prüfen"
- **WHEN** the learner clicks it, then presses Enter, then presses Space
- **THEN** no feedback panel and no element with `role="alert"` appear, the `h1` still shows the same position, and focus stays on the button

#### Scenario: Enabled after a selection
- **GIVEN** no option is selected
- **WHEN** the learner selects option A
- **THEN** "Antwort prüfen" has no `aria-disabled="true"` and no `aria-describedby` pointing to the hint

#### Scenario: Check confirms the selected option
- **GIVEN** option C is selected and option C is the correct answer
- **WHEN** the learner activates "Antwort prüfen"
- **THEN** a feedback panel titled "Richtig" appears and option C shows "Richtig · Deine Antwort"

#### Scenario: Translated check label
- **GIVEN** app language Russian
- **WHEN** the practice screen renders with no option selected
- **THEN** the check action reads "Проверить ответ"

### Requirement: Immediate feedback after the check

Immediately after the check the app SHALL show whether the chosen answer was correct and SHALL mark
the correct option, by icon and word, not by colour alone; correct, wrong, selected and unselected
states MUST stay distinguishable in greyscale. No explanation text is shown.

Covers: FR-19, NFR-21

#### Scenario: Feedback panel and option labels use icon and word
- **GIVEN** an option is selected
- **WHEN** the learner checks the answer
- **THEN** the result is shown in a Klar Feedback panel with an icon and a title word, and every revealed option result carries a text label next to its tile icon

#### Scenario: Correct answer
- **GIVEN** the selected option is the correct one
- **WHEN** the learner checks the answer
- **THEN** a feedback panel with a check icon and the title "Richtig" appears
- **AND** the chosen option shows the result label "Richtig · Deine Antwort"

#### Scenario: Wrong answer marks the correct option
- **GIVEN** option A is selected and option C is correct with text "Der Bundesrat"
- **WHEN** the learner checks the answer
- **THEN** a feedback panel with an x icon and the title "Nicht ganz" appears, containing "Richtig ist C: Der Bundesrat" with the answer text in `lang="de"`
- **AND** option A shows "Falsch · Deine Antwort" with an x tile and keeps its ink ring
- **AND** option C shows "Richtige Antwort" with a check tile

#### Scenario: No explanation text
- **GIVEN** a checked wrong answer
- **WHEN** the feedback panel renders
- **THEN** it contains only the title "Nicht ganz" and the line "Richtig ist C: …"; a checked correct answer's panel contains only the title "Richtig"

#### Scenario: Distinguishable in greyscale
- **GIVEN** a screenshot of a checked wrong answer on S4 and one of an unchecked question with option B selected
- **WHEN** both screenshots are converted to greyscale
- **THEN** a reviewer can tell the correct, wrong, selected and unselected options apart by icon, word, tile and ring alone

#### Scenario: Feedback is announced and visible
- **GIVEN** an option is selected
- **WHEN** the learner checks the answer
- **THEN** the feedback panel is inside an element with `aria-live="polite"` and its box lies between the sticky header and the bottom bar

### Requirement: Answer locked after the check and next action

After the check the answer SHALL be locked (read-only, choice kept), and the bottom-bar action SHALL
become "Weiter", which moves to the next question of the set ("Abschließen" on the last question). The
resulting status update is specified elsewhere (see FR-53, owned by learning-progress).

Covers: FR-20

#### Scenario: Answer cannot be changed after the check
- **GIVEN** option A was checked
- **WHEN** the learner clicks option B, or presses ArrowDown, Home, End, Space or Enter inside the group
- **THEN** option A still has `aria-checked="true"` and option B `aria-checked="false"`
- **AND** the group has `aria-readonly="true"` and no option has the `disabled` attribute

#### Scenario: Weiter moves to the next question
- **GIVEN** question 4 of 20 has been checked
- **WHEN** the screen updates after the check
- **THEN** the bottom-bar action reads "Weiter" (focus moves to it per NFR-19, owned by app-shell)
- **AND** activating it shows "Frage 5 von 20" with no option selected and "Antwort prüfen" with `aria-disabled="true"`

#### Scenario: Last question offers Abschließen
- **GIVEN** question 20 of 20 has been checked
- **WHEN** the screen updates after the check
- **THEN** the bottom-bar action reads "Abschließen"
- **AND** activating it opens the set-complete screen (Design: S5)

#### Scenario: Set of one question (derived)
- **GIVEN** a practice set that contains exactly 1 question
- **WHEN** the learner opens it and checks an answer
- **THEN** the heading reads "Frage 1 von 1" and the action after the check reads "Abschließen"

#### Scenario: Double activation does not advance (derived)
- **GIVEN** question 4 of 20 has option B selected
- **WHEN** the learner double-clicks "Antwort prüfen" (two activations in one gesture)
- **THEN** the `h1` still reads "Frage 4 von 20" and the feedback panel for question 4 stays visible
- **AND** the bottom-bar action reads "Weiter"

#### Scenario: Status update on the check
- **GIVEN** an option is selected
- **WHEN** the learner activates "Antwort prüfen"
- **THEN** the question's status is updated at the check, before "Weiter" (see FR-53, owned by learning-progress)

### Requirement: Leaving a practice set keeps checked answers

The learner SHALL be able to leave a practice set at any time with "Üben beenden", without a
confirmation dialog, returning to the screen the set was started from; a set started on S5 or S6 returns to Start (derived).
Browser Back acts the same (owner 2026-12-01). Every answer already checked
MUST remain recorded (see FR-53, owned by learning-progress); an unchecked selection is discarded. The
running session is not stored (see FR-59, owned by learning-progress).

Covers: FR-21

#### Scenario: Leave after checking some answers
- **GIVEN** a new learner started "Alle Fragen" from Start (Design: S2) and checked questions 1 and 2 wrongly and question 3 correctly
- **WHEN** the learner activates "Üben beenden"
- **THEN** Start is shown and no element with `role="dialog"` appears
- **AND** the Start mistakes card reads "2 Fragen zuletzt falsch beantwortet"

#### Scenario: Browser Back leaves like "Üben beenden" (owner 2026-12-01)
- **GIVEN** a new learner started "Alle Fragen" from Start (Design: S2) and checked question 1 wrongly and question 2 correctly
- **WHEN** the learner presses the browser's Back button on question 3
- **THEN** Start is shown and no element with `role="dialog"` appears
- **AND** the Start mistakes card reads "1 Frage zuletzt falsch beantwortet" (both checked answers are kept)

#### Scenario: Unchecked selection is discarded
- **GIVEN** a new learner in an "Alle Fragen" set has option B selected on question 1 and has not checked it
- **WHEN** the learner leaves the set and opens Progress (Design: S10)
- **THEN** S10 shows 0 correct, 0 wrong and 310 open

#### Scenario: Leaving a topic set returns to Topics
- **GIVEN** the learner started a topic set from Topics (Design: S3)
- **WHEN** the learner activates "Üben beenden"
- **THEN** Topics is shown with its page heading focused

#### Scenario: Leaving a mistakes set started on Progress returns to Progress
- **GIVEN** the learner started "Fehler wiederholen" on Progress (Design: S10)
- **WHEN** the learner activates "Üben beenden"
- **THEN** Progress is shown

#### Scenario: Leaving a set started on the set-complete screen or on Questions returns to Start (derived)
- **GIVEN** the learner started "Fehler wiederholen" from the set-complete screen (Design: S5), respectively "Alle Fragen üben" from the Questions screen (Design: S6)
- **WHEN** the learner activates "Üben beenden" on S4
- **THEN** Start (Design: S2) is shown, its `h1` is focused and no element with `role="dialog"` appears

#### Scenario: Reload during practice
- **GIVEN** a new learner has checked 2 answers wrongly in a running "Alle Fragen" set
- **WHEN** the page is reloaded
- **THEN** Start is shown, no practice question is shown, and the mistakes card reads "2 Fragen zuletzt falsch beantwortet"

#### Scenario: Storage unavailable during practice
- **GIVEN** browser storage is unavailable and the learner has no answers (in-memory fallback per FR-62, owned by learning-progress)
- **WHEN** the learner opens an "Alle Fragen" set
- **THEN** S4 shows the compact warning banner "Dein Browser erlaubt kein Speichern. Die App funktioniert, aber dein Fortschritt geht verloren, wenn du sie schließt."
- **AND** after checking question 1 wrongly and leaving, Progress (Design: S10) shows 1 wrong and 309 open during this visit

### Requirement: Set-complete screen

After the last question of a set the app SHALL show the set-complete screen (Design: S5) with a title
per mode, a session summary of answered and correct counts, a remaining-mistakes line when any remain,
"Zur Startseite", and "Fehler wiederholen" whenever any mistakes remain, in every mode. Mode-specific
parts (topic restart and note, all-corrected state, all-answered on entry) are specified elsewhere (see
FR-34, FR-90, owned by practice-modes).

Covers: FR-22

#### Scenario: Completing an all-questions set
- **GIVEN** an "Alle Fragen" session in which the learner checked 12 questions, 9 correctly, the 12th being the last of the set, and 3 questions are in the mistakes list afterwards
- **WHEN** the learner activates "Abschließen"
- **THEN** the `h1` reads "Alle Fragen geschafft" and has focus
- **AND** the text "Du hast 12 Fragen beantwortet, davon 9 richtig." and "3 Fragen sind noch in deinen Fehlern." are shown
- **AND** the buttons "Zur Startseite" and "Fehler wiederholen" are present, and "Zur Startseite" opens Start

#### Scenario: Topic set completed with no mistakes left
- **GIVEN** a topic session ended and 0 questions are in the mistakes list
- **WHEN** the learner activates "Abschließen"
- **THEN** the `h1` reads "Thema geschafft"
- **AND** no line containing "in deinen Fehlern" and no "Fehler wiederholen" button are present
- **AND** "Zur Startseite" is present

#### Scenario: Mistakes set with one mistake left
- **GIVEN** a mistakes session ended and exactly 1 question is in the mistakes list
- **WHEN** the learner activates "Abschließen"
- **THEN** the `h1` reads "Fehlerrunde geschafft"
- **AND** "1 Frage ist noch in deinen Fehlern." and the button "Fehler wiederholen" are shown
- **AND** the zero-mistakes text for a mistakes set is specified elsewhere (see FR-34, owned by practice-modes)

#### Scenario: Singular session summary
- **GIVEN** an "Alle Fragen" session in which exactly 1 question was checked, correctly
- **WHEN** the set-complete screen renders
- **THEN** the summary reads "Du hast 1 Frage beantwortet, davon 1 richtig."

#### Scenario: Fehler wiederholen starts a mistakes set
- **GIVEN** the set-complete screen of a topic set shows "Fehler wiederholen" with 2 questions in the mistakes list
- **WHEN** the learner activates "Fehler wiederholen"
- **THEN** S4 opens with the `h1` "Frage 1 von 2"

#### Scenario: Set-complete is not restorable by reload
- **GIVEN** the set-complete screen of an "Alle Fragen" set is shown
- **WHEN** the page is reloaded
- **THEN** Start is shown

### Requirement: No time limit in practice

Practice SHALL have no time limit: no countdown, timer or elapsed-time display is shown in a practice
session, and no amount of elapsed time ends, submits or locks a question or a set.

Covers: FR-23, NFR-23

#### Scenario: No timer element
- **GIVEN** a practice question on S4
- **WHEN** the screen renders
- **THEN** no element with `role="timer"` and no "Restzeit" text are present
- **AND** outside the question text and answer options (exam content may contain times such as "09:30"), no text matches `\d{2}:\d{2}`

#### Scenario: Long idle time changes nothing
- **GIVEN** a practice question with option B selected and not checked, under a controlled clock
- **WHEN** the clock advances by 120 minutes with no input
- **THEN** the same `h1` is shown, option B still has `aria-checked="true"` and "Antwort prüfen" has no `aria-disabled="true"`
- **AND** activating "Antwort prüfen" then shows a feedback panel titled "Richtig" or "Nicht ganz"

### Requirement: Practice focus header

The practice screen header (Design: S4) SHALL contain the close button "Üben beenden", the set name and a
Klar ProgressBar whose value text is the current position. Absence of navigation and of the language
control in focus mode is specified elsewhere (see FR-14, owned by app-shell).

Covers: FR-16 (position shown in the header progress bar)

#### Scenario: Focus header content for all questions
- **GIVEN** an "Alle Fragen" session at question 12 of 310
- **WHEN** the practice screen renders
- **THEN** the header contains a button with accessible name "Üben beenden", the text "Alle Fragen" and a progress bar with `aria-valuenow="12"`, `aria-valuemax="310"` and value text "Frage 12 von 310"

#### Scenario: Focus header set name for mistakes
- **GIVEN** a mistakes session at question 1 of 3
- **WHEN** the practice screen renders
- **THEN** the header shows the set name "Fehler wiederholen" and value text "Frage 1 von 3"

### Requirement: Touch target sizes in every screen

Every interactive target in every screen and state (S0 to S12, dialogs S8a to S8c, S11a to S11c) SHALL be
at least 48 × 48 px; each answer option MUST be at least 56 px tall; interactive chips (filters, toggles)
at least 48 × 48 px. Non-interactive chips and badges are excluded (F-5). Verification is sampled
(coverage: sampled, not continuum) at 320 × 640, 375 × 760, 768 × 1024, 1024 × 768, 1440 × 900 and
740 × 360, each in de, en and ru.

Covers: NFR-25

#### Scenario: Option and action sizes on S4 across the sample matrix
- **GIVEN** a practice question rendered at each of the 6 sample viewports in each of de, en and ru (18 samples)
- **WHEN** bounding boxes are measured before and after the check
- **THEN** in every sample each of the 4 options is at least 56 px tall
- **AND** the check action, the close button and the "Weiter" action are each at least 48 × 48 px

#### Scenario: Set-complete actions across the sample matrix
- **GIVEN** the set-complete screen with "Zur Startseite" and "Fehler wiederholen" at each of the 18 samples
- **WHEN** bounding boxes are measured
- **THEN** every button is at least 48 × 48 px

#### Scenario: Every interactive target in every screen state
- **GIVEN** each screen state of the NFR-18 scan scope (see NFR-18, owned by app-shell) at each of the 18 samples
- **WHEN** the bounding box of every element that is a link, button, radio, checkbox, switch, tab or interactive chip is measured
- **THEN** every such box is at least 48 × 48 px and every answer option is at least 56 px tall
- **AND** non-interactive badges and status chips are not measured

#### Scenario: Exam navigator tiles (S8a)
- **GIVEN** the overview S8a open in a running exam at each of the 18 samples
- **WHEN** the bounding box of each of the 33 tile buttons is measured
- **THEN** every tile is at least 48 × 48 px

#### Scenario: "Mehr zur App" link on S1 and S2
- **GIVEN** the non-affiliation note on S1 and on S2 at each of the 18 samples
- **WHEN** the bounding box of the link "Mehr zur App" ("About the app" in English, "О приложении" in Russian) is measured
- **THEN** its target is at least 48 × 48 px

#### Scenario: Desktop SideNav logo link
- **GIVEN** the Start screen S2 at 1024 × 768 and 1440 × 900 in de, en and ru (6 samples)
- **WHEN** the bounding box of the logo link at the head of the SideNav is measured
- **THEN** it is at least 48 px tall and at least 48 px wide

#### Scenario: Near-floor escalation (derived, AGENTS.md sampling rule)
- **GIVEN** any sampled option measures less than 58 px tall or any sampled target less than 50 px
- **WHEN** the sampled check reports
- **THEN** it reports coverage "sampled" and a width sweep of 320 to 1440 px in 1 px steps is required before the slice is declared done

### Requirement: Practice composes Klar AnswerGroup, Button and Feedback

Per TC-4 (F-7), the practice question flow SHALL be built from Klar AnswerGroup and AnswerOption, Klar
Button (check and next actions) and Klar Feedback (result panel); Klar QuestionCard MUST NOT be used for
this flow.

Covers: FR-18, FR-19, TC-4

#### Scenario: QuestionCard is not used
- **GIVEN** the practice screen source and its rendered DOM
- **WHEN** they are inspected
- **THEN** no QuestionCard component is imported or rendered, and the 4 options are AnswerOption elements inside one AnswerGroup `role="radiogroup"`
