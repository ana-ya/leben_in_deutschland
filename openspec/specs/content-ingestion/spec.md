# content-ingestion Specification

## Purpose

Keep all third-party content (BAMF catalogue texts and images, the lid-einbuergerung.de answer key and its hand resolutions) out of the public repository, as required by the G1 redistribution condition, while letting every developer run the app on the real catalogue: a local `npm run content:ingest` builds a git-ignored dataset from verified source PDFs, the app shows the setup screen S0 when that dataset is missing or incomplete, a commit guard blocks committing sources, generated content or hand resolutions, and CI and tests run on a committed synthetic fixture. Content is data, separate from UI code (NFR-37), checked by `npm run content:check` (NFR-32, NFR-34).
Paths used by this spec (decided here so the scenarios are decidable): source folder `docs/input/sources/`; generated output folder `content/generated/`; hand-resolution file `content/local/answer-resolutions.json`; dataset schema `content/schema/`; synthetic fixture `content/fixture/` (including its synthetic image files); topic mapping `content/topic-mapping.json`; topic review file `content/topic-review.md`; content-check summary report `docs/qa/content-check-report.md`. The app reads the dataset from one data directory configured by the environment variable `CONTENT_DIR` (default `content/generated`), resolved by a single loader module `lib/content/loader.ts`. A complete dataset passes the NFR-32 structural checks; an "incomplete" dataset is one that fails them (the same definition is used by question-catalogue). Scenarios marked "(local only; CI uses the synthetic fixture, FR-88)" need the real generated dataset or source PDFs. Text assertions normalise whitespace (U+00A0 equals a space).
Out of scope: any runtime connection to BAMF or other content sources (TC-3); independent verification of the answer key (BC-12, public-deployment gate NFR-33); the topic classification and its review content (see FR-7 and FR-82, owned by question-catalogue); the README attribution and licence text (see FR-80, owned by information-and-legal). Planning item, not a requirement of this spec: per A-35, screenshots, recordings and screenshot-review evidence taken against the real local dataset would show BAMF content, so committed UI evidence should use the synthetic fixture; the FR-87 commit guard does not detect such images. A-33 applies: on a new machine the hand resolutions must be recreated or copied privately before a complete dataset exists.

## Requirements

### Requirement: Local ingestion command generates the dataset

The project SHALL provide a documented command `npm run content:ingest` that reads the locally downloaded BAMF catalogue PDF and the third-party answer PDF from the git-ignored source folder and generates the dataset (460 questions with options, extracted images with text alternatives, answer key) into the git-ignored output folder that the app reads.

Covers: FR-83, NFR-37

#### Scenario: Successful ingestion writes a complete dataset (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** both source PDFs are in `docs/input/sources/` with their recorded SHA-256 hashes
- **AND** `content/local/answer-resolutions.json` resolves every answer-key entry that does not match automatically
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the command exits with code 0
- **AND** `content/generated/` contains 460 questions (300 general, 16 × 10 Bundesland), each with 4 options and exactly one correct answer, and 21 image questions each with an image file and a text alternative
- **AND** `git status --porcelain` lists no new or modified path under `docs/input/sources/`, `content/generated/` or `content/local/`

#### Scenario: App reads the generated dataset (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a successful ingestion has written `content/generated/` and `CONTENT_DIR` is unset
- **WHEN** the app is started with `npm run dev` and the learner opens a practice question
- **THEN** the question text and options shown equal the entry with the same question ID in `content/generated/`
- **AND** no network request goes to a BAMF host or any other content source

### Requirement: Source files are verified before generation

Before generating, the ingestion SHALL check each source file against its SHA-256 hash recorded in `docs/input/sources/README.md` and check that the catalogue reads "Stand 07.05.2025"; if a file is missing or differs, it MUST stop with a non-zero exit code without writing a dataset and print which file is affected, where to download it and where to place it.

Covers: FR-84

#### Scenario: Catalogue PDF is missing

- **GIVEN** the catalogue PDF is absent from `docs/input/sources/` and the answer PDF is present with its recorded hash
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the command exits with a non-zero code
- **AND** the output names the catalogue file name, the public BAMF download URL recorded in `docs/input/sources/README.md` and the expected path `docs/input/sources/<file name>`
- **AND** no file in `content/generated/` is created or modified

#### Scenario: Answer PDF hash differs

- **GIVEN** the answer PDF in `docs/input/sources/` has a SHA-256 hash different from the one recorded in `docs/input/sources/README.md`
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the command exits with a non-zero code
- **AND** the output names the answer PDF as the affected file, shows the expected and the actual hash, and states where to obtain the file and where to place it
- **AND** every file already in `content/generated/` keeps its previous content

#### Scenario: Catalogue version is not "Stand 07.05.2025"

- **GIVEN** a catalogue file whose text does not contain "Stand 07.05.2025" (test double with a matching hash override)
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the command exits with a non-zero code, names the catalogue file and the expected version "Stand 07.05.2025", and writes no file to `content/generated/`

### Requirement: Hand resolutions for unmatched answers

The answer-key entries that do not match automatically (46 at present) SHALL be resolved from the git-ignored local file `content/local/answer-resolutions.json`, which the ingestion applies; if any entry remains unresolved, the ingestion MUST stop with a non-zero exit code without writing a dataset and list the affected question IDs.

Covers: FR-89

#### Scenario: All unmatched entries are resolved by hand (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** 414 entries match automatically and `content/local/answer-resolutions.json` holds a resolution for each of the other 46 question IDs
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the generated answer key contains exactly one correct option for each of the 460 questions

#### Scenario: Unresolved entries stop the ingestion

- **GIVEN** the hand-resolution file lacks resolutions for 2 of the unmatched question IDs
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the command exits with a non-zero code
- **AND** the output lists exactly those 2 question IDs
- **AND** no file in `content/generated/` is created or modified

#### Scenario: Hand-resolution file is missing on a new machine

- **GIVEN** a fresh clone with both source PDFs in place but no `content/local/answer-resolutions.json`
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the command exits with a non-zero code and lists every question ID that did not match automatically
- **AND** no file in `content/generated/` is created

#### Scenario: Hand-resolution file is git-ignored

- **GIVEN** the committed `.gitignore`
- **WHEN** `git check-ignore content/local/answer-resolutions.json` is run
- **THEN** it exits with code 0 and prints the path

### Requirement: README documents the content setup

The repository README SHALL document the content setup: where to download the BAMF catalogue (public URL) and the third-party answer PDF, where to place both files, how to run the ingestion, and that the source files and the generated content must not be committed.

Covers: FR-85

#### Scenario: README contains every setup item

- **GIVEN** the committed `README.md`
- **WHEN** an automated README check reads it
- **THEN** it finds the public BAMF catalogue URL recorded in `docs/input/sources/README.md`, the name lid-einbuergerung.de for the answer PDF, the path `docs/input/sources/`, the command `npm run content:ingest`, and a statement that the source files and the generated content must not be committed

#### Scenario: README setup steps reach a working app (manual, local only)

- **GIVEN** a fresh clone, both source PDFs downloaded from the locations named in the README, and a complete `content/local/answer-resolutions.json`
- **WHEN** a developer executes, in order, only the shell commands given in the README's content-setup section
- **THEN** `npm run content:ingest` exits with code 0
- **AND** opening the app shows the welcome screen S1 with the heading of S1, not the S0 heading "Inhalte fehlen"

### Requirement: Setup needed screen when the dataset is missing or incomplete

When the dataset in the configured data directory is missing or incomplete (fails the NFR-32 structural checks), the app SHALL NOT crash and SHALL show the setup screen (Design: S0) as the error state of the whole app: logo, warning icon, title, body pointing to the README, three numbered steps including `npm run content:ingest`, and a reload button; it MUST show no navigation.

Covers: FR-86

#### Scenario: Dataset folder is absent (German)

- **GIVEN** `CONTENT_DIR` points to a directory that does not exist and no app language is stored
- **WHEN** the learner opens `/`
- **THEN** the response has HTTP status 200 and shows the `h1` "Inhalte fehlen" (Design: S0)
- **AND** the body reads "Die Fragen sind auf diesem Rechner noch nicht eingerichtet. Lade die beiden Quell-PDFs herunter und führe den Import aus, wie in der README beschrieben."
- **AND** an ordered list shows exactly 3 items: "BAMF-Fragenkatalog und Antwort-PDF in den Quellordner legen", "npm run content:ingest ausführen" with `npm run content:ingest` inside a `code` element, and "Die App neu laden"
- **AND** a button "Neu laden" is shown
- **AND** no bottom navigation, tab bar or language switch is rendered

#### Scenario: Setup screen in English

- **GIVEN** the stored app language is English and the dataset is missing
- **WHEN** the learner opens `/`
- **THEN** S0 shows the `h1` "Content missing", the body "The questions are not set up on this computer yet. Download the two source PDFs and run the import, as described in the README.", the 3 steps "Put the BAMF catalogue and the answer PDF in the source folder", "Run npm run content:ingest", "Reload the app", and the button "Reload"

#### Scenario: Setup screen in Russian

- **GIVEN** the stored app language is Russian and the dataset is missing
- **WHEN** the learner opens `/`
- **THEN** S0 shows the `h1` "Нет содержимого", the body "Вопросы на этом компьютере ещё не подготовлены. Скачайте оба исходных PDF и запустите импорт, как описано в README.", the 3 steps "Положите каталог BAMF и PDF с ответами в папку источников", "Выполните npm run content:ingest", "Перезагрузите приложение", and the button "Перезагрузить"

#### Scenario: Dataset is incomplete

- **GIVEN** `CONTENT_DIR` points to a copy of the synthetic fixture with one question removed (459 questions), or with the answer-key file deleted
- **WHEN** the learner opens `/` and then a practice or exam route
- **THEN** each route shows the S0 `h1` "Inhalte fehlen" instead of a practice or exam screen
- **AND** no uncaught error appears in the browser console and no framework error overlay or error page is shown

#### Scenario: Reload after running the ingestion

- **GIVEN** the setup screen S0 is shown
- **AND** a complete dataset has since been placed in the configured data directory
- **WHEN** the learner activates "Neu laden"
- **THEN** the page reloads and shows the welcome screen S1, or Start S2 if a Bundesland is already stored

#### Scenario: Setup screen structure

- **GIVEN** the setup screen S0 is shown
- **WHEN** its structure is inspected
- **THEN** the page has exactly one `h1` and "Neu laden" is a `button` reachable with the Tab key
- **AND** its axe scan is part of the NFR-18 gate (see NFR-18, owned by app-shell), not restated here

### Requirement: Commit guard against third-party content

A commit guard SHALL consist of a pre-commit hook and a repository check that CI also runs; it MUST fail if source PDFs, generated content (question or option text, images, image descriptions, answer key) or the hand-resolution file are staged or tracked, and the source, generated and local folders MUST be listed in `.gitignore`. Screenshots or recordings (A-35) are outside its scope.

Covers: FR-87

#### Scenario: Staged source PDF blocks the commit

- **GIVEN** a PDF under `docs/input/sources/` is added with `git add -f`
- **WHEN** the developer runs `git commit`
- **THEN** the pre-commit hook exits non-zero, no commit is created, and the output names the offending path

#### Scenario: Staged generated content blocks the commit

- **GIVEN** a file under `content/generated/` (question data, an extracted image, an image description or the answer key) is added with `git add -f`
- **WHEN** the developer runs `git commit`
- **THEN** the pre-commit hook exits non-zero, no commit is created, and the output names the offending path

#### Scenario: Force-added hand-resolution file blocks the commit

- **GIVEN** `content/local/answer-resolutions.json` is added with `git add -f`
- **WHEN** the developer runs `git commit`
- **THEN** the pre-commit hook exits non-zero, no commit is created, and the output names `content/local/answer-resolutions.json`

#### Scenario: Catalogue text copied outside the content folders blocks the commit (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a complete generated dataset is present in `content/generated/`
- **AND** a staged file outside `docs/input/sources/`, `content/generated/` and `content/local/` (for example a test file) contains the text of a generated question or option
- **WHEN** the developer runs `git commit`
- **THEN** the pre-commit hook exits non-zero, no commit is created, and the output names that file's path and the question ID, without printing the matched text

#### Scenario: Tracked content fails the CI repository check

- **GIVEN** a branch whose tree tracks a file under `docs/input/sources/` ending in `.pdf`, a file under `content/generated/`, or `content/local/answer-resolutions.json`
- **WHEN** the repository check runs in CI
- **THEN** the CI job fails and the log names the offending path

#### Scenario: CI check enforces path rules only

- **GIVEN** a CI runner with no generated dataset
- **WHEN** the repository check runs
- **THEN** it applies only the path and glob rules for `docs/input/sources/*.pdf`, `content/generated/**` and `content/local/**`, reports that the text scan was skipped because no local dataset is present, and exits with code 0 on a tree that tracks none of these paths

#### Scenario: Ignore rules cover source, output and local folders

- **GIVEN** the committed `.gitignore`
- **WHEN** `git check-ignore` is run on `docs/input/sources/example.pdf`, `content/generated/example.json` and `content/local/answer-resolutions.json`
- **THEN** all 3 paths are reported as ignored

### Requirement: Committed synthetic fixture for CI and tests

CI and all automated tests SHALL use the committed synthetic fixture `content/fixture/` with the same structure and schema as the generated dataset (questions, options, answer key, image references with text alternatives, topic mapping by ID) and project-owned synthetic image files; it MUST contain no BAMF or third-party text or images, and CI MUST NOT need the source PDFs.

Covers: FR-88

#### Scenario: Fixture has the full dataset structure

- **GIVEN** the committed `content/fixture/`
- **WHEN** it is validated against the schema in `content/schema/`
- **THEN** validation passes
- **AND** it contains 460 questions: 300 general questions spread over the 3 general topics and 16 × 10 Bundesland questions, each with 4 options and exactly one correct answer
- **AND** 21 image questions each reference an image file that exists under `content/fixture/` and carry a text alternative

#### Scenario: Fixture text matches the synthetic pattern

- **GIVEN** the committed `content/fixture/`
- **WHEN** every question text, option text and image text alternative is read
- **THEN** each string matches the regular expression `^Synthetische (Frage|Antwort|Bildbeschreibung) [A-Z0-9-]{1,12}( [A-D])?$`

#### Scenario: Fixture images are project-owned synthetic files (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** the image files under `content/fixture/`
- **WHEN** their SHA-256 hashes are compared with the hashes of the images in `content/generated/`
- **THEN** no hash matches

#### Scenario: Fixture shares no text with the generated dataset (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** both `content/fixture/` and a complete `content/generated/` are present
- **WHEN** their question, option and text-alternative strings are compared
- **THEN** no string occurs in both

#### Scenario: CI runs without source PDFs

- **GIVEN** a CI runner with no file under `docs/input/sources/*.pdf` and no `content/generated/`
- **WHEN** CI runs lint, unit tests, e2e tests and the build with `CONTENT_DIR=content/fixture`
- **THEN** all of them exit with code 0 and none reports a missing source PDF or generated dataset

### Requirement: Automated dataset check

A documented command `npm run content:check` SHALL run the structural dataset checks on the locally generated dataset and MUST write a summary report with counts and pass/fail only, containing no content text; in CI the same structural checks MUST run on the synthetic fixture with the fixture's own expected counts.

Covers: NFR-32

#### Scenario: Local check passes on a complete dataset (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a complete dataset in `content/generated/`
- **WHEN** the developer runs `npm run content:check`
- **THEN** it exits with code 0 and writes `docs/qa/content-check-report.md` listing each check with its count and "pass"
- **AND** the checks reported are: 460 questions; 300 general; 16 × 10 Bundesland; 4 options per question; exactly one correct answer per question; a topic for every general question; an image and a text alternative for every image question

#### Scenario: Check fails on a broken dataset

- **GIVEN** a copy of the synthetic fixture in which one question has 3 options and one general question has no topic, pointed to by `CONTENT_DIR`
- **WHEN** the structural check runs on it
- **THEN** it exits with a non-zero code and the report marks both checks "fail" with the affected question IDs

#### Scenario: Report contains no content text (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** `docs/qa/content-check-report.md` written by `npm run content:check`
- **WHEN** it is compared with the question, option and image-description strings of `content/generated/`
- **THEN** none of those strings occurs in the report; only check names, counts, pass/fail and question IDs appear

#### Scenario: Missing dataset is a failure, not a pass (derived)

- **GIVEN** no dataset exists in `content/generated/`
- **WHEN** the developer runs `npm run content:check`
- **THEN** it exits with a non-zero code and states that the dataset is missing; it never reports "pass" over 0 questions

#### Scenario: CI runs the structural checks on the fixture

- **GIVEN** the CI pipeline
- **WHEN** the content check job runs
- **THEN** it applies the same structural checks to `content/fixture/` with the fixture's declared expected counts, and the job fails if any check fails

### Requirement: Word-for-word comparison with the catalogue PDF

As part of `npm run content:check`, an automated comparison SHALL check every question and option text of the generated dataset word for word against the git-ignored catalogue PDF (Stand 07.05.2025); it MUST run locally only and MUST NOT run in CI.

Covers: NFR-34

#### Scenario: Texts match the catalogue (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a complete dataset in `content/generated/` and the verified catalogue PDF in `docs/input/sources/`
- **WHEN** the developer runs `npm run content:check`
- **THEN** the comparison reports 460 questions and 1,840 options compared and 0 mismatches

#### Scenario: A mismatch is reported by ID and position only (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a generated dataset in which the text of option C of one question was altered
- **WHEN** the developer runs `npm run content:check`
- **THEN** it exits with a non-zero code
- **AND** both the terminal output and `docs/qa/content-check-report.md` name only the question ID and the option position "C" for the mismatch, and contain neither the dataset text nor the catalogue text

#### Scenario: Catalogue PDF unavailable (derived)

- **GIVEN** a generated dataset but no catalogue PDF in `docs/input/sources/`
- **WHEN** the developer runs `npm run content:check`
- **THEN** it exits with a non-zero code and reports the word-for-word comparison as "not run" with a pointer to the README download step, never as "pass"

#### Scenario: Comparison is not part of CI

- **GIVEN** the CI workflow definitions under `.github/workflows/`
- **WHEN** they are inspected
- **THEN** no job runs the word-for-word comparison or references a file under `docs/input/sources/`

### Requirement: Content is data separate from UI code

Catalogue content SHALL be data, separate from UI code, so that a catalogue update needs no component change; the app MUST read it only through `lib/content/loader.ts` from the directory set by `CONTENT_DIR`, the generated dataset MUST live only in the git-ignored output folder, and only project-owned data MUST be versioned.

Covers: NFR-37

#### Scenario: Switching datasets needs no code change

- **GIVEN** the app built once from the committed code
- **WHEN** it is started with `CONTENT_DIR=content/fixture` and then with `CONTENT_DIR` pointing to a second schema-valid synthetic dataset whose question texts differ
- **THEN** each run shows the question texts of its own directory for the same question ID, with no file under `app/`, `components/` or `lib/` changed between the runs

#### Scenario: Only the loader reads the data directory

- **GIVEN** the committed source under `app/`, `components/` and `lib/`
- **WHEN** it is searched for references to `CONTENT_DIR`, `content/generated` or `content/fixture`
- **THEN** the only matches are in `lib/content/loader.ts` and in test or configuration files

#### Scenario: Components hold no catalogue content (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** the committed source under `app/`, `components/` and `lib/` and a complete `content/generated/`
- **WHEN** the source is searched for the question and option strings of `content/generated/`
- **THEN** no match is found

#### Scenario: Only project-owned data is tracked

- **GIVEN** the repository tree
- **WHEN** `git ls-files content docs/qa/content-check-report.md` is run
- **THEN** every listed path matches one of `content/schema/**`, `content/fixture/**`, `content/topic-mapping.json`, `content/topic-review.md` or `docs/qa/content-check-report.md`
- **AND** no path under `content/generated/` or `content/local/` is listed
