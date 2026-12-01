# exam-simulation Specification

## Purpose

The exam simulation lets the learner sit a realistic 33-question mock of the "Leben in Deutschland" test /
Einbürgerungstest: 30 general questions plus 3 questions of the chosen Bundesland, drawn at random, with a
visible 60-minute countdown (or, chosen before the start, no time limit), free navigation, no feedback until
hand-in, and an immediate result against both pass thresholds with a review of all 33 questions. Every exam
ends either scored (hand-in or time-out) or discarded (leave, reload, tab close); the flow follows the approved
design screens S7, S8, S8a, S8b, S8c and S9 and the "exam-flow" diagram. Out of scope: pausing the countdown
(FR-43 Future), keeping or resuming an unfinished exam (FR-46 Future), exam history (FR-50, FR-58 Future), a
per-topic score breakdown (FR-51 Future), a chosen target test (FR-11, FR-13 Future), a browser "leave page?"
prompt (A-28), switching the app language during a running exam (see FR-14, owned by app-shell), and the
prototype-only controls ("Nur im Prototyp" countdown jumps to 5:02 / 0:04), which are design aids and not product
features. Text assertions normalise whitespace: design strings use U+00A0 between numbers and nouns ("Frage 5 von
33", "3 Fragen"). Accessibility, keyboard and reflow gates are owned by app-shell and are not restated here.

## Requirements

### Requirement: Exam intro and time choice

Before an exam starts, the app SHALL show the exam intro (Design: S7) where the learner chooses between an exam
with the 60-minute limit (default) and an exam without time limit; the choice SHALL be possible only before the
start and SHALL NOT be changeable during the running exam. This requirement carries the exam part of NFR-23
(WCAG 2.2.1 Timing Adjustable); the untimed learning part is owned by practice-session.

Covers: FR-44, NFR-23

#### Scenario: Intro offers the time choice with the timed option preselected

- **GIVEN** a learner with a chosen Bundesland and the app language German
- **WHEN** they open the exam intro (Design: S7) from the Start card "Zur Prüfung"
- **THEN** the page heading reads "Prüfung simulieren"
- **AND** the lead reads "33 Fragen: 30 allgemeine Fragen und 3 Fragen zu deinem Bundesland, zufällig ausgewählt."
- **AND** a list shows exactly three rules: "Du siehst erst am Ende, was richtig ist.", "Du kannst zwischen den Fragen wechseln und Antworten ändern." and "Bestanden: ab 15 richtigen Antworten im Test „Leben in Deutschland“, ab 17 im Einbürgerungstest."
- **AND** a radio group labelled "Zeit" offers exactly two options, "Mit Zeitlimit" (description "60 Minuten, wie im echten Test") and "Ohne Zeitlimit" (description "Nimm dir so viel Zeit, wie du brauchst")
- **AND** "Mit Zeitlimit" is checked by default
- **AND** the note "Eine laufende Prüfung wird nicht gespeichert. Wenn du die Seite neu lädst, ist sie weg." is visible
- **AND** a button "Prüfung starten" is present

#### Scenario: Untimed exam has no countdown and never ends by time

- **GIVEN** the learner selected "Ohne Zeitlimit" on S7
- **WHEN** they press "Prüfung starten" and the system clock advances by 61 minutes
- **THEN** the exam header (Design: S8) shows "Ohne Zeitlimit" in place of a mm:ss countdown
- **AND** the exam is still running on the same question with all given answers kept
- **AND** no time warning announcement has been made

#### Scenario: Time choice is not available during the exam

- **GIVEN** a running timed exam on S8
- **WHEN** the learner inspects the exam screen, the overview (S8a) and the submit dialog (S8b)
- **THEN** none of them contains a control that switches the time limit on or off or pauses the countdown

#### Scenario: Intro copy in English

- **GIVEN** the app language is English
- **WHEN** the learner opens S7
- **THEN** the options read "With time limit" and "Without time limit"
- **AND** the start button reads "Start the exam"

### Requirement: Exam question draw

Starting an exam SHALL create a set of exactly 33 distinct questions: 30 drawn from the 300 general questions and
3 drawn from the 10 questions of the Bundesland chosen at the moment of start, each draw uniformly at random
(equal chance for every candidate) and without repeats; the exam SHALL always open at question 1 (requirements
§ 5.1 "Exam start").

Covers: FR-37

#### Scenario: Composition of a drawn exam

- **GIVEN** the chosen Bundesland is Bayern and the dataset (or the synthetic fixture, FR-88) is loaded
- **WHEN** an exam is started
- **THEN** the exam contains exactly 33 question IDs
- **AND** exactly 30 of them are general questions and exactly 3 are Bayern questions
- **AND** no question ID appears twice
- **AND** no question of any other Bundesland is included

#### Scenario: Equal chance over many draws

- **GIVEN** the draw function is run 30,000 times with a seeded uniform random source
- **WHEN** the occurrences of each question are counted
- **THEN** each of the 300 general questions occurs between 2,700 and 3,300 times (expected 3,000)
- **AND** each of the 10 questions of the chosen Bundesland occurs between 8,100 and 9,900 times (expected 9,000)

#### Scenario: Every start draws afresh (derived)

- **GIVEN** the draw takes an injected random source and the chosen Bundesland Bayern
- **WHEN** two exams are started one after the other, the first with seed 1 and the second with seed 2
- **THEN** the random source is called anew for each start (no drawn set is cached or reused)
- **AND** each start draws its set from that start's random values (an identical result is allowed: a valid random draw may repeat)

#### Scenario: Exam always opens at question 1

- **GIVEN** the learner is on S7
- **WHEN** they press "Prüfung starten"
- **THEN** S8 shows the heading "Frage 1 von 33" with keyboard focus on that heading
- **AND** the "Zurück" button is disabled
- **AND** no question is answered (overview count "0/33")

### Requirement: Countdown and five-minute warning

A timed exam SHALL show a visible 60-minute countdown (Klar Countdown, `role="timer"`) in the exam header. At
5:00 left it SHALL switch to the warning style and make exactly one polite screen-reader announcement, with no
per-second announcements (requirements § 5.1 "Time warning"). Remaining time SHALL be measured from the start
time, so a backgrounded tab gains no time.

Covers: FR-38, NFR-23

#### Scenario: Countdown starts at 60:00 and counts down

- **GIVEN** a timed exam has just started
- **WHEN** S8 is shown at 320 × 640 and at 1440 × 900
- **THEN** a visible element with `role="timer"` in the exam header displays "60:00" (or "59:59" after the first second)
- **AND** after the clock advances by 10 minutes it displays "50:00" ± 1 s
- **AND** its accessible name reads "Restzeit" followed by the remaining mm:ss

#### Scenario: Warning at five minutes with one polite announcement

- **GIVEN** a timed exam with 5:02 remaining
- **WHEN** the clock advances past 5:00
- **THEN** the countdown has the warning style (`signal-100` ground, `signal-800` text and border)
- **AND** a polite live region (`aria-live="polite"`) contains "Noch 5 Minuten." exactly once
- **AND** the live region content does not change again for the rest of the exam, including when the learner moves to another question or opens and closes the overview

#### Scenario: No per-second announcements

- **GIVEN** a timed exam with 10:00 remaining
- **WHEN** 60 seconds pass
- **THEN** no polite or assertive live region receives a time announcement during those 60 seconds

#### Scenario: Backgrounded tab does not extend the time

- **GIVEN** a timed exam started at time T
- **WHEN** the page is hidden and timers are throttled, and the page becomes visible again at T + 61 minutes
- **THEN** the exam is treated as timed out and handled per the time-out requirement (no extra time is granted)

### Requirement: No feedback before hand-in

While the exam is running, the app SHALL NOT reveal whether any answer is correct or incorrect: the Klar
AnswerGroup is used without reveal, and no correct/incorrect word, icon, colour or announcement appears on S8,
S8a or S8b.

Covers: FR-39

#### Scenario: Choosing an option shows only the selection

- **GIVEN** a running exam on S8 with question content marked `lang="de"`
- **WHEN** the learner selects an option, including the correct one and an incorrect one on two different questions
- **THEN** the selected option is shown as selected (`aria-checked="true"`) only
- **AND** no element shows "Richtig", "Falsch", "Nicht ganz" or "Richtig ist", and no option is styled as correct or wrong
- **AND** no live region announces correctness

#### Scenario: Overview tiles do not reveal correctness

- **GIVEN** a running exam with 10 answered questions, some answered correctly and some incorrectly
- **WHEN** the learner opens the overview (Design: S8a)
- **THEN** all 10 answered tiles look identical (ink fill with check) regardless of correctness

### Requirement: Free navigation and changeable answers

During the exam the learner SHALL be able to move freely between the 33 questions in any order (Zurück, Weiter,
and the overview tiles), change any answer, and leave questions unanswered until hand-in; the drawn order and all
given answers SHALL be kept while moving.

Covers: FR-40

#### Scenario: Zurück and Weiter move one question

- **GIVEN** a running exam on "Frage 5 von 33"
- **WHEN** the learner presses "Weiter" and then "Zurück"
- **THEN** the heading reads "Frage 6 von 33" and then "Frage 5 von 33"
- **AND** focus moves to the heading after each move

#### Scenario: Last question offers hand-in instead of Weiter

- **GIVEN** a running exam
- **WHEN** the learner is on "Frage 33 von 33"
- **THEN** the bottom bar shows "Zurück" and "Prüfung abgeben" and no "Weiter" button

#### Scenario: Jump to any question from the overview

- **GIVEN** a running exam on question 3 at viewport 375 × 760
- **WHEN** the learner opens "Übersicht" and activates the tile "Frage 27, offen"
- **THEN** the sheet closes and S8 shows "Frage 27 von 33"

#### Scenario: Changing an answer keeps only the latest choice

- **GIVEN** the learner chose option A on question 4
- **WHEN** they move to question 10, return to question 4 and choose option C
- **THEN** question 4 shows option C selected and option A not selected
- **AND** the overview count is unchanged by the change (question 4 still counts once as answered)

#### Scenario: Skipped questions stay unanswered

- **GIVEN** a running exam
- **WHEN** the learner presses "Weiter" from question 1 to question 33 without choosing any option
- **THEN** all 33 questions are open and the overview count reads "0/33"
- **AND** "Prüfung abgeben" is still available

### Requirement: Answered and open overview

The exam SHALL show which of the 33 questions are answered and which are open, through an answered count in the
header and the Klar QuestionNavigator (answered = ink fill + check, open = outline, current = yellow ring, with a
legend; not colour alone). Below 1024 px the navigator SHALL open in a bottom sheet (Design: S8a) from the
"Übersicht" button; from 1024 px it SHALL be a side panel beside the question.

Covers: FR-41

#### Scenario: Tile names and current marker

- **GIVEN** a running exam where questions 1 and 2 are answered and question 3 is current
- **WHEN** the navigator is rendered
- **THEN** it contains exactly 33 tile buttons (target size per NFR-25, owned by practice-session)
- **AND** tile 1 has the accessible name "Frage 1, beantwortet" and tile 4 "Frage 4, offen"
- **AND** tile 3 has `aria-current="step"` and no other tile does
- **AND** the header overview button shows "2/33"
- **AND** the header ProgressBar has value 2 of max 33 and the value text "2 von 33 beantwortet"

#### Scenario: Sheet below 1024 px

- **GIVEN** a running exam at viewport 768 × 1024
- **WHEN** the learner activates "Übersicht"
- **THEN** a dialog with `role="dialog"`, `aria-modal="true"` and title "Übersicht" opens anchored to the bottom
- **AND** it contains the navigator, its legend and a "Prüfung abgeben" button
- **AND** Escape closes it and focus returns to the "Übersicht" button

#### Scenario: Side panel from 1024 px

- **GIVEN** a running exam at viewport 1024 × 768
- **WHEN** S8 is rendered
- **THEN** the navigator is visible beside the question without opening anything
- **AND** the "Übersicht" header button is not displayed

### Requirement: Hand-in confirmation

Handing in SHALL ask for confirmation in a dialog (Design: S8b) that states how many questions are still
unanswered and that they count as wrong, or that all 33 are answered; the safe action "Weiter bearbeiten" SHALL
take initial focus. Hand-in is reachable from "Prüfung abgeben" on question 33 and in the overview.

Covers: FR-42

#### Scenario: Dialog states the open count, pluralised

- **GIVEN** a running exam with 30 answered questions
- **WHEN** the learner presses "Prüfung abgeben"
- **THEN** a dialog titled "Prüfung abgeben?" opens with the text "3 Fragen sind noch nicht beantwortet. Sie zählen als falsch."
- **AND** its buttons are "Abgeben" and "Weiter bearbeiten", with focus on "Weiter bearbeiten"

#### Scenario: Singular and all-answered wording

- **GIVEN** a running exam with 32 answered questions
- **WHEN** the learner opens the submit dialog
- **THEN** it reads "1 Frage ist noch nicht beantwortet. Sie zählt als falsch." (singular verb; the prototype's "Sie zählen" is a copy error, fixed in the product)
- **AND** with all 33 answered the dialog instead reads "Du hast alle 33 Fragen beantwortet."

#### Scenario: Cancel returns to the exam unchanged

- **GIVEN** the submit dialog is open from question 33
- **WHEN** the learner presses "Weiter bearbeiten" or Escape
- **THEN** the dialog closes, S8 still shows "Frage 33 von 33" with all answers kept, and the countdown keeps running
- **AND** no score is computed and no question status changes

#### Scenario: Confirm scores the exam once

- **GIVEN** an exam entered from S7 in which 20 questions are answered and 13 are open, and the submit dialog is open
- **WHEN** the learner presses "Abgeben"
- **THEN** the result screen (Design: S9) is shown without the time-out banner
- **AND** each of the 20 answered questions has its status written exactly once and the 13 open questions keep their previous status, per FR-53 (owned by learning-progress)

#### Scenario: Browser Back after hand-in

- **GIVEN** the learner handed in an exam entered from S7 and S9 is shown
- **WHEN** they press the browser Back button
- **THEN** S7 "Prüfung simulieren" is shown, with no leave dialog and no S8 question screen
- **AND** no question status changes compared with the moment S9 was first shown

### Requirement: Time-out ends and scores the exam

When the countdown reaches 0:00, the exam SHALL end and be scored automatically without a dialog: given answers
are kept and scored, unanswered questions count as incorrect, and any open sheet or dialog closes (FR-45 wins,
requirements § 5.1 "Dialog at 0:00"). The result SHALL be labelled "time ran out" (§ 5.1 "Time-out result").
Status effects follow FR-53 (owned by learning-progress).

Covers: FR-45

#### Scenario: Time-out after five answers (F-8 acceptance)

- **GIVEN** all 33 drawn questions have the status "not answered yet" and the learner answered questions 1 to 5 of a timed exam (3 correctly, 2 incorrectly) and left 28 open
- **WHEN** the countdown reaches 0:00
- **THEN** S9 opens without any confirmation dialog and shows the warning banner "Die Zeit ist abgelaufen. Deine Antworten wurden automatisch abgegeben; offene Fragen zählen als falsch."
- **AND** the score reads "3 von 33 richtig", i.e. the 28 unanswered questions count as wrong
- **AND** the review shows 5 rows with the learner's answer and 28 rows with "Nicht beantwortet"
- **AND** exactly 5 question statuses change (3 to "latest answer correct", 2 to "latest answer incorrect"), per FR-53 (owned by learning-progress)
- **AND** the 28 unanswered questions keep the status "not answered yet" and none of them enters the mistakes list

#### Scenario: Open submit dialog at 0:00

- **GIVEN** a timed exam with 0:03 remaining and the submit dialog "Prüfung abgeben?" open
- **WHEN** the countdown reaches 0:00
- **THEN** the dialog closes, the exam is scored and S9 shows the time-out banner

#### Scenario: Open leave dialog at 0:00

- **GIVEN** a timed exam with 0:03 remaining and the leave dialog "Prüfung verlassen?" open
- **WHEN** the countdown reaches 0:00
- **THEN** the dialog closes, the exam is scored (not discarded) and S9 shows the time-out banner

#### Scenario: Open overview sheet at 0:00

- **GIVEN** a timed exam at 375 × 760 with 0:03 remaining and the "Übersicht" sheet open
- **WHEN** the countdown reaches 0:00
- **THEN** the sheet closes and S9 shows the time-out banner

#### Scenario: Time-out with no answers

- **GIVEN** a timed exam in which no question was answered
- **WHEN** the countdown reaches 0:00
- **THEN** S9 shows "0 von 33 richtig" with "Nicht bestanden" for both tests
- **AND** no question status changes

#### Scenario: Hand-in racing the time-out scores once (derived)

- **GIVEN** a controlled clock, a timed exam with 0:00.5 remaining, 5 given answers and the submit dialog open
- **WHEN** the learner activates "Abgeben" and the clock is advanced by 1 second before the next timer tick is processed
- **THEN** exactly one S9 result is produced (one scoring call)
- **AND** each of the 5 given answers writes its question status exactly once (5 status writes in total)

### Requirement: Leaving a running exam

The learner SHALL be able to abandon a running exam only after confirmation: the close button and the browser
Back button (F-6), the only ways out of the focus-mode exam screen, SHALL open the leave dialog (Design: S8c). Cancelling
SHALL keep the exam on the same question; confirming SHALL discard the exam without scoring and without any
question-status change.

Covers: FR-47

#### Scenario: Close button opens the leave dialog

- **GIVEN** a running exam on question 7 with 4 answers given
- **WHEN** the learner activates the close button "Prüfung verlassen"
- **THEN** a dialog with `role="dialog"`, `aria-modal="true"` and title "Prüfung verlassen?" opens
- **AND** its body reads "Die Prüfung wird nicht bewertet und nicht gespeichert. Dein Fortschritt ändert sich nicht."
- **AND** its actions are "Prüfung verlassen" (danger style) and "Weiter bearbeiten", with focus on "Weiter bearbeiten"

#### Scenario: Browser Back opens the leave dialog

- **GIVEN** a running exam entered from S7
- **WHEN** the learner presses the browser Back button
- **THEN** the leave dialog "Prüfung verlassen?" opens and S8 remains underneath (the exam is not left yet)

#### Scenario: Cancel keeps the same question

- **GIVEN** the leave dialog is open over "Frage 7 von 33"
- **WHEN** the learner presses "Weiter bearbeiten" or Escape
- **THEN** the dialog closes and S8 shows "Frage 7 von 33" with the 4 answers kept
- **AND** the countdown has kept running and was not reset or paused

#### Scenario: Confirm discards without scoring

- **GIVEN** the leave dialog is open in an exam with 4 answers given, and the stored question statuses are recorded
- **WHEN** the learner presses "Prüfung verlassen"
- **THEN** the app shows Start when the dialog was opened by the close button, or S7 "Prüfung simulieren" when it was opened by browser Back from an exam entered from S7
- **AND** no result screen is shown
- **AND** the stored question statuses and the mistakes list are identical to before the exam
- **AND** returning to the exam route (browser Forward or typing the exam path) shows Start, not the abandoned exam

#### Scenario: Leave dialog copy in Russian UI

- **GIVEN** the app language is Russian and a running exam
- **WHEN** the leave dialog opens
- **THEN** its title, body and both buttons are in Russian and the question behind it stays German with `lang="de"`

### Requirement: Unfinished exam is never persisted

A running exam SHALL exist only in memory: nothing about it (drawn questions, answers, remaining time) is written
to device storage, and reloading or closing the page during an exam SHALL discard it without any prompt (A-28),
without scoring and without changing any question status. The exam-run and result routes SHALL never restore a
previous exam.

Covers: FR-81

#### Scenario: Reload discards without prompt

- **GIVEN** a running exam with 6 answers given, and the stored question statuses are recorded
- **WHEN** the learner reloads the page
- **THEN** no `beforeunload` prompt is shown (no `beforeunload` handler is registered by the exam)
- **AND** the app shows Start, no countdown is present, and no result was produced
- **AND** the stored question statuses are identical to before the exam

#### Scenario: Storage never contains the running exam

- **GIVEN** a running exam with answers given on several questions
- **WHEN** every key and value of `localStorage` and `sessionStorage` is read
- **THEN** no stored value contains an exam field: no drawn question list, no exam answer list, no timer or remaining time, and no result (stored shape per FR-59, owned by learning-progress)

#### Scenario: Opening the exam path directly

- **GIVEN** no exam is running (fresh tab)
- **WHEN** the learner opens the exam question path or the exam result path directly
- **THEN** the app shows Start (for the result path: derived from FR-50 being Future)

#### Scenario: Reload on the result screen

- **GIVEN** the learner is on S9 after a scored exam
- **WHEN** they reload the page
- **THEN** the app shows Start (derived from FR-50 being Future: the result is not kept)
- **AND** the statuses written at hand-in remain stored

### Requirement: Result score and pass thresholds

The result screen (Design: S9) SHALL show the number of correct answers out of 33, a timed/untimed badge (the
untimed label per FR-44), and both pass thresholds with Bestanden / Nicht bestanden for each, as icon plus word:
the "Leben in Deutschland" test is passed at 15 or more, the Einbürgerungstest at 17 or more. Official names stay
German in every UI language. The "time ran out" result label is specified under FR-45 (§ 5.1, "Time-out ends
and scores the exam").

Covers: FR-48, FR-44

#### Scenario: Threshold boundaries

- **GIVEN** exams scored with 14, 15, 16, 17 and 33 correct answers
- **WHEN** S9 is shown for each
- **THEN** 14 shows "Nicht bestanden" for both tests
- **AND** 15 and 16 show "Bestanden" for Test „Leben in Deutschland“ and "Nicht bestanden" for Einbürgerungstest
- **AND** 17 and 33 show "Bestanden" for both tests
- **AND** each pass row shows its rule, "Bestanden ab 15 richtigen Antworten" and "Bestanden ab 17 richtigen Antworten"

#### Scenario: Score and badge for a timed hand-in

- **GIVEN** a timed exam handed in with 24 correct answers before time ran out
- **WHEN** S9 is shown
- **THEN** the score card reads "24 von 33 richtig"
- **AND** the badge reads "Mit Zeitlimit (60 Minuten)"
- **AND** no time-out banner is shown

#### Scenario: Untimed result is labelled

- **GIVEN** an exam started with "Ohne Zeitlimit"
- **WHEN** it is handed in
- **THEN** the S9 badge reads "Ohne Zeitlimit" (English UI: "Without time limit")

#### Scenario: Pass rows are not colour alone

- **GIVEN** S9 for a score of 16
- **WHEN** the pass rows are rendered
- **THEN** the "Leben in Deutschland" row has a check icon and the word "Bestanden"
- **AND** the Einbürgerungstest row has an x icon and the words "Nicht bestanden"

#### Scenario: Result actions

- **GIVEN** S9 is shown
- **WHEN** the learner presses "Neue Prüfung"
- **THEN** S7 opens with "Mit Zeitlimit" preselected
- **AND** pressing "Zur Startseite" instead opens Start

### Requirement: Result review of all 33 questions

The result screen SHALL list all 33 exam questions in exam order under "Alle Fragen", each with its position
("Frage n von 33"), catalogue number, a status word with icon ("Richtig", "Falsch" or "Nicht beantwortet"), the
question text (`lang="de"`), the learner's answer ("Deine Antwort", letter and text) or "Nicht beantwortet", and
the correct answer ("Richtige Antwort", letter and text) whenever the learner's answer is wrong or missing.

Covers: FR-49

#### Scenario: Review rows for correct, wrong and unanswered

- **GIVEN** an exam handed in where question 1 was answered correctly, question 2 incorrectly and question 3 not at all
- **WHEN** S9 is shown
- **THEN** the list "Alle Fragen" has exactly 33 rows in the exam's order
- **AND** row 1 shows "Richtig" and "Deine Antwort" with the chosen letter and text, and no "Richtige Antwort" line
- **AND** row 2 shows "Falsch", "Deine Antwort" with the chosen option and "Richtige Antwort" with the correct letter and text
- **AND** row 3 shows "Nicht beantwortet" as status and as "Deine Antwort", and "Richtige Antwort" with the correct letter and text

#### Scenario: Exam content in the review stays German

- **GIVEN** the app language is English
- **WHEN** S9 is shown
- **THEN** status words and labels are English ("Your answer", "Correct answer", "Not answered")
- **AND** question texts and quoted answer options carry `lang="de"` and are German

#### Scenario: Progress note after a scored exam

- **GIVEN** S9 after a hand-in or a time-out in which at least one answer was given
- **WHEN** the score card is rendered
- **THEN** it shows the note "Deine Antworten aus dieser Prüfung sind in deinen Fortschritt eingeflossen."

#### Scenario: No progress note after a hand-in with zero answers

- **GIVEN** a learner hands in an exam ("Abgeben" in S8b) with all 33 questions unanswered
- **WHEN** S9 is shown
- **THEN** "0 von 33 richtig" is shown and the progress note "Deine Antworten aus dieser Prüfung sind in deinen Fortschritt eingeflossen." is absent, consistent with the zero-answer time-out (owner 2026-12-01)
- **AND** no question status changed (see FR-53, owned by learning-progress)

#### Scenario: No progress note after a time-out with zero answers (owner 2026-12-01)

- **GIVEN** a timed exam in which no question was answered
- **WHEN** the countdown reaches 0:00 and S9 is shown
- **THEN** the time-out notice and "0 von 33 richtig" are shown, but the progress note "Deine Antworten aus dieser Prüfung sind in deinen Fortschritt eingeflossen." is absent
- **AND** no question status changed (see FR-53, owned by learning-progress)
