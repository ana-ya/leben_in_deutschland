# question-catalogue Specification

## Purpose

Defines the in-app question dataset model and how exam content is presented as data: 300 general questions
(Teil I) and 160 Bundesland questions (Teil II) of the BAMF Gesamtfragenkatalog (Stand 07.05.2025), each with
4 options and exactly one correct answer, 43 image questions with German text alternatives, the topic
assignment (three BAMF topics plus "Bundesland"), the committed ID-only topic mapping (`content/topic-mapping.json`) and review file (`content/topic-review.md`), and the
rule that exam content stays German (`lang="de"`) and official names are never translated. The real dataset is
generated locally into the git-ignored `content/generated/` (located via `CONTENT_DIR`, read only by
`lib/content/loader.ts`, schema in `content/schema/`); the committed synthetic fixture in `content/fixture/` (see FR-88, owned by `content-ingestion`)
deliberately has the full real structure (300 general in 3 topics, 16 × 10 Bundesland questions, 43 image
questions with project-owned synthetic image files), so every structural scenario holds for it with the same
counts (its texts match `^Synthetische (Frage|Antwort|Bildbeschreibung) [A-Z0-9-]{1,12}( [A-D])?$`); scenarios that need the generated dataset are marked "(local only; CI uses the synthetic fixture,
FR-88)". Text assertions expect U+00A0 between a number and its noun ("Nr. 12") or normalise whitespace.
Out of scope: dataset generation, source hashes, commit guard, answer-key provenance and hand resolutions, and
the setup screen S0 (FR-83 to FR-89, owned by `content-ingestion`); option order (FR-25) and localized topic
labels (FR-28), owned by `practice-modes`; omitting image questions (FR-5, Future); independent answer-key
verification (NFR-33, Future); any AI feature at runtime (A-2). Non-normative: marking official names inside
en/ru UI chrome with `lang="de"` is not required (owner decision pending).

## Requirements

### Requirement: General question set

The app SHALL read all 300 general questions (Teil I) from the dataset, each with its catalogue number (1 to 300),
German question text and exactly 4 answer options in catalogue wording; question and option texts SHALL NOT be
stored in committed source files (only the synthetic fixture is committed).

Covers: FR-1

#### Scenario: Fixture contains 300 general questions
- **GIVEN** the committed synthetic fixture
- **WHEN** `lib/content/loader.ts` reads it in a unit test
- **THEN** it yields exactly 300 questions of part "general"
- **AND** their catalogue numbers are exactly the integers 1 to 300, each used once
- **AND** each has a non-empty question text and exactly 4 non-empty options

#### Scenario: Generated dataset contains 300 general questions
- **GIVEN** a complete generated dataset (local only; CI uses the synthetic fixture, FR-88)
- **WHEN** `lib/content/loader.ts` reads it
- **THEN** the same assertions as for the fixture hold: 300 general questions, numbers 1 to 300 each once, 4 options each

#### Scenario: Catalogue number rendering is owned by practice-session
- **GIVEN** a general question with catalogue number 12 in the loaded dataset
- **WHEN** its number is shown on S4
- **THEN** the rendering ("Nr. 12") is specified under FR-16 (see FR-16, owned by practice-session), not restated here

#### Scenario: Content is read from the dataset, not from source code
- **GIVEN** the app runs with the synthetic fixture as its dataset
- **WHEN** general question 1 is opened on S4
- **THEN** its question text and 4 option texts are exactly the fixture's strings for question 1
- **AND** `content/generated/` is listed in `.gitignore` (enforcement: see FR-87, owned by `content-ingestion`)
- **AND** option order on screen is specified by FR-25 (see FR-25, owned by `practice-modes`)

#### Scenario: A general question with the wrong option count is rejected (derived)
- **GIVEN** a copy of the fixture in which general question 7 has 3 options (or 5 options)
- **WHEN** `lib/content/loader.ts` validates it
- **THEN** validation fails and names question ID of number 7
- **AND** the app shows the dataset as incomplete instead of crashing (see FR-86, owned by `content-ingestion`)

### Requirement: Bundesland question set

The app SHALL read all 160 Bundesland questions (Teil II) from the dataset: exactly 10 for each of the 16
Bundesländer, each with its Bundesland, a per-Bundesland catalogue number 1 to 10, German question text and
exactly 4 answer options in catalogue wording, not committed to the repository.

Covers: FR-2

#### Scenario: Fixture contains 16 times 10 Bundesland questions
- **GIVEN** the committed synthetic fixture (and, local only, the generated dataset)
- **WHEN** `lib/content/loader.ts` reads it
- **THEN** it yields exactly 160 questions of part "Bundesland"
- **AND** each of Baden-Württemberg, Bayern, Berlin, Brandenburg, Bremen, Hamburg, Hessen, Mecklenburg-Vorpommern, Niedersachsen, Nordrhein-Westfalen, Rheinland-Pfalz, Saarland, Sachsen, Sachsen-Anhalt, Schleswig-Holstein, Thüringen has exactly 10 questions
- **AND** within each Bundesland the catalogue numbers are exactly 1 to 10, each used once
- **AND** each Bundesland question has exactly 4 non-empty options

#### Scenario: Bundesland catalogue numbers are per Land
- **GIVEN** the committed synthetic fixture
- **WHEN** `lib/content/loader.ts` reads the 10 Bayern questions
- **THEN** their catalogue numbers are exactly 1 to 10, each once, and none is numbered 301 to 310
- **AND** the on-screen rendering ("Nr. 3") is specified under FR-16 (see FR-16, owned by practice-session)

#### Scenario: Only the chosen Bundesland's questions are relevant
- **GIVEN** the learner has chosen Bayern and the fixture is loaded
- **WHEN** the set of relevant questions is computed
- **THEN** it contains the 300 general questions and the 10 Bayern questions, 310 in total (see FR-24, owned by `practice-modes`)
- **AND** it contains no question of any other Bundesland

#### Scenario: A Bundesland with a missing question is rejected (derived)
- **GIVEN** a copy of the fixture in which Hessen has 9 questions
- **WHEN** `lib/content/loader.ts` validates it
- **THEN** validation fails and names Hessen and the expected count 10
- **AND** the app shows the dataset as incomplete instead of crashing (see FR-86, owned by `content-ingestion`)

### Requirement: Exactly one correct answer per question

Every question in the dataset SHALL have exactly one correct answer, given as the index of one of its 4 options
and read from the dataset's answer key; the answer key SHALL NOT be committed (only the fixture's synthetic key).

Covers: FR-3

#### Scenario: Every question has one correct option
- **GIVEN** the committed synthetic fixture (and, local only, the generated dataset) with 460 questions
- **WHEN** a unit test inspects every question
- **THEN** each question has exactly one correct option index in the range 0 to 3

#### Scenario: Missing or ambiguous answer-key entry is rejected (derived)
- **GIVEN** a copy of the fixture in which one question has no correct option, two correct options, or correct index 4
- **WHEN** `lib/content/loader.ts` validates it
- **THEN** validation fails and names the affected question ID
- **AND** the app shows the dataset as incomplete instead of crashing (see FR-86, owned by `content-ingestion`)

#### Scenario: Key provenance and use are specified elsewhere
- **GIVEN** the answer key
- **WHEN** its source and its use are tested
- **THEN** its generation from the third-party PDF and the hand resolutions are tested under FR-83 and FR-89 (owned by `content-ingestion`), independent verification is NFR-33 (Future), and feedback after "Antwort prüfen" is tested under FR-19 (owned by `practice-session`)

### Requirement: Image questions with text alternatives

The dataset SHALL hold 43 image questions, each image with its own German text alternative: 24 with one
question image, shown with `alt=""` and a visible caption labelled "Bildbeschreibung" in German UI, and 19 whose
4 options are pictures, each selectable, announced by its text alternative and showing it visibly. Images and
descriptions SHALL come from the dataset, not from committed files other than the fixture.

Covers: FR-4

#### Scenario: Dataset has image questions with descriptions
- **GIVEN** the committed synthetic fixture (and, local only, the generated dataset)
- **WHEN** `lib/content/loader.ts` reads it
- **THEN** exactly 24 questions carry a question image: G-055, G-070, G-130, G-176, G-181, G-187, G-216, G-235 and `<Land>-08` for each of the 16 Bundesländer
- **AND** exactly 19 questions carry an image on each of their 4 options: G-021, G-209, G-226 and `<Land>-01` for each of the 16 Bundesländer
- **AND** no question carries both kinds of image, and no question mixes picture and plain options
- **AND** the 100 image references resolve to 100 distinct existing files (in the fixture: project-owned synthetic images), each with a non-empty text alternative

#### Scenario: Picture options use the same answer key
- **GIVEN** the committed synthetic fixture and its answer key
- **WHEN** a unit test inspects the 19 picture-option questions
- **THEN** each has exactly one correct option index in the range 0 to 3, and the option at that index carries an image

#### Scenario: Image shown with visible description on the practice screen
- **GIVEN** a question-image question is open on the practice screen (Design: S4) with app language Deutsch
- **WHEN** the screen renders
- **THEN** the image is shown with `alt=""`
- **AND** directly below it a visible caption reads "Bildbeschreibung:" followed by the question's text alternative
- **AND** the text alternative element carries `lang="de"`

#### Scenario: Image shown with description in the exam
- **GIVEN** a question-image question is open in the exam (Design: S8) with app language Deutsch
- **WHEN** the screen renders
- **THEN** the image has `alt=""` and the caption "Bildbeschreibung:" with the text alternative in `lang="de"` is visible

#### Scenario: Caption label follows the app language, description stays German
- **GIVEN** a question-image question is open on S4 with app language English
- **WHEN** the screen renders
- **THEN** the caption label reads "Image description:" and the description equals the German dataset string, marked `lang="de"`
- **AND** with app language Русский the label reads "Описание изображения:" and the description is unchanged

#### Scenario: Picture options are shown as selectable image cards
- **GIVEN** picture-option question G-021 of the synthetic fixture is open on S4 with app language Deutsch
- **WHEN** the screen renders
- **THEN** the answer area is one group of exactly 4 selectable options, each showing its option image (layout: a 2×2 grid of image cards, S1-8)
- **AND** below each image its German text alternative is visible and carries `lang="de"`
- **AND** no text option is shown in addition to the 4 picture options

#### Scenario: Picture option is announced by its text alternative
- **GIVEN** picture-option question G-021 is open on S4
- **WHEN** the accessible name of each of the 4 option controls is computed
- **THEN** each name contains that option's German text alternative exactly once
- **AND** the option controls are exposed as one radio group (or equivalent single-choice group) to assistive technology

#### Scenario: Picture option can be selected by pointer and by keyboard
- **GIVEN** picture-option question G-021 is open on S4 with no option selected
- **WHEN** the learner clicks the third picture card, and in a second run moves focus to it with the keyboard and presses Space
- **THEN** in both runs exactly that option is selected (checked state true) and the other 3 are not

#### Scenario: Picture options in the exam
- **GIVEN** picture-option question BY-01 is open in the exam (Design: S8) with app language English
- **WHEN** the screen renders
- **THEN** 4 selectable picture options are shown, each with its visible German text alternative in `lang="de"` and an accessible name containing it

#### Scenario: Image question in the accessibility gate
- **GIVEN** the S4 question-image state and the S4 picture-option state, each in the light theme
- **WHEN** the axe gate runs
- **THEN** it reports 0 violations for both states (gate: see NFR-18, owned by `app-shell`)

#### Scenario: Image question with missing description is rejected (derived)
- **GIVEN** a copy of the fixture in which question image G-055 or option image C of BY-01 has an empty text alternative or references a missing file
- **WHEN** `lib/content/loader.ts` validates it
- **THEN** validation fails and names the affected question ID, and for an option image the option letter
- **AND** the app shows the dataset as incomplete instead of crashing (see FR-86, owned by `content-ingestion`)

#### Scenario: Picture-option question with a missing option image is rejected (derived)
- **GIVEN** a copy of the fixture in which picture-option question G-209 has images on only 3 of its 4 options
- **WHEN** `lib/content/loader.ts` validates it
- **THEN** validation fails and names G-209
- **AND** the app shows the dataset as incomplete instead of crashing (see FR-86, owned by `content-ingestion`)

#### Scenario: Image file name outside the naming rule is rejected without a file probe (derived)
- **GIVEN** a copy of the fixture in which the question image of G-055 references `../outside.png` or `images/G-055.png/../../x.png` instead of `images/G-055.png`
- **WHEN** `lib/content/loader.ts` validates it
- **THEN** schema validation fails and names G-055
- **AND** the loader performs no file-existence check or read for the rejected reference

#### Scenario: Image attribution is specified elsewhere
- **GIVEN** the use of catalogue images
- **WHEN** attribution is tested
- **THEN** it is tested under FR-80 and FR-6 (owned by `information-and-legal`)

### Requirement: Topic assignment of general questions

Each general question SHALL belong to exactly one of "Leben in der Demokratie", "Geschichte und Verantwortung",
"Mensch und Gesellschaft", read from the committed `content/topic-mapping.json` of question ID, topic key and confidence flag with
no content text. The AI-assisted classification SHALL run locally on the generated dataset as a documented
content-preparation step; the mapping file is its verifiable output.

Covers: FR-7

#### Scenario: Classification is a documented local step
- **GIVEN** the repository documentation of content preparation
- **WHEN** a reviewer reads it
- **THEN** it names the command or procedure that classifies the generated dataset locally and writes the mapping file
- **AND** the app contains no runtime call to an AI service (A-2)

#### Scenario: Every general question maps to exactly one topic
- **GIVEN** the committed `content/topic-mapping.json` and the synthetic fixture in `content/fixture/`
- **WHEN** the structural check runs (`npm run content:check` locally, the fixture check in CI; see NFR-32, owned by `content-ingestion`)
- **THEN** each of the 300 general question IDs has exactly one entry
- **AND** each entry's topic key is one of the three general topics and each entry has a confidence flag
- **AND** the fixture's general questions split into all three topics, each with at least 1 question

#### Scenario: Mapping file contains IDs only
- **GIVEN** the committed `content/topic-mapping.json`
- **WHEN** a unit test validates it against its schema in `content/schema/`
- **THEN** each entry has only the fields question ID, topic key and confidence flag
- **AND** no entry contains question text, option text or an image description

#### Scenario: Unmapped general question fails the check
- **GIVEN** a dataset containing a general question ID with no mapping entry
- **WHEN** the structural check runs (see NFR-32, owned by `content-ingestion`)
- **THEN** it fails and names the unmapped ID

#### Scenario: Unknown topic key fails the check
- **GIVEN** a mapping entry whose topic key is not one of the three general topics
- **WHEN** the structural check runs (see NFR-32, owned by `content-ingestion`)
- **THEN** it fails and names the entry's ID and the invalid topic field, without echoing the untrusted value (which may contain content text)

#### Scenario: Duplicate mapping ID fails the check
- **GIVEN** a mapping file with two entries for the same question ID
- **WHEN** the structural check runs (see NFR-32, owned by `content-ingestion`)
- **THEN** it fails and names the duplicated ID

#### Scenario: Mapping ID not in the dataset fails the check
- **GIVEN** a mapping entry whose question ID does not exist in the dataset
- **WHEN** the structural check runs (see NFR-32, owned by `content-ingestion`)
- **THEN** it fails and names the unknown ID

#### Scenario: Grouping note on the topics screen
- **GIVEN** the topics screen (Design: S3) with app language Deutsch
- **WHEN** the screen renders
- **THEN** it shows "Die Zuordnung der Fragen zu Themen ist eine eigene Einteilung dieses Projekts, keine offizielle Angabe des BAMF."
- **AND** the About "Themen" statement is tested under FR-6 (owned by `information-and-legal`)

### Requirement: Bundesland topic

Each Bundesland question SHALL belong to the topic "Bundesland" of its own Bundesland and never to a general
topic; the Bundesland's name SHALL stay German in every app language.

Covers: FR-8, NFR-27

#### Scenario: Bundesland questions carry the Bundesland topic
- **GIVEN** the synthetic fixture
- **WHEN** a unit test inspects every Bundesland question
- **THEN** each has topic "Bundesland" and a Bundesland equal to the Bundesland whose set of 10 contains it

#### Scenario: Bundesland question given a general topic fails the check
- **GIVEN** a mapping file that assigns a general topic to a Bundesland question ID
- **WHEN** the structural check runs (see NFR-32, owned by `content-ingestion`)
- **THEN** it fails and names that ID

#### Scenario: Bundesland question badge shows the German name
- **GIVEN** the learner's Bundesland is Bayern and a Bayern question is open on S4 with app language Русский
- **WHEN** the screen renders
- **THEN** the topic badge reads "Bayern" and the page contains no "Бавария"

#### Scenario: Bundesland card keeps the German name in English
- **GIVEN** the learner's Bundesland is Nordrhein-Westfalen and the app language is English
- **WHEN** the topics screen (Design: S3) renders
- **THEN** the fourth card's title is "Federal state: Nordrhein-Westfalen"
- **AND** the page does not contain "North Rhine-Westphalia"

#### Scenario: Bundesland card keeps the German name in Russian
- **GIVEN** the learner's Bundesland is Nordrhein-Westfalen and the app language is Русский
- **WHEN** the topics screen (Design: S3) renders
- **THEN** the fourth card's title is "Федеральная земля: Nordrhein-Westfalen"
- **AND** the page does not contain "Северный Рейн-Вестфалия"

### Requirement: Topic review file by ID only

Every flagged topic assignment SHALL be listed in the committed `content/topic-review.md` by question ID only, with the
owner's decision; every entry SHALL have a non-empty decision before the content scope is claimed done, and an
overriding decision SHALL be reflected in the mapping file.

Covers: FR-82

#### Scenario: All flagged assignments are in the review file
- **GIVEN** the committed `content/topic-mapping.json` and `content/topic-review.md`
- **WHEN** a unit test compares them
- **THEN** every mapping entry with a raised confidence or ambiguity flag has exactly one review entry
- **AND** the review file has no entry for an ID whose mapping entry is not flagged

#### Scenario: Review file contains no content text
- **GIVEN** the committed `content/topic-review.md`
- **WHEN** a unit test parses its entries
- **THEN** each entry has only question ID, proposed topic key and owner decision
- **AND** no entry contains question text, option text or an image description

#### Scenario: Undecided entry blocks the content done claim
- **GIVEN** a `content/topic-review.md` in which one entry's owner decision is empty
- **WHEN** the review-decision check runs before the content scope is claimed done
- **THEN** the check exits non-zero and names that question ID

#### Scenario: Overriding decision is reflected in the mapping
- **GIVEN** a review entry with proposed topic "Mensch und Gesellschaft" and owner decision "Leben in der Demokratie"
- **WHEN** the consistency check compares `content/topic-review.md` and `content/topic-mapping.json`
- **THEN** it passes only if the mapping entry for that ID has topic "Leben in der Demokratie"
- **AND** with the mapping still on "Mensch und Gesellschaft" it fails and names the ID

#### Scenario: Nothing flagged yields an empty review file
- **GIVEN** a mapping in which no entry is flagged
- **WHEN** the comparison runs
- **THEN** it passes with a review file of 0 entries

### Requirement: Exam content stays German

Exam content (question text, answer options, image text alternatives, the answer quoted in S4 feedback, S8
content and the answers quoted on S9) SHALL always be shown in the German dataset wording and marked `lang="de"`,
whatever the app language; it SHALL never be translated. This requirement owns these screen checks.

Covers: FR-9, NFR-27

#### Scenario: Content stays German in the Russian UI
- **GIVEN** a practice question is open on S4 and the app language is Русский
- **WHEN** the screen renders
- **THEN** `<html lang>` is "ru"
- **AND** the question text element and the answer option group carry `lang="de"`
- **AND** the question text and the 4 option texts equal the German dataset strings

#### Scenario: Image text alternative stays German in the Russian UI
- **GIVEN** a practice image question is open on S4 and an exam image question on S8, with app language Русский
- **WHEN** each screen renders
- **THEN** the image text alternative equals the German dataset string and carries, or inherits from an ancestor below `<html>`, `lang="de"`

#### Scenario: Content marked German in the English exam
- **GIVEN** an exam question is open on S8 with app language English
- **WHEN** the screen renders
- **THEN** the question text element and the answer option group carry `lang="de"` and their texts equal the German dataset strings

#### Scenario: Quoted correct answer in practice feedback is German
- **GIVEN** app language English, the learner answered a practice question incorrectly on S4 and activated the check
- **WHEN** the feedback shows the correct answer
- **THEN** the quoted option text equals the German dataset string and carries `lang="de"`

#### Scenario: Quoted answers on the exam result are German
- **GIVEN** app language Русский and a submitted exam whose result review (Design: S9) lists a question answered incorrectly
- **WHEN** the review entry renders
- **THEN** the learner's quoted answer and the quoted correct answer equal the German dataset strings and each carries `lang="de"`

#### Scenario: Exam content is not in the UI string catalogues
- **GIVEN** the de, en and ru UI string catalogues and the synthetic fixture in `content/fixture/`
- **WHEN** a unit test compares them
- **THEN** no fixture question text, option text or image description occurs in any catalogue
- **AND** no catalogue string matches `^Synthetische (Frage|Antwort|Bildbeschreibung) `
- **AND** the S11c note that questions stay German is tested under FR-14 (owned by `app-shell`)

### Requirement: Official names are never translated

The official terms BAMF, Bundestag, Bundesrat, Grundgesetz, "Leben in Deutschland", "Einbürgerungstest" and the
16 Bundesland names SHALL appear only in their German form in every app language and SHALL never be translated
or paraphrased; topic labels are UI labels (see FR-28, owned by `practice-modes`).

Covers: NFR-27

#### Scenario: Listed terms survive in English and Russian strings
- **GIVEN** the de, en and ru UI string catalogues
- **WHEN** a unit test checks, for each term BAMF, Bundestag, Bundesrat, Grundgesetz, "Leben in Deutschland", "Einbürgerungstest" and each of the 16 Bundesland names, every de string containing it
- **THEN** the en and ru counterparts contain the same term verbatim
- **AND** the app name is "Leben in Deutschland" in all three catalogues

#### Scenario: No translated forms in English and Russian strings
- **GIVEN** the en and ru UI string catalogues
- **WHEN** a unit test searches them with a denylist of translated forms
- **THEN** none occurs; the denylist contains at least "Federal Parliament", "Federal Council", "Basic Law", "Life in Germany", "naturalisation test", "naturalization test", "Bavaria", "North Rhine-Westphalia", "Thuringia", "Бундестаг", "Бундесрат", "Основной закон", "Жизнь в Германии", "Бавария", "Северный Рейн-Вестфалия", "Тюрингия"

#### Scenario: Bundesland list stays German in Russian
- **GIVEN** the Bundesland list on the welcome screen (Design: S1) with app language Русский
- **WHEN** it renders
- **THEN** the 16 option labels are exactly Baden-Württemberg, Bayern, Berlin, Brandenburg, Bremen, Hamburg, Hessen, Mecklenburg-Vorpommern, Niedersachsen, Nordrhein-Westfalen, Rheinland-Pfalz, Saarland, Sachsen, Sachsen-Anhalt, Schleswig-Holstein, Thüringen
