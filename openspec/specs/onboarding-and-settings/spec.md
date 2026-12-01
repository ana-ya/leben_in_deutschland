# onboarding-and-settings Specification

## Purpose

Defines the first-run screen (Design: S1 Welcome) on which the learner chooses their Bundesland before any
practice or exam, the Settings screen (Design: S11) with the Bundesland change (Design: S11a), the device-data
note and the "Alle Daten löschen" confirmation (Design: S11b) that returns the app to S1, and the app-wide rule
that no personal data is requested (NFR-1). Text assertions normalise whitespace (design strings may use
U+00A0 between numbers and nouns). Owned elsewhere and only cross-referenced: app-language switching (FR-14,
app-shell), shell chrome, axe/keyboard/reflow gates and dialog mechanics (app-shell), the non-affiliation
notice and About (FR-66, FR-6, information-and-legal), progress effects of a Bundesland change, stored-data
shape, storage fallback and corrupt-data reset (FR-56, FR-59, FR-62, NFR-36, learning-progress). Out of scope:
FR-15 browser-language default (Future), FR-65 privacy page (Future), other Future setup rows, the
prototype-only "Nur im Prototyp" controls and timer warp, and Klar patterns not in the approved design.

## Requirements

### Requirement: First-run screen composition

On first use the app SHALL show one first-run screen (Design: S1 Welcome) containing the horizontal logo, the
heading "Willkommen", the lead text, the app-language choice, the Bundesland choice of all 16 Bundesländer,
the "Los geht’s" button and the non-affiliation note with an About link, in this DOM order; no second setup
screen MUST be shown (§ 5.1 "First run").

Covers: FR-10, NFR-1

#### Scenario: S1 is the single first-run screen in DOM order

- **GIVEN** a browser with no stored app data and an installed dataset
- **WHEN** the learner opens the app root
- **THEN** S1 shows, in this DOM order: an image with accessible name "Leben in Deutschland" (horizontal logo); an `h1` "Willkommen"; the lead "Übe für den Test „Leben in Deutschland“ und den Einbürgerungstest. Kostenlos, ohne Konto."; a radio group "Sprache der App" with Deutsch, English, Русский; a radio group "Dein Bundesland" with exactly 16 radios; the button "Los geht’s"; the note "Diese App ist kein Angebot des BAMF und nicht mit dem BAMF verbunden." with a link "Mehr zur App"
- **AND** language-switch behaviour is see FR-14, owned by app-shell; the note and the About target are see FR-66, owned by information-and-legal
- **AND** no second setup step or wizard page is shown before or after S1

#### Scenario: All 16 Bundesländer listed with German names

- **GIVEN** S1 is shown in de, then en, then ru
- **WHEN** the Bundesland radio group is inspected
- **THEN** it lists exactly these 16 labels in this order: Baden-Württemberg, Bayern, Berlin, Brandenburg, Bremen, Hamburg, Hessen, Mecklenburg-Vorpommern, Niedersachsen, Nordrhein-Westfalen, Rheinland-Pfalz, Saarland, Sachsen, Sachsen-Anhalt, Schleswig-Holstein, Thüringen
- **AND** the labels are identical in all three UI languages
- **AND** no option is checked initially

#### Scenario: Bundesland hint states the 10 dependent questions

- **GIVEN** S1 is shown in German
- **WHEN** the Bundesland radio group is inspected
- **THEN** its description reads "Davon hängen 10 der 310 Fragen ab. Du kannst es später ändern."

#### Scenario: Bundesland list breakpoint at 560 px

- **GIVEN** S1 is shown
- **WHEN** the viewport is 559 px wide
- **THEN** the 16 Bundesland options are laid out in one column
- **AND WHEN** the viewport is 560 px wide
- **THEN** the 16 Bundesland options are laid out in two columns
- **AND** reflow, target-size and axe gates for S1 are see the shell gates, owned by app-shell

#### Scenario: Language change on S1 before Los geht’s

- **GIVEN** S1 is shown in German and the learner has selected "Hessen" but not activated "Los geht’s"
- **WHEN** the learner selects "English" in the app-language group
- **THEN** the S1 heading reads "Welcome" and "Hessen" is still the checked Bundesland option
- **AND** the stored preferences contain the app language English (see FR-14, owned by app-shell) and contain no Bundesland
- **AND WHEN** the page is reloaded
- **THEN** S1 is shown in English with no Bundesland option checked

### Requirement: Start action gated on a Bundesland choice

The "Los geht’s" button on S1 SHALL be focusable but `aria-disabled="true"` and inert until a Bundesland is
selected; once a Bundesland is selected and "Los geht’s" is activated, the app MUST store that Bundesland as a
preference and open the Start screen (Design: S2).

Covers: FR-10

#### Scenario: Los geht’s is aria-disabled before a choice

- **GIVEN** S1 is shown and no Bundesland is selected
- **WHEN** the "Los geht’s" button is inspected
- **THEN** it has `aria-disabled="true"`, is reachable with the Tab key and is described by the hidden hint "Wähle zuerst dein Bundesland."
- **AND WHEN** the learner clicks it or presses Enter on it
- **THEN** S1 stays visible, the stored preferences contain no Bundesland and no inline error message appears

#### Scenario: Choosing a Bundesland enables Los geht’s

- **GIVEN** S1 is shown and no Bundesland is selected
- **WHEN** the learner selects "Berlin"
- **THEN** the "Los geht’s" button no longer has `aria-disabled="true"`
- **AND** the button is no longer described by "Wähle zuerst dein Bundesland."

#### Scenario: Los geht’s stores the Bundesland and opens Start

- **GIVEN** S1 is shown and "Berlin" is selected
- **WHEN** the learner activates "Los geht’s"
- **THEN** the Start screen S2 is shown
- **AND** the stored preferences contain the Bundesland Berlin
- **AND** after a page reload the app opens S2, not S1

#### Scenario: Selecting without confirming stores nothing (derived)

- **GIVEN** S1 is shown and the learner selects "Bayern" but does not activate "Los geht’s"
- **WHEN** the page is reloaded
- **THEN** S1 is shown again with no Bundesland option checked

### Requirement: No practice or exam before a Bundesland is chosen

While no Bundesland is stored, the app SHALL redirect every path of the learning screens (start, practice,
topics, progress, exam, settings) to S1, so that no practice session (Design: S4) or exam (Design: S7, S8) is
reachable before a Bundesland is chosen. About before setup is see FR-6, owned by information-and-legal; the
absence of main navigation on S1 is owned by app-shell.

Covers: FR-10

#### Scenario: Direct navigation to a learning screen shows S1

- **GIVEN** a browser with no stored Bundesland
- **WHEN** the learner opens, in turn, the path of the Start, Topics, Progress, Settings, practice and exam screens directly
- **THEN** in each case the `h1` "Willkommen" of S1 is shown
- **AND** no question text, "Frage … von …" position, exam intro "Prüfung simulieren" or countdown is rendered

#### Scenario: Invalid stored Bundesland

- **GIVEN** the stored preferences contain a Bundesland value that is not one of the 16 Bundesländer
- **WHEN** the app is opened
- **THEN** the data is treated as corrupt: full reset and reset notice on S1, see NFR-36, owned by learning-progress

### Requirement: Change the Bundesland in Settings

Settings (Design: S11) SHALL show the current Bundesland and a "Bundesland ändern" action that opens S11a at
any time; S11a MUST show the info note on progress, the 16 Bundesländer with the current one preselected, and
"Speichern" and "Abbrechen". Saving a different Bundesland MUST store it and return to S11 with a success
notice. Progress effects are see FR-56, owned by learning-progress.

Covers: FR-12

#### Scenario: Settings shows the current Bundesland

- **GIVEN** the stored Bundesland is Bayern
- **WHEN** the learner opens Settings (S11) in German
- **THEN** an `h1` "Einstellungen" is shown, a section "Bundesland" shows "Bayern" and a button "Bundesland ändern"

#### Scenario: S11a content

- **GIVEN** S11 is shown with Bundesland Bayern
- **WHEN** the learner activates "Bundesland ändern"
- **THEN** S11a is shown with the `h1` "Bundesland ändern"
- **AND** an info note reads "Wenn du dein Bundesland änderst, bleibt dein Fortschritt bei den allgemeinen Fragen erhalten. Der Fortschritt für jedes Bundesland bleibt gespeichert, wenn du zurückwechselst."
- **AND** a radio group "Wähle dein Bundesland." lists the same 16 Bundesländer as S1, with "Bayern" checked
- **AND** buttons "Speichern" and "Abbrechen" are present

#### Scenario: Save a different Bundesland

- **GIVEN** S11a is shown with Bayern as the current Bundesland and app language German
- **WHEN** the learner selects "Berlin" and activates "Speichern"
- **THEN** S11 is shown with "Berlin" as the current Bundesland
- **AND** a success notice reads "Bundesland geändert: Berlin"
- **AND** the stored preferences contain the Bundesland Berlin and the app language German
- **AND** after a page reload S11 still shows "Berlin"

#### Scenario: Save without a change

- **GIVEN** S11a is shown with Bayern as the current Bundesland
- **WHEN** the learner activates "Speichern" without selecting another Bundesland
- **THEN** S11 is shown with "Bayern" and no element with the text "Bundesland geändert"

#### Scenario: Cancel the change

- **GIVEN** S11a is shown with Bayern as the current Bundesland
- **WHEN** the learner selects "Berlin" and activates "Abbrechen"
- **THEN** S11 is shown with "Bayern", no element with the text "Bundesland geändert" is present, and the stored Bundesland is still Bayern

#### Scenario: Success notice does not persist

- **GIVEN** S11 shows the success notice "Bundesland geändert: Berlin"
- **WHEN** the learner navigates to Start and back to Settings
- **THEN** no element with the text "Bundesland geändert" is present

### Requirement: Device-data note in Settings and README

Settings (Design: S11) SHALL contain a data section stating that progress and settings stay only in this
browser on this device and are lost when browser data is cleared; the repository root `README.md` MUST state
the same.

Covers: FR-60, NFR-1

#### Scenario: Data note in German

- **GIVEN** S11 is shown in German
- **WHEN** the section headed "Deine Daten" is inspected
- **THEN** it contains the text "Dein Fortschritt und deine Einstellungen bleiben nur in diesem Browser auf diesem Gerät. Wenn du die Browserdaten löschst, sind sie weg. Es gibt kein Konto und keine Übertragung."

#### Scenario: Data note in English and Russian

- **GIVEN** S11 is shown in English, then in Russian
- **WHEN** the data section is inspected
- **THEN** in English the section is headed "Your data" and contains "Your progress and settings stay only in this browser on this device. If you clear your browser data, they are gone."
- **AND** in Russian the section is headed "Ваши данные" and contains "Прогресс и настройки хранятся только в этом браузере на этом устройстве. Если очистить данные браузера, они пропадут."

#### Scenario: README states device-only storage

- **GIVEN** the file `README.md` at the repository root
- **WHEN** its text is searched case-insensitively
- **THEN** it contains the phrase "only in the browser on this device"
- **AND** it contains the phrase "lost if browser data is cleared"

### Requirement: Delete all data with confirmation

Settings (Design: S11) SHALL offer a danger button "Alle Daten löschen" that opens a confirmation dialog
(Design: S11b) stating what is deleted and that it cannot be undone, with "Abbrechen" initially focused; only
its "Alles löschen" action MUST delete all stored per-question status and preferences, after which the app
shows S1 as on first use. If deletion cannot be confirmed, the app MUST NOT report it as done (owner 2026-12-01).
Dialog mechanics are owned by app-shell.

Covers: FR-61

#### Scenario: Confirmation dialog content and focus

- **GIVEN** S11 is shown in German
- **WHEN** the learner activates "Alle Daten löschen"
- **THEN** a dialog with `role="dialog"` and `aria-modal="true"` opens, labelled "Alle Daten löschen?"
- **AND** its body reads "Dein gesamter Fortschritt und deine Einstellungen werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen."
- **AND** it shows the buttons "Alles löschen" (danger style) and "Abbrechen"
- **AND** keyboard focus is on "Abbrechen"

#### Scenario: Confirm deletes everything and returns to S1

- **GIVEN** stored data with Bundesland Bayern, app language English and 3 answered questions
- **WHEN** the learner opens the dialog and activates "Delete everything"
- **THEN** S1 is shown with the `h1` "Willkommen" and no Bundesland option checked
- **AND** browser storage contains no per-question status, no Bundesland and no app language
- **AND** after a reload S1 is still shown in German

#### Scenario: Cancel keeps all data

- **GIVEN** the delete dialog is open and the stored Bundesland is Bayern with 3 answered questions
- **WHEN** the learner activates "Abbrechen"
- **THEN** the dialog closes, S11 remains, the stored Bundesland is Bayern, 3 questions are still answered and focus is on "Alle Daten löschen"

#### Scenario: Escape and backdrop do not delete

- **GIVEN** the delete dialog is open and the stored Bundesland is Bayern with 3 answered questions
- **WHEN** the learner presses Escape, and in a second run clicks the backdrop
- **THEN** the dialog closes and the stored Bundesland is Bayern with 3 questions still answered

#### Scenario: Progress after deleting starts empty

- **GIVEN** the learner confirmed "Alles löschen", then chose "Berlin" on S1 and activated "Los geht’s"
- **WHEN** the Progress screen is opened
- **THEN** all 310 relevant questions have the status "not answered yet" and the mistakes count is 0

#### Scenario: Deletion that cannot remove the stored record (owner 2026-12-01)

- **GIVEN** a stored record with Bundesland Bayern and 3 answered questions, and the browser now rejects every storage change (removal and writes throw)
- **WHEN** the learner confirms "Alles löschen" in S11b
- **THEN** the app does NOT show S1 as after a successful deletion: S11 stays open with the error notice "Die gespeicherten Daten konnten nicht gelöscht werden. Bitte versuche es erneut." (owner-approved copy)
- **AND** the learner can retry by confirming "Alles löschen" again; the app itself does not retry automatically
- **AND** the storage warning (see FR-62, owned by learning-progress) is shown and no uncaught error is reported
- **AND** after a reload the stored data is still present and shown, so the app never claimed a deletion that did not happen

#### Scenario: Deletion when the stored data state is unknown (owner 2026-12-01)

- **GIVEN** browser storage has been unavailable since the start of the visit (the initial read failed), so the app runs in memory only (see FR-62, owned by learning-progress) and cannot determine whether a record from an earlier visit still exists; Bundesland Bayern is chosen and 3 questions are answered
- **WHEN** the learner confirms "Alles löschen" in S11b
- **THEN** the deletion is treated as failed: S11 stays open with the error notice "Die gespeicherten Daten konnten nicht gelöscht werden. Bitte versuche es erneut." and S1 is NOT shown
- **AND** the storage-unavailable warning stays visible, the current progress (Bayern, 3 answered questions) is unchanged and no uncaught error is reported
- **AND** the learner can retry by confirming "Alles löschen" again; the app itself does not retry automatically

### Requirement: No personal data requested anywhere

The app SHALL NOT request personal data on any screen or dialog (Design: S0–S12, S8a–S8c, S11a–S11c): no
account, sign-up, login, name, email address, phone number or other identifier MUST be asked for.

Covers: NFR-1

#### Scenario: No identifier inputs on any screen or dialog

- **GIVEN** each of S0, S1, S2, S3, S4, S5, S6, S7, S8, S8a, S8b, S8c, S9, S10, S11, S11a, S11b, S11c and S12 is shown in turn
- **WHEN** the DOM is inspected
- **THEN** it contains no `input` of type text, email, tel, password, number, search or url, no `textarea` and no `contenteditable` element

#### Scenario: No account controls

- **GIVEN** each screen and dialog listed above is shown in de, en and ru
- **WHEN** the accessible names of all buttons, links and form controls are collected
- **THEN** none contains "Anmelden", "Registrieren", "Konto erstellen", "Log in", "Sign in", "Sign up", "Create account", "Войти" or "Зарегистрироваться"
- **AND** approved explanatory copy in non-interactive text ("ohne Konto", "Es gibt kein Konto") is allowed
