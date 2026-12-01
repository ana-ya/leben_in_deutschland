# practice-modes Specification

## Purpose

Defines which practice sets exist and where each one starts: "Practice all questions" over the 310 relevant
questions with resume and restart (Design: S2 Start), topic practice over the four topics with resume and the
completed-topic restart (Design: S3 Topics), and "Repeat mistakes" over the derived mistakes list with its count
and empty state (Design: S2, S6 No mistakes, S10 Progress), plus the mode-specific parts of the set-complete state
(Design: S5). The learning mode inside a set and the generic S5 content (titles, session summary,
remaining-mistakes line, "Zur Startseite") are owned by practice-session (FR-16 to FR-23); status recording and
storage by learning-progress (FR-52, FR-53, FR-56, FR-59). Text assertions normalise whitespace: design strings
use U+00A0 between numbers and nouns ("Frage 12 von 310"). Out of scope: any stored restart or session position
(FR-27 note F-1), user-defined or shuffled sets, random option order, prototype-only controls and the
prototype's hash routes, which are design reference only.

## Requirements

### Requirement: Relevant question set for "Practice all questions"

The "Practice all questions" set SHALL contain exactly the relevant questions: the 300 general questions plus the
10 questions of the chosen Bundesland, 310 in total, and no question of any other Bundesland (FR-24). Status
values are "not answered yet", "latest answer correct" and "latest answer incorrect" (see FR-52, owned by
learning-progress).

Covers: FR-24

#### Scenario: Set contains 300 general plus 10 Bundesland questions

- **GIVEN** the learner has chosen the Bundesland "Bayern"
- **WHEN** the "Practice all questions" set is built
- **THEN** it contains exactly 310 questions
- **AND** 300 of them are general questions and 10 are the Bayern questions
- **AND** it contains no question of any of the other 15 Bundesländer

#### Scenario: Practice position counts out of 310 (Design: S4)

- **GIVEN** a learner with the Bundesland "Berlin" and no answered questions
- **WHEN** the learner presses "Mit Frage 1 beginnen" on the Start screen (Design: S2)
- **THEN** the practice page heading reads "Frage 1 von 310"

#### Scenario: Start card shows answered count out of 310 (Design: S2)

- **GIVEN** a learner with 12 of the 310 relevant questions answered
- **WHEN** the Start screen is shown in German
- **THEN** the "Alle Fragen" card reads "12 von 310 beantwortet" and its progress bar has value 12 of maximum 310

#### Scenario: Statuses of another Bundesland do not count (derived)

- **GIVEN** stored statuses for 3 general questions and 4 questions of "Berlin", and the chosen Bundesland is "Bayern" (retention across a change: see FR-56, owned by learning-progress)
- **WHEN** the Start screen is shown in German
- **THEN** the "Alle Fragen" card reads "3 von 310 beantwortet"

### Requirement: Catalogue order for practice sets

"Practice all questions" SHALL present questions in catalogue order — general questions 1 to 300, then the
chosen Bundesland's questions 1 to 10 — and every practice set SHALL keep the four answer options in catalogue
order (FR-25). Topic sets SHALL use the same catalogue order restricted to the topic (FR-29).

Covers: FR-25, FR-29

#### Scenario: General questions precede Bundesland questions

- **GIVEN** a learner with no answered questions
- **WHEN** the "Practice all questions" set is built
- **THEN** positions 1 to 300 hold general questions 1 to 300 in ascending catalogue number
- **AND** positions 301 to 310 hold the chosen Bundesland's questions 1 to 10 in ascending catalogue number

#### Scenario: Answer options keep catalogue order

- **GIVEN** general question 1 with options A, B, C, D in catalogue order
- **WHEN** it is shown in "Practice all questions", in its topic set and in a "Repeat mistakes" set, and again after a reload
- **THEN** the four options appear as A, B, C, D every time

#### Scenario: Topic set in catalogue order

- **GIVEN** the topic "Geschichte und Verantwortung"
- **WHEN** its practice set is built
- **THEN** it contains only that topic's relevant questions, ordered by ascending catalogue number

### Requirement: Resume "Practice all questions" at the first unanswered question

Entering "Practice all questions" SHALL open the first relevant question in catalogue order whose status is "not
answered yet" (FR-26). The Start card (Design: S2) SHALL label this action "Mit Frage 1 beginnen" when nothing is
answered and "Weiter bei Frage N" otherwise (N = position in the 310-question set). When all 310 are answered,
the card and an entry into the set SHALL show the all-answered state with "Von vorn beginnen".

Covers: FR-26

#### Scenario: New learner starts at question 1 (Design: S2)

- **GIVEN** a learner with no answered questions
- **WHEN** the Start screen is shown in German
- **THEN** the "Alle Fragen" card offers "Mit Frage 1 beginnen"
- **AND** it offers no "Von vorn beginnen" button

#### Scenario: Resume after answered questions

- **GIVEN** positions 1 to 5 of the set are answered and position 6 is "not answered yet"
- **WHEN** the Start screen is shown in German
- **THEN** the card offers "Weiter bei Frage 6" and a secondary "Von vorn beginnen"
- **AND** pressing "Weiter bei Frage 6" opens the practice heading "Frage 6 von 310"

#### Scenario: Resume skips over a gap to the first unanswered question

- **GIVEN** positions 1, 2 and 4 are answered and position 3 is "not answered yet"
- **WHEN** the learner enters "Practice all questions" from the Start card
- **THEN** the practice heading reads "Frage 3 von 310"

#### Scenario: Only the last Bundesland question is open (boundary)

- **GIVEN** positions 1 to 309 are answered and position 310 is "not answered yet"
- **WHEN** the Start screen is shown in German
- **THEN** the card offers "Weiter bei Frage 310"

#### Scenario: An incorrect answer counts as answered for resume

- **GIVEN** position 1 has status "latest answer incorrect" and position 2 is "not answered yet"
- **WHEN** the learner enters "Practice all questions" from the Start card
- **THEN** the practice heading reads "Frage 2 von 310"

#### Scenario: All 310 answered on the Start card (Design: S2)

- **GIVEN** all 310 relevant questions have status "latest answer correct" or "latest answer incorrect"
- **WHEN** the Start screen is shown in German
- **THEN** the card shows "Alle 310 Fragen beantwortet. Du kannst von vorn beginnen oder deine Fehler wiederholen."
- **AND** "Von vorn beginnen" is the primary button and no button with "Weiter bei Frage" is shown

#### Scenario: Entering the set when all 310 are answered (Design: S6 to S5)

- **GIVEN** all 310 relevant questions have status "latest answer correct", so the mistakes list is empty
- **WHEN** the mistakes practice set is opened, the No mistakes screen (Design: S6) appears, and the learner presses "Alle Fragen üben"
- **THEN** no practice question is shown and the set-complete state (Design: S5) shows "Alle 310 Fragen beantwortet. Du kannst von vorn beginnen oder deine Fehler wiederholen."
- **AND** it offers a secondary "Von vorn beginnen" button that opens "Frage 1 von 310"

### Requirement: Restart "Practice all questions" without storing a restart position

"Von vorn beginnen" SHALL open position 1 of the 310-question set without a confirmation dialog, SHALL NOT clear
or change any stored status, and SHALL NOT persist any restart position; each new checked answer replaces only
that question's status (FR-27, F-1). After the learner leaves a restarted run, re-entry SHALL follow FR-26.

Covers: FR-27

#### Scenario: Restart opens question 1 and keeps statuses

- **GIVEN** positions 1 to 5 are answered, 1 to 3 "latest answer correct" and 4 to 5 "latest answer incorrect"
- **WHEN** the learner presses "Von vorn beginnen"
- **THEN** no dialog opens and the practice heading reads "Frage 1 von 310"
- **AND** positions 1 to 3 are still "latest answer correct" and 4 to 5 still "latest answer incorrect"

#### Scenario: Restart, answer 2, leave, re-enter (F-1 acceptance)

- **GIVEN** positions 1 to 5 are answered and position 6 is "not answered yet"
- **WHEN** the learner presses "Von vorn beginnen", checks answers to positions 1 and 2, presses "Üben beenden" and returns to Start
- **THEN** the "Alle Fragen" card offers "Weiter bei Frage 6" and "Von vorn beginnen"
- **AND** browser storage contains no restart position and no session position

#### Scenario: New answer during a restart replaces only that question's status

- **GIVEN** position 1 has status "latest answer incorrect" and position 2 has "latest answer correct"
- **WHEN** the learner restarts and answers position 1 correctly
- **THEN** position 1 becomes "latest answer correct" and position 2 stays "latest answer correct"
- **AND** no other question's status differs from before the restart

#### Scenario: Reload during a restarted run

- **GIVEN** the learner restarted and is on "Frage 2 von 310", with positions 1 to 5 answered before the restart
- **WHEN** the page is reloaded and the learner enters "Practice all questions" from the Start card
- **THEN** the practice heading reads "Frage 6 von 310"

### Requirement: Topic overview with four localized topics and counts

The topic overview (Design: S3) SHALL list exactly four topics — "Leben in der Demokratie", "Geschichte und
Verantwortung", "Mensch und Gesellschaft" and "Bundesland" — each with its name in the app language and its
relevant question count (FR-28). The name of the chosen Bundesland itself SHALL stay German in every app
language (F-4; see NFR-27, owned by question-catalogue).

Covers: FR-28

#### Scenario: Four topics with counts in German (Design: S3)

- **GIVEN** a learner with the Bundesland "Bayern" and the app language German
- **WHEN** the Topics screen is shown
- **THEN** exactly four topic cards are shown, titled "Leben in der Demokratie", "Geschichte und Verantwortung", "Mensch und Gesellschaft" and "Bundesland: Bayern"
- **AND** each card shows a question-count badge, the "Bundesland" card showing "10 Fragen"
- **AND** the counts of the three general topics sum to 300

#### Scenario: Topic names follow the app language

- **GIVEN** the app language is English and the Bundesland is "Baden-Württemberg"
- **WHEN** the Topics screen is shown
- **THEN** the cards are titled "Life in a democracy", "History and responsibility", "People and society" and "Federal state: Baden-Württemberg"

#### Scenario: Russian topic names keep the German Bundesland name

- **GIVEN** the app language is Russian and the Bundesland is "Bayern"
- **WHEN** the Topics screen is shown
- **THEN** the cards are titled "Жизнь в демократии", "История и ответственность", "Человек и общество" and "Федеральная земля: Bayern"

#### Scenario: Topic badges on Start (Design: S2)

- **GIVEN** the Bundesland is "Hamburg" and the app language is German
- **WHEN** the Start screen is shown
- **THEN** the "Nach Themen üben" card shows four badges "Leben in der Demokratie", "Geschichte und Verantwortung", "Mensch und Gesellschaft" and "Hamburg" and links to the Topics screen

### Requirement: Topic practice set and Bundesland topic

Choosing a topic SHALL start a practice set that contains only that topic's relevant questions in catalogue
order, run in the learning mode (see FR-16 to FR-23, owned by practice-session) (FR-29). The "Bundesland" topic
SHALL contain exactly the 10 questions of the chosen Bundesland (FR-30).

Covers: FR-29, FR-30

#### Scenario: Topic set contains only that topic

- **GIVEN** the topic "Mensch und Gesellschaft" has K relevant questions and none is answered
- **WHEN** the learner presses "Üben" on that card
- **THEN** the practice heading reads "Frage 1 von K"
- **AND** every question in the set belongs to "Mensch und Gesellschaft"

#### Scenario: Bundesland topic has exactly 10 questions of the chosen Land

- **GIVEN** the chosen Bundesland is "Sachsen"
- **WHEN** the "Bundesland" topic set is built
- **THEN** it contains exactly 10 questions, Sachsen questions 1 to 10 in catalogue order
- **AND** no general question and no question of another Bundesland

#### Scenario: Bundesland topic follows a Bundesland change

- **GIVEN** the Bundesland is changed from "Bayern" to "Berlin" in Settings
- **WHEN** the "Bundesland" topic set is built
- **THEN** it contains exactly the 10 Berlin questions and the card is titled "Bundesland: Berlin"

### Requirement: Resume a topic at its first unanswered question

Pressing "Üben" on a topic that has at least one question "not answered yet" SHALL open the topic's first
question in catalogue order with that status (FR-31). The "Üben" button's accessible name SHALL include the
topic name.

Covers: FR-31

#### Scenario: Topic resumes at its first open question

- **GIVEN** the first 4 questions of "Leben in der Demokratie" are answered and its 5th is "not answered yet"
- **WHEN** the learner presses "Üben" on that card
- **THEN** the practice heading reads "Frage 5 von K", where K is the topic's question count

#### Scenario: Topic with open questions shows "Üben" only (Design: S3)

- **GIVEN** the topic "Leben in der Demokratie" has at least one question "not answered yet"
- **WHEN** the Topics screen is shown in German
- **THEN** the card shows a button whose accessible name starts with "Üben" and contains "Leben in der Demokratie"
- **AND** the card shows neither the text "Alle Fragen beantwortet" nor a "Von vorn üben" button

#### Scenario: Answers given in another mode count for topic resume

- **GIVEN** the first 2 questions of "Geschichte und Verantwortung" were answered in "Practice all questions" and its 3rd is "not answered yet"
- **WHEN** the learner presses "Üben" on "Geschichte und Verantwortung"
- **THEN** the practice heading reads "Frage 3 von K", where K is the topic's question count

### Requirement: Practise a completed topic again from the start

When every relevant question of a topic is answered, the topic card (Design: S3) and the topic-complete state
(Design: S5) SHALL offer "Von vorn üben" instead of "Üben" (FR-90, F-2). It SHALL open the topic's first
question in catalogue order without clearing any status; each new checked answer replaces only that question's
status (see FR-53, owned by learning-progress). Topics with open questions SHALL keep FR-31 behaviour.

Covers: FR-90

#### Scenario: Completed topic shows "Von vorn üben" (prototype check 19)

- **GIVEN** every question of "Geschichte und Verantwortung" is answered, some correct and some incorrect
- **WHEN** the Topics screen is shown in German
- **THEN** exactly one button has an accessible name matching "Von vorn üben" followed by "Geschichte und Verantwortung"
- **AND** the card shows the text "Alle Fragen beantwortet"
- **AND** the card has no button whose accessible name starts with "Üben"

#### Scenario: Restart opens the first question with statuses unchanged (prototype check 20)

- **GIVEN** every question of "Geschichte und Verantwortung" is answered, every third one "latest answer incorrect" and the rest "latest answer correct"
- **WHEN** the learner presses "Von vorn üben" on that card
- **THEN** the practice screen opens at the topic's first question in catalogue order ("Frage 1 von K")
- **AND** every question's status is identical to before the press

#### Scenario: New answer replaces only that question's status (prototype check 21)

- **GIVEN** the learner restarted the completed topic "Geschichte und Verantwortung" and the topic's first question has status "latest answer incorrect"
- **WHEN** the learner selects the correct option and presses "Antwort prüfen"
- **THEN** exactly one status differs from before the restart: that question, now "latest answer correct"

#### Scenario: Topics with open questions still show "Üben" (prototype check 22)

- **GIVEN** "Geschichte und Verantwortung" is fully answered and "Leben in der Demokratie" has open questions
- **WHEN** the Topics screen is shown after a restarted "Geschichte und Verantwortung" run
- **THEN** exactly one button's accessible name starts with "Üben" and contains "Leben in der Demokratie"

#### Scenario: Topic-complete state offers restart (Design: S5)

- **GIVEN** the learner checks the answer to the last open question of "Mensch und Gesellschaft" and finishes the set
- **WHEN** the set-complete state is shown in German
- **THEN** it shows a "Von vorn üben" button and the note "Wenn du von vorn übst, bleiben deine bisherigen Ergebnisse gespeichert, bis du die Frage neu beantwortest."

### Requirement: Mistakes list is derived from status

The mistakes list SHALL be computed from question status and SHALL NOT be stored separately: it contains every
relevant question whose status is "latest answer incorrect", from practice or a scored exam (FR-32). A question
SHALL leave the list as soon as it is answered correctly in any mode (FR-34). Unanswered exam questions do not
change status and so do not enter the list (see FR-53, owned by learning-progress).

Covers: FR-32, FR-34

#### Scenario: List equals the questions with latest answer incorrect

- **GIVEN** general questions 1, 2 and 3 have "latest answer incorrect" and question 4 "latest answer correct"
- **WHEN** the mistakes list is computed
- **THEN** it contains exactly questions 1, 2 and 3

#### Scenario: No separate mistakes record in storage

- **GIVEN** the learner has 3 questions in the mistakes list
- **WHEN** browser storage is inspected
- **THEN** it contains no mistakes-list field or key

#### Scenario: Wrong exam answer enters the list

- **GIVEN** a general question had status "latest answer correct"
- **WHEN** the learner answers it incorrectly in a scored exam and the exam is submitted
- **THEN** that question is in the mistakes list

#### Scenario: Correct answer in any mode removes it

- **GIVEN** general question 1 is in the mistakes list
- **WHEN** the learner answers it correctly in topic practice, "Practice all questions", "Repeat mistakes" or a scored exam
- **THEN** question 1 is no longer in the mistakes list and the mistakes count decreases by 1

#### Scenario: Mistakes of another Bundesland are not listed

- **GIVEN** a Berlin question has status "latest answer incorrect" and the chosen Bundesland is "Bayern"
- **WHEN** the mistakes list is computed
- **THEN** the Berlin question is not in the list

### Requirement: "Repeat mistakes" practice set

"Fehler wiederholen" SHALL start a practice set containing only the questions in the mistakes list, in catalogue
order (derived from the design prototype), in the learning mode (see FR-16 to FR-23, owned by practice-session)
(FR-33). The set SHALL be fixed when it starts: a question answered correctly leaves the list at once (FR-34) but
stays in the running set until it ends.

Covers: FR-33, FR-34

#### Scenario: Set contains only the mistakes (prototype check 1)

- **GIVEN** exactly 3 questions have status "latest answer incorrect"
- **WHEN** the learner presses "Fehler wiederholen" on Start
- **THEN** the practice heading reads "Frage 1 von 3"

#### Scenario: Mistakes set in catalogue order (derived from design)

- **GIVEN** general question 7, the chosen Bundesland's question 5 and general question 2 were answered incorrectly, in that order
- **WHEN** the learner presses "Fehler wiederholen"
- **THEN** the set shows general question 2, then general question 7, then Bundesland question 5

#### Scenario: Set stays fixed during the session

- **GIVEN** a "Repeat mistakes" set of 3 questions has started
- **WHEN** the learner answers the first question correctly and presses "Weiter"
- **THEN** the heading reads "Frage 2 von 3"
- **AND** the first question's status is already "latest answer correct"

#### Scenario: Next set excludes corrected questions

- **GIVEN** the learner corrected 1 of 3 mistakes and pressed "Üben beenden"
- **WHEN** the Start screen is shown in German
- **THEN** the mistakes card reads "2 Fragen zuletzt falsch beantwortet"
- **AND** a new "Fehler wiederholen" set has heading "Frage 1 von 2"

#### Scenario: Remaining count on completion equals the derived list (Design: S5)

- **GIVEN** a "Repeat mistakes" set of 3 in which the learner answers 1 correctly and 2 incorrectly, and no other question is in the list
- **WHEN** the set ends
- **THEN** the remaining-mistakes number shown is 2 (line wording: see FR-22, owned by practice-session)

#### Scenario: All mistakes corrected (Design: S5)

- **GIVEN** a "Repeat mistakes" set of 2 in which the learner answers both correctly, and no other question is in the list
- **WHEN** the set ends in German
- **THEN** the state shows "Alle Fehler sind jetzt korrigiert." and offers no "Fehler wiederholen" button

### Requirement: Mistakes count on the overview

The Start screen (Design: S2) and the Progress screen (Design: S10) SHALL show how many questions are in the
mistakes list, with the number in digits and the noun pluralised for the app language (FR-35).

Covers: FR-35

#### Scenario: Count on Start in German

- **GIVEN** 1 question is in the mistakes list
- **WHEN** the Start screen is shown in German
- **THEN** the mistakes card reads "1 Frage zuletzt falsch beantwortet" and offers "Fehler wiederholen"

#### Scenario: Count on Progress

- **GIVEN** 29 questions are in the mistakes list
- **WHEN** the Progress screen is shown in German
- **THEN** it reads "29 Fragen in deinen Fehlern" and offers "Fehler wiederholen"

#### Scenario: Russian plural forms

- **GIVEN** the app language is Russian and the mistakes list holds 2 questions
- **WHEN** the Start screen is shown
- **THEN** the mistakes card reads "2 вопроса с последним неверным ответом"

#### Scenario: Count updates after returning

- **GIVEN** the Start screen showed "3 Fragen zuletzt falsch beantwortet"
- **WHEN** the learner corrects 1 of them in any mode and returns to Start
- **THEN** the card reads "2 Fragen zuletzt falsch beantwortet"

### Requirement: Empty mistakes list

When the mistakes list is empty, the app SHALL say there is nothing to repeat and SHALL offer another practice
mode instead of an empty set (FR-36). The message is met on Start (Design: S2) and on the No mistakes screen
(Design: S6), which SHALL be shown when the mistakes practice set is opened with an empty list — the only way to
reach S6 (derived). Progress (Design: S10) SHALL show a count of 0 without "Fehler wiederholen".

Covers: FR-36

#### Scenario: Empty card on Start for a new learner (Design: S2)

- **GIVEN** a learner with no stored statuses
- **WHEN** the Start screen is shown in German
- **THEN** the mistakes card is titled "Keine Fehler" and shows "Gerade gibt es nichts zu wiederholen. Übe weiter mit allen Fragen oder nach Themen."
- **AND** it shows a "Themen ansehen" link to the Topics screen and no "Fehler wiederholen" button

#### Scenario: Empty count on Progress (Design: S10)

- **GIVEN** 20 questions answered, all with status "latest answer correct"
- **WHEN** the Progress screen is shown in German
- **THEN** it reads "0 Fragen in deinen Fehlern" and shows no "Fehler wiederholen" button

#### Scenario: Opening the mistakes set with an empty list shows S6 (derived)

- **GIVEN** the mistakes list is empty
- **WHEN** the mistakes practice set is opened with an empty mistakes list (directly, or from a screen rendered before the last mistake was corrected)
- **THEN** the No mistakes screen (Design: S6) shows the heading "Keine Fehler", the text "Gerade gibt es nichts zu wiederholen. Übe weiter mit allen Fragen oder nach Themen." and the buttons "Alle Fragen üben" and "Nach Themen üben"
- **AND** no practice question is shown

#### Scenario: S6 offers working alternatives

- **GIVEN** the No mistakes screen is shown and position 1 of "Practice all questions" is the first "not answered yet"
- **WHEN** the learner presses "Alle Fragen üben"
- **THEN** the practice heading reads "Frage 1 von 310"
- **AND** pressing "Nach Themen üben" instead opens the Topics screen (Design: S3)
