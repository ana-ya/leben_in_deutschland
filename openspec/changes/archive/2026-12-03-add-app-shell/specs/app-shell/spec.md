# Spec Delta

## ADDED Requirements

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
