# learning-progress Specification

## Purpose

Records, for every relevant question, whether it is not answered yet, latest answer correct or latest answer incorrect, and shows those counts overall and per topic on the Progress screen (Design: S10) and in the Start progress summary (Design: S2, Klar StatusBreakdown). It defines the only learner data the app keeps, its exact stored shape (schema version, per-question status, Bundesland, app language), where it lives (this browser on this device), how it is restored, how damaged or unavailable storage is handled, and that it never leaves the device. "Relevant questions" are the 300 general questions plus the 10 questions of the chosen Bundesland, 310 in total (FR-24); the four topics are "Leben in der Demokratie", "Geschichte und Verantwortung", "Mensch und Gesellschaft" and "Bundesland" (FR-28, owned by practice-modes). The mistakes list is a derived view of status (see FR-32, owned by practice-modes). Text assertions normalise whitespace: design strings use U+00A0 between numbers and nouns ("Frage 12 von 310"). Scenarios run on the committed synthetic fixture (FR-88), which has the real structure (300 general questions in 3 topics, 16 × 10 Bundesland questions).
Out of scope: exam history and its view (FR-50, FR-58, Future); the exam-readiness view (FR-57, Future); persisting an unfinished exam (FR-46, Future); storing the catalogue version with the data (FR-63, Future); per-answer history or answer timestamps; server-side storage, accounts or cross-device sync; Klar exploratory patterns (streaks, achievements); the delete-all flow (see FR-61, owned by onboarding-and-settings); the Bundesland selection UI on S11a, its info note and "Abbrechen" (see FR-12, owned by onboarding-and-settings).

## Requirements

### Requirement: Per-question status model
The app SHALL record exactly one status for every relevant question, one of: "not answered yet", "latest answer correct", "latest answer incorrect" (FR-52). A question without a stored entry MUST read as "not answered yet". Only the latest answer SHALL determine the status; no earlier answers are kept.

Covers: FR-52

#### Scenario: Fresh learner has every relevant question not answered yet
- **GIVEN** a first-time learner who has chosen Bundesland Bayern and whose stored `status` map is empty
- **WHEN** S10 is opened
- **THEN** the overall breakdown shows 0 correct, 0 wrong and 310 open

#### Scenario: Only the latest answer counts
- **GIVEN** question G1 is stored as `"incorrect"`
- **WHEN** the learner checks the correct answer to G1 in practice
- **THEN** the stored `status` map holds exactly `"G1": "correct"` for G1 and no other trace of the earlier answer

### Requirement: Status update from practice and scored exams
Every checked practice answer (written when "Antwort prüfen" is pressed, Design: S4) and every answer given in a scored exam SHALL set that question's status to "latest answer correct" or "latest answer incorrect" (FR-53, amended by F-8). Unanswered questions of a scored exam MUST NOT change status or enter the mistakes list. Unchecked selections and abandoned or discarded exams MUST change no status.

Covers: FR-53

#### Scenario: Checked practice answer updates status immediately
- **GIVEN** question G1 has no stored entry and the learner is on S4 practising it
- **WHEN** the learner selects the correct option and presses "Antwort prüfen"
- **THEN** the stored `status` map contains `"G1": "correct"` before the learner presses "Weiter"

#### Scenario: Incorrect practice answer marks the question incorrect
- **GIVEN** question G2 is stored as `"correct"`
- **WHEN** the learner checks a wrong option for G2 in practice
- **THEN** the stored `status` map contains `"G2": "incorrect"`

#### Scenario: Selection without check changes nothing
- **GIVEN** question G3 has no stored entry and the learner is on S4 showing G3
- **WHEN** the learner selects an option and closes the practice set without pressing "Antwort prüfen"
- **THEN** the stored `status` map has no entry for G3

#### Scenario: Scored exam updates only answered questions
- **GIVEN** a learner with an empty `status` map starts a timed exam and answers exactly 5 of the 33 questions
- **WHEN** the countdown reaches 0:00 under a controlled clock and the exam is scored automatically
- **THEN** the `status` map has exactly 5 entries, one per answered exam question, each `"correct"` or `"incorrect"` according to the given answer
- **AND** the other 28 exam questions have no entry and are not in the mistakes list (their scoring as incorrect: see FR-45, owned by exam-simulation)

#### Scenario: Unanswered exam question keeps an earlier status
- **GIVEN** question G4 is stored as `"correct"` and is drawn into an exam
- **WHEN** the learner submits the exam via "Prüfung abgeben" without answering G4
- **THEN** G4 is still stored as `"correct"` and is not in the mistakes list

#### Scenario: Unanswered exam question keeps an earlier incorrect status
- **GIVEN** question G6 is stored as `"incorrect"` and is drawn into an exam
- **WHEN** the learner submits the exam without answering G6
- **THEN** G6 is still stored as `"incorrect"` and stays in the mistakes list

#### Scenario: Exam answers enter the mistakes list
- **GIVEN** question G5 is stored as `"correct"` and is drawn into an exam
- **WHEN** the learner answers G5 wrongly and submits the exam
- **THEN** G5 is stored as `"incorrect"` and appears in the mistakes list

#### Scenario: Abandoned exam changes no status
- **GIVEN** a running exam in which the learner has answered 10 questions
- **WHEN** the learner closes the exam and confirms "Prüfung verlassen" in the dialog (Design: S8c)
- **THEN** the stored `status` map is byte-identical to the map before the exam started

#### Scenario: Reloaded exam changes no status
- **GIVEN** a running exam in which the learner has answered 10 questions
- **WHEN** the learner reloads the page
- **THEN** the stored `status` map is byte-identical to the map before the exam started

### Requirement: Overall progress counts
The Progress screen (Design: S10) SHALL show, for the 310 relevant questions, how many are "not answered yet", "latest answer correct" and "latest answer incorrect" in a full Klar StatusBreakdown, the three numbers adding up to 310 (FR-54). Start (Design: S2) SHALL show the same counts in a compact StatusBreakdown. Each count MUST use icon, word and number, not colour alone.

Covers: FR-54

#### Scenario: Progress screen shows three overall counts
- **GIVEN** a learner with Bundesland Bayern whose relevant questions have 120 `"correct"` and 30 `"incorrect"` entries
- **WHEN** the learner opens the "Fortschritt" tab (Design: S10)
- **THEN** the overall breakdown under "Alle Fragen" shows 120 correct, 30 wrong and 160 open
- **AND** the lead text reads "Deine 310 Fragen: 300 allgemeine und 10 zu deinem Bundesland."

#### Scenario: Start summary matches the Progress screen
- **GIVEN** the same learner as above
- **WHEN** the learner opens Start (Design: S2)
- **THEN** the "Dein Fortschritt" card shows a compact breakdown with 120 correct, 30 wrong and 160 open and the title "150 von 310 beantwortet"
- **AND** activating "Fortschritt ansehen" opens S10

#### Scenario: Empty progress state
- **GIVEN** a learner with no stored entry for any relevant question
- **WHEN** the learner opens S10
- **THEN** the card "Du hast noch keine Fragen beantwortet. Beginne mit allen Fragen oder einem Thema." with the button "Mit Frage 1 beginnen" is shown
- **AND** the overall breakdown shows 0 correct, 0 wrong and 310 open

#### Scenario: All questions answered boundary
- **GIVEN** a learner whose 310 relevant questions are all stored as `"correct"`
- **WHEN** the learner opens S10
- **THEN** the overall breakdown shows 310 correct, 0 wrong and 0 open and the empty-progress card is not shown

#### Scenario: Counts update after practice
- **GIVEN** S10 shows 0 correct, 0 wrong and 310 open
- **WHEN** the learner checks one correct practice answer, closes the set and opens S10 again
- **THEN** S10 shows 1 correct, 0 wrong and 309 open

#### Scenario: Not colour alone
- **GIVEN** S10 with 120 correct, 30 wrong and 160 open
- **WHEN** the overall breakdown is inspected
- **THEN** each of the three counts is rendered with its own icon, its word ("Zuletzt richtig", "Zuletzt falsch", "Noch nicht beantwortet") and its number, and the bar is `aria-hidden`
- **AND** the accessibility scan of S10 follows the app-wide gate (see NFR-18, owned by app-shell)

#### Scenario: Lead follows the app language
- **GIVEN** the app language is English
- **WHEN** the learner opens S10
- **THEN** the lead reads "Your 310 questions: 300 general and 10 about your federal state."

### Requirement: Per-topic progress counts
The Progress screen (Design: S10) SHALL show, under "Nach Themen", one card for each of the four topics with a question-count badge and a compact StatusBreakdown of the same three counts restricted to that topic's relevant questions (FR-55). The Bundesland card MUST count exactly 10 questions, and per status the four topic counts MUST add up to the overall count. Topics (Design: S3) SHALL show the same per-topic counts.

Covers: FR-55

#### Scenario: Four topic breakdowns
- **GIVEN** a learner with Bundesland Berlin
- **WHEN** the learner opens S10 in German
- **THEN** exactly four topic cards are shown, titled "Leben in der Demokratie", "Geschichte und Verantwortung", "Mensch und Gesellschaft" and "Bundesland: Berlin"
- **AND** the Bundesland card badge shows "10 Fragen"
- **AND** topic labels in English and Russian follow FR-28 (owned by practice-modes); the Bundesland name stays "Berlin"

#### Scenario: Topic counts sum to the overall counts
- **GIVEN** the synthetic fixture with Bundesland Berlin, where the three general topics have totals D, H and M (D + H + M = 300)
- **AND** stored entries: 5 "Leben in der Demokratie" questions `"correct"` and 2 `"incorrect"`, 3 "Geschichte und Verantwortung" questions `"correct"`, 1 "Mensch und Gesellschaft" question `"incorrect"`, 4 Berlin questions `"correct"` and 1 `"incorrect"`
- **WHEN** the learner opens S10
- **THEN** the topic cards show 5/2/(D − 7), 3/0/(H − 3), 0/1/(M − 1) and 4/1/5 as correct/wrong/open
- **AND** the overall breakdown shows 12 correct, 4 wrong and 294 open

#### Scenario: Topics screen shows the same counts
- **GIVEN** the stored entries of the previous scenario
- **WHEN** the learner opens Topics (Design: S3)
- **THEN** the compact breakdowns show 5/2/(D − 7), 3/0/(H − 3), 0/1/(M − 1) and 4/1/5 on the four topic cards

### Requirement: Progress after a Bundesland change
After a Bundesland change (see FR-12, owned by onboarding-and-settings), the app SHALL keep the status of every general question and of each Bundesland's questions per Bundesland, and every view (Start, Topics, Progress, practice sets, mistakes list, exam draw) MUST include only the 300 general questions plus the 10 of the current Bundesland (FR-56). Switching back MUST show the earlier Bundesland's statuses again.

Covers: FR-56

#### Scenario: General progress kept and all statuses retained
- **GIVEN** Bundesland Bayern, general question G1 stored `"correct"`, Bayern question BY1 stored `"incorrect"` and Berlin question BE1 stored `"correct"`
- **WHEN** the learner changes the Bundesland to Berlin and saves
- **THEN** the stored entries for G1, BY1 and BE1 are unchanged
- **AND** S10 shows the card "Bundesland: Berlin" with 1 correct, 0 wrong and 9 open

#### Scenario: Previous Bundesland questions leave Progress and the mistakes list
- **GIVEN** the change from Bayern to Berlin above, where BY1 is the only `"incorrect"` entry
- **WHEN** the learner opens S10
- **THEN** the overall breakdown shows 2 correct, 0 wrong and 308 open and the mistakes line shows 0 questions with no "Fehler wiederholen" button

#### Scenario: Practice all excludes the previous Bundesland
- **GIVEN** Bundesland Bayern with all 300 general questions and all 10 Bayern questions stored, and no Berlin entries
- **WHEN** the learner changes the Bundesland to Berlin and opens Start (Design: S2)
- **THEN** the "Alle Fragen" card reads "300 von 310 beantwortet" and offers "Weiter bei Frage 301"
- **AND** pressing it opens "Frage 301 von 310" showing Berlin question 1

#### Scenario: Bundesland topic set uses the current Bundesland
- **GIVEN** the change from Bayern to Berlin in the previous scenario
- **WHEN** the learner opens Topics (Design: S3) and presses "Üben" on "Bundesland: Berlin"
- **THEN** the card showed 0 correct, 0 wrong and 10 open before starting
- **AND** the practice heading reads "Frage 1 von 10" and shows Berlin question 1

#### Scenario: Exam draws only the current Bundesland
- **GIVEN** the current Bundesland is Berlin after a change from Bayern
- **WHEN** the learner starts an exam
- **THEN** its 3 Bundesland questions are all Berlin questions and none is a Bayern question

#### Scenario: Switching back restores the earlier Bundesland's progress
- **GIVEN** the change from Bayern to Berlin in the first scenario of this requirement
- **WHEN** the learner changes the Bundesland back to Bayern
- **THEN** S10 shows the card "Bundesland: Bayern" with 0 correct, 1 wrong and 9 open and BY1 is in the mistakes list

### Requirement: Device-local storage of status and preferences
The app SHALL store only one record in this browser's local storage on this device and restore it on the next visit (FR-59): `{ "schema": <current version>, "prefs": { "land": <one of the 16 Bundesland ids or null>, "lang": "de" | "en" | "ru" }, "status": { <question id>: "correct" | "incorrect" } }`. An absent id means "not answered yet". Entries for ids not in the current dataset SHALL be ignored (derived). No other learner data SHALL be stored.

Covers: FR-59

#### Scenario: Status and preferences restored on the next visit
- **GIVEN** a learner with Bundesland Sachsen, app language English and 3 checked practice answers
- **WHEN** the learner closes the tab and opens the app again in the same browser
- **THEN** Start opens in English with Bundesland Sachsen, and S10 counts the 3 answers

#### Scenario: Stored record has exactly the defined shape
- **GIVEN** a learner who has practised, completed one exam, abandoned another and restarted "Alle Fragen" with "Von vorn beginnen"
- **WHEN** the app's stored record is read from local storage
- **THEN** its top-level keys are exactly `schema`, `prefs` and `status`, `prefs` has exactly `land` and `lang`, and every `status` value is `"correct"` or `"incorrect"`
- **AND** it contains no exam score, exam history, exam question list, unfinished exam, practice position, restart position or mistakes list

#### Scenario: Unknown question ids are ignored (derived)
- **GIVEN** a valid stored record whose `status` map also contains `"X999": "correct"`, an id not in the dataset
- **WHEN** the app is opened
- **THEN** no reset notice is shown and S10 counts only relevant questions, totalling 310

#### Scenario: No cookie contains learner data
- **GIVEN** a learner who has completed first run and checked an answer
- **WHEN** the browser's cookies for the app origin are listed
- **THEN** no cookie contains a status, the Bundesland or the language (the zero-cookie rule: see NFR-3, owned by app-shell)

#### Scenario: Data does not move between browsers
- **GIVEN** a learner with stored progress in one browser profile
- **WHEN** the app is opened in a different browser profile on the same device
- **THEN** the first-run screen (Design: S1) is shown and no progress exists

### Requirement: Storage unavailable fallback
If browser storage is unavailable (reading or a test write fails at start, or a later write fails), the app SHALL keep status and preferences in memory for the current visit, otherwise work normally, and show a warning that progress will not be saved on every screen, compact in focus mode (FR-62; Design: system message "Storage unavailable"). After a later write failure the warning MUST stay for the rest of the visit, with no retry.

Covers: FR-62

#### Scenario: Warning shown and app usable without storage
- **GIVEN** browser storage throws on every access
- **WHEN** the learner opens the app
- **THEN** the first-run screen (Design: S1) is shown with the warning "Dein Browser erlaubt kein Speichern. Die App funktioniert, aber dein Fortschritt geht verloren, wenn du sie schließt."
- **AND** no uncaught error is reported on the page

#### Scenario: In-memory progress during the visit
- **GIVEN** browser storage is unavailable and the learner has chosen a Bundesland
- **WHEN** the learner checks 2 practice answers and opens S10
- **THEN** S10 counts those 2 answers and the warning banner is still visible

#### Scenario: Compact warning in focus mode
- **GIVEN** browser storage is unavailable
- **WHEN** the learner is on a practice question (Design: S4) or an exam question (Design: S8)
- **THEN** the warning is shown as a compact banner

#### Scenario: Nothing survives the visit
- **GIVEN** browser storage is unavailable and the learner has answered questions
- **WHEN** the page is reloaded
- **THEN** the first-run screen (Design: S1) is shown again with no progress

#### Scenario: Write failure mid-visit
- **GIVEN** storage worked at start and then every write throws (for example quota exceeded)
- **WHEN** the learner checks a practice answer
- **THEN** the status is kept in memory, the storage warning appears and no uncaught error is reported
- **AND** the warning stays on every following screen of the visit and no further write is attempted
- **AND** this deliberately deviates from the prototype's silent catch in `store.js` (AGENTS.md: external calls never fail silently)

#### Scenario: Deletion that cannot remove the stored record
- **GIVEN** a stored record exists and the browser now rejects every storage change
- **WHEN** the learner deletes all data
- **THEN** the deletion is not reported as done (see FR-61, owned by onboarding-and-settings, scenario "Deletion that cannot remove the stored record")

#### Scenario: Translated warning
- **GIVEN** browser storage is unavailable and the app language is English
- **WHEN** Start is shown
- **THEN** the warning reads "Your browser doesn’t allow saving. The app works, but your progress is lost when you close it."

### Requirement: Schema version and safe recovery of stored data
The stored record SHALL carry a schema version. Data that is corrupt (unparsable, wrong shape incl. `status` not a plain object, a status value other than "correct"/"incorrect", a Bundesland that is neither null nor one of the 16, a language not de/en/ru) or has another schema version MUST NOT crash the app: it SHALL remove the record, start empty at S1 and show the data reset notice (NFR-36). Interpretation: missing means never stored and starts S1 without a notice (Design: S1).

Covers: NFR-36

#### Scenario: First-run record without a Bundesland is valid
- **GIVEN** the stored record `{"schema":1,"prefs":{"land":null,"lang":"en"},"status":{}}` (language chosen on S1, Bundesland not yet confirmed)
- **WHEN** the app is opened
- **THEN** S1 is shown in English with no Bundesland checked and without the data reset notice
- **AND** the stored record is unchanged

#### Scenario: Status map of the wrong type resets
- **GIVEN** a stored record whose `status` is `null` or an array
- **WHEN** the app is opened
- **THEN** the record is removed, S1 is shown with the data reset notice and no uncaught error is reported

#### Scenario: Missing data starts first run quietly
- **GIVEN** no stored record exists
- **WHEN** the app is opened
- **THEN** the first-run screen (Design: S1) is shown without the data reset notice

#### Scenario: Removal of corrupt data fails

- **GIVEN** the stored record is the truncated text `{"schema":1,"prefs":` and the browser rejects its removal (removal and writes throw)
- **WHEN** the app is opened
- **THEN** the app does not claim a reset: the data reset notice is NOT shown, and the storage fallback applies instead (FR-62): S1 is shown with the existing storage-unavailable warning "Dein Browser erlaubt kein Speichern. Die App funktioniert, aber dein Fortschritt geht verloren, wenn du sie schließt."
- **AND** the app works in memory for the visit, no uncaught error is reported, and the corrupt record is ignored, never read as data
- **AND** the reset notice remains reserved for a removal that succeeded (scenario "Corrupt data resets with a notice")

#### Scenario: Corrupt data resets with a notice
- **GIVEN** the stored record is the truncated text `{"schema":1,"prefs":`
- **WHEN** the app is opened
- **THEN** the first-run screen (Design: S1) is shown in German with the notice "Deine gespeicherten Daten waren beschädigt und wurden zurückgesetzt. Bitte wähle dein Bundesland erneut." and the button "Verstanden"
- **AND** no uncaught error is reported and the corrupt record is no longer in storage

#### Scenario: Outdated schema version resets with a notice
- **GIVEN** a well-formed stored record whose `schema` differs from the current schema version
- **WHEN** the app is opened
- **THEN** the data reset notice is shown on S1 and S10, once a Bundesland is chosen, shows 0 correct, 0 wrong and 310 open

#### Scenario: Unknown status value resets with a notice
- **GIVEN** a stored record with the current schema version whose `status` map contains `"G1": "maybe"`
- **WHEN** the app is opened
- **THEN** the data reset notice is shown on S1 and no uncaught error is reported

#### Scenario: Unsupported stored language resets with a notice
- **GIVEN** a stored record with the current schema version and `"lang": "fr"`
- **WHEN** the app is opened
- **THEN** S1 is shown in German with the data reset notice and the stored record has been removed

#### Scenario: Unknown stored Bundesland resets with a notice
- **GIVEN** a stored record with the current schema version and `"land": "xx"`
- **WHEN** the app is opened
- **THEN** S1 is shown with no Bundesland selected and the data reset notice, and the stored record has been removed

#### Scenario: Dismissing the notice
- **GIVEN** the data reset notice is shown
- **WHEN** the learner presses "Verstanden"
- **THEN** the notice disappears and does not reappear after choosing a Bundesland or reloading

#### Scenario: Reset notice in English
- **GIVEN** the data reset notice is shown on S1 in German
- **WHEN** the learner switches the first-run screen to English
- **THEN** the notice reads "Your saved data was damaged and has been reset. Please choose your federal state again." with the button "Got it"

### Requirement: Learner data never leaves the device
No network request SHALL carry learner data (question status, Bundesland or app language preference) in its URL, app-set headers or body (NFR-2). Learner data SHALL be kept only on the device until the learner deletes it (see FR-61, owned by onboarding-and-settings) or clears browser data; the app MUST NOT expire or upload it, and the MVP has no server that stores anything (NFR-35).

Covers: NFR-2, NFR-35

#### Scenario: Full learning flow sends no learner data
- **GIVEN** Playwright records every network request of the page
- **WHEN** the learner completes first run with Bundesland Hamburg and app language Русский, checks 3 practice answers, completes an exam and changes the Bundesland to Bremen
- **THEN** no recorded request URL, body or app-set header contains the stored record, a question id paired with `"correct"` or `"incorrect"`, "Hamburg" or "Bremen"
- **AND** the Bundesland and language preferences appear in no structured data-bearing field: no query parameter, form or JSON field, cookie or app-set header whose value equals a stored preference value (e.g. `lang=ru`, `"lang":"ru"`, `land=hh`). Plain substrings in other text, such as `ru` inside `/runtime.js`, are not learner data (derived)
- **AND** browser-generated headers (`Accept-Language`, `User-Agent`, `Sec-CH-*`) are excluded from the check, because the browser sets them from its own settings (derived)

#### Scenario: No network code in the progress module
- **GIVEN** the source files under `lib/progress/**`
- **WHEN** a static check scans them
- **THEN** they contain no use of `fetch`, `XMLHttpRequest`, `sendBeacon` or `WebSocket`

#### Scenario: Data retained without expiry (derived)
- **GIVEN** stored progress and a browser clock moved forward 400 days
- **WHEN** the app is opened again in the same browser
- **THEN** the stored statuses and preferences are restored unchanged

#### Scenario: Data removed by clearing browser data
- **GIVEN** stored progress
- **WHEN** the site data for the app origin is cleared in the browser
- **THEN** the next visit shows the first-run screen (Design: S1) without the data reset notice
