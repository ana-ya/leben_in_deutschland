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
- **AND** `content/generated/` contains 460 questions (300 general, 16 × 10 Bundesland), each with 4 options and exactly one correct answer, and 43 image questions: 24 with one question image and 19 with an image on each of their 4 options, 100 image files in total, each with a non-empty text alternative
- **AND** `git status --porcelain` lists no new or modified path under `docs/input/sources/`, `content/generated/` or `content/local/`

#### Scenario: App reads the generated dataset (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a successful ingestion has written `content/generated/` and `CONTENT_DIR` is unset
- **WHEN** the app is started with `npm run dev` and the learner opens a practice question
- **THEN** the question text and options shown equal the entry with the same question ID in `content/generated/`
- **AND** no network request goes to a BAMF host or any other content source

#### Scenario: A stray catalogue line stops the ingestion instead of being merged

- **GIVEN** synthetic catalogue text items in which, below option B of question G-010, a line sits neither in the option column nor within the continuation line gap of option B
- **WHEN** the catalogue parser runs on them
- **THEN** it reports a parse error naming G-010 and does not append the line to any option or question text
- **AND** the ingestion exits with a non-zero code and writes nothing to `content/generated/`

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

The answer-key entries that do not match automatically (their number is measured per run; design D5 records the current figure) and the image text alternatives not taken from the catalogue SHALL be resolved from the git-ignored local file `content/local/answer-resolutions.json`, which the ingestion applies; if an entry or image text alternative remains unresolved, the ingestion MUST stop with a non-zero exit code, write no dataset and list the affected IDs.

Covers: FR-89

#### Scenario: All unmatched entries are resolved by hand (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** N of the 460 answer-key entries match automatically and `content/local/answer-resolutions.json` holds a resolution for each of the other 460 − N question IDs
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the generated answer key contains exactly one correct option for each of the 460 questions
- **AND** the printed counts state N automatic matches and 460 − N hand resolutions, and the two add up to 460

#### Scenario: Unresolved entries stop the ingestion

- **GIVEN** the hand-resolution file lacks resolutions for 2 of the unmatched question IDs
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the command exits with a non-zero code
- **AND** the output lists exactly those 2 question IDs
- **AND** no file in `content/generated/` is created or modified

#### Scenario: Hand-resolution file is missing on a new machine

- **GIVEN** a fresh clone with both source PDFs in place but no `content/local/answer-resolutions.json`
- **AND** at least one answer-key entry does not match automatically
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the command exits with a non-zero code and lists every question ID that did not match automatically
- **AND** no file in `content/generated/` is created

#### Scenario: No hand-resolution file is needed when everything resolves automatically

- **GIVEN** both source PDFs are verified, every answer-key entry matches automatically and every image has a catalogue text alternative
- **AND** no `content/local/answer-resolutions.json` exists
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the command succeeds and reports 460 automatic matches and 0 hand resolutions
- **AND** the generated dataset passes its intrinsic structural checks

#### Scenario: Image without a text alternative stops the ingestion

- **GIVEN** the catalogue yields no text alternative for option image 2 of question BY-01 and the hand-resolution file has no description for image `BY-01-2`
- **WHEN** the developer runs `npm run content:ingest`
- **THEN** the command exits with a non-zero code
- **AND** the output lists the image ID `BY-01-2` and no description text
- **AND** no file in `content/generated/` is created or modified

#### Scenario: Hand description fills a missing text alternative

- **GIVEN** the catalogue yields no text alternative for image `G-055` and the hand-resolution file holds a non-empty German description for `G-055`
- **WHEN** the developer runs `npm run content:ingest` with all other entries resolved
- **THEN** the command exits with code 0 and the question image of G-055 in `content/generated/` has that description as its text alternative

#### Scenario: Hand description for an image the catalogue already describes is an error

- **GIVEN** the catalogue yields a text alternative for image `G-070` and the hand-resolution file also holds a description for `G-070`
- **WHEN** the developer runs `npm run content:ingest` with all other entries resolved
- **THEN** the command exits with a non-zero code and lists the image ID `G-070` as already described by the catalogue, without printing either description
- **AND** no file in `content/generated/` is created or modified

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
- **THEN** it finds the public BAMF catalogue URL recorded in `docs/input/sources/README.md`, the name lid-einbuergerung.de for the answer PDF, the path `docs/input/sources/`, the command `npm run content:ingest`, a statement that the source files and the generated content must not be committed, and a setup step that points to `docs/content-preparation.md` for creating the root `content/topic-mapping.json` and `content/topic-review.md`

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

A commit guard SHALL consist of a pre-commit hook and a repository check that CI also runs; it MUST fail if source PDFs, generated content (question or option text, images, image descriptions, answer key) or the hand-resolution file are staged or tracked, by path or by content, and the source, generated and local folders MUST be listed in `.gitignore`. Screenshots or recordings (A-35) are outside its scope.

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

#### Scenario: Protected paths match regardless of letter case

- **GIVEN** the paths `DOCS/Input/Sources/Katalog.PDF`, `Content/Generated/questions.json` and `content/LOCAL/answer-resolutions.json`
- **WHEN** the guard's path rules are applied to them
- **THEN** all 3 paths are reported as violations, each with its rule

#### Scenario: Renamed source PDF is blocked by its hash, also in CI

- **GIVEN** no local dataset and a file whose SHA-256 equals one of the two hashes recorded in `docs/input/sources/README.md`, staged as `tests/data/sample.bin`
- **WHEN** the developer runs `git commit`, and separately the CI repository check runs on a tree that tracks the same blob
- **THEN** both fail and name `tests/data/sample.bin` as a copy of a source PDF, and no commit is created

#### Scenario: Copied generated image is blocked by its hash (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a complete generated dataset and a staged `public/picture.png` byte-identical to `content/generated/images/G-055.png`
- **WHEN** the developer runs `git commit`
- **THEN** the pre-commit hook exits non-zero, no commit is created, and the output names `public/picture.png` and the image key `G-055`

#### Scenario: Catalogue text copied outside the content folders blocks the commit (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a complete generated dataset with a question text of at least 8 words
- **AND** a staged file outside `docs/input/sources/`, `content/generated/`, `content/local/` and `content/fixture/` contains 8 consecutive words of that text, re-cased, with straight instead of typographic quotes and wrapped across lines inside an escaped string literal
- **WHEN** the developer runs `git commit`
- **THEN** the pre-commit hook exits non-zero, no commit is created, and the output names that file's path and the question ID, without printing the matched text

#### Scenario: Short catalogue string copied whole blocks the commit (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a complete generated dataset with an option text of 2 to 7 words and at least 20 normalised characters
- **AND** the whole option is not an exact canonical name from the existing 16-entry `LANDS` list (owner-approved exemption, 2026-12-02)
- **AND** a staged file outside the content folders contains that whole option text, bounded by non-word characters
- **WHEN** the developer runs `git commit`
- **THEN** the pre-commit hook exits non-zero and the output names the path and the question ID, without the text

#### Scenario: Strings below the 20-character floor and partial runs are not flagged (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a complete generated dataset and a staged file outside the content folders that contains (a) a whole option text of fewer than 20 normalised characters, (b) a whole one-word option text of 20 or more characters and (c) 7 consecutive words of a question text that has at least 8 words
- **WHEN** the developer runs `git commit` with nothing else staged
- **THEN** the text scan reports no violation for that file and the commit is created
- **AND** a file under a protected path is still blocked by the path rules whatever its length or content

#### Scenario: Answer-key dump blocks the commit (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a complete generated dataset and a staged file outside the content folders with at least 20 lines that each pair a question ID with an answer letter A–D or index 0–3, at least 90 % of which equal the generated answer key
- **WHEN** the developer runs `git commit`
- **THEN** the pre-commit hook exits non-zero, no commit is created, and the output names the path and the number of matching pairs only, with no question ID and no answer

#### Scenario: A few ID–answer pairs are not an answer-key leak (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a complete generated dataset and a staged test file with 5 lines pairing question IDs with answers that equal the generated key, and a second staged file with 40 such pairs of which at most 50 % equal the key
- **WHEN** the developer runs `git commit` with nothing else staged
- **THEN** the answer-key check flags neither file and the commit is created

#### Scenario: Absent dataset is a visible skip

- **GIVEN** a clone with no `content/generated/` directory and a tree with no protected path and no source PDF blob
- **WHEN** the pre-commit hook or the CI repository check runs
- **THEN** it exits with code 0 and prints that the text scan, the answer-key check and the image-hash check were skipped because no local dataset is present
- **AND** the path rules and the source PDF hash check still ran

#### Scenario: Corrupt or unreadable dataset fails closed (local only)

- **GIVEN** `content/generated/` exists but `questions.json` or `answers.json` in it is missing, not valid JSON or not readable
- **WHEN** the developer runs `git commit`
- **THEN** the pre-commit hook exits non-zero, no commit is created, and the output states that the content scan was NOT RUN because the local dataset is unreadable, naming the affected file path

#### Scenario: Files the text scan skips are reported

- **GIVEN** a complete generated dataset and a staged binary file `docs/diagram.png` and a staged text file larger than 5 MB
- **WHEN** the developer runs `git commit`
- **THEN** the output lists both paths with their skip reason ("binary" or "too large") and a skipped count separate from the scanned count
- **AND** the binary file is still checked against the source PDF and generated image hashes

#### Scenario: Tracked content fails the CI repository check

- **GIVEN** a branch whose tree tracks a file under `docs/input/sources/` ending in `.pdf`, a file under `content/generated/`, or `content/local/answer-resolutions.json`
- **WHEN** the repository check runs in CI
- **THEN** the CI job fails and the log names the offending path

#### Scenario: CI check enforces path rules only

- **GIVEN** a CI runner with no generated dataset
- **WHEN** the repository check runs
- **THEN** it applies the case-insensitive path rules for `docs/input/sources/*.pdf`, `content/generated/**` and `content/local/**` and the source PDF hash check to every tracked blob
- **AND** it reports the dataset-dependent checks as skipped because no local dataset is present, and exits with code 0 on a tree that tracks none of these paths or blobs
- **AND** "path rules only" means no dataset-dependent rule runs in CI: the source PDF hash check needs only the hashes recorded in `docs/input/sources/README.md`

#### Scenario: Installing dependencies activates the hook

- **GIVEN** a fresh clone
- **WHEN** the developer runs `npm ci` (or `npm install`)
- **THEN** `git config core.hooksPath` prints `.githooks`, so the pre-commit guard runs on the next commit

#### Scenario: Ignore rules cover source, output and local folders

- **GIVEN** the committed `.gitignore`
- **WHEN** `git check-ignore` is run on `docs/input/sources/example.pdf`, `content/generated/example.json` and `content/local/answer-resolutions.json`
- **THEN** all 3 paths are reported as ignored

### Requirement: Committed synthetic fixture for CI and tests

CI and all automated tests SHALL use the committed synthetic fixture `content/fixture/` with the same structure and schema as the generated dataset (questions, options, answer key, image references with text alternatives, topic mapping by ID), including both image structures (question images and picture options), and project-owned synthetic image files; it MUST contain no BAMF or third-party text or images, and CI MUST NOT need the source PDFs.

Covers: FR-88

#### Scenario: Fixture has the full dataset structure

- **GIVEN** the committed `content/fixture/`
- **WHEN** it is validated against the schema in `content/schema/`
- **THEN** validation passes
- **AND** it contains 460 questions: 300 general questions spread over the 3 general topics and 16 × 10 Bundesland questions, each with 4 options and exactly one correct answer
- **AND** 24 questions carry one question image and 19 questions carry an image on each of their 4 options, so 100 image references in total
- **AND** each image reference resolves to a distinct project-owned PNG under `content/fixture/images/` and carries a non-empty text alternative

#### Scenario: Fixture mirrors the real image question IDs

- **GIVEN** the committed `content/fixture/`
- **WHEN** a unit test lists the questions with a question image and the questions with picture options
- **THEN** the question-image IDs are G-055, G-070, G-130, G-176, G-181, G-187, G-216, G-235 and `<Land>-08` for each of the 16 Länder
- **AND** the picture-option IDs are G-021, G-209, G-226 and `<Land>-01` for each of the 16 Länder
- **AND** no fixture question has both a question image and option images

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
- **AND** verification is partial in slice 1 (lint and unit tests); slice 2 points the CI build and e2e run at the fixture (CF-07, deferred)

### Requirement: Automated dataset check

A documented command `npm run content:check` SHALL run the structural dataset checks on the locally generated dataset and MUST write a summary report with counts and pass/fail only, containing no content text; in CI the same structural checks MUST run on the synthetic fixture with the fixture's own expected counts.

Covers: NFR-32

#### Scenario: Local check passes on a complete dataset (local only; CI uses the synthetic fixture, FR-88)

- **GIVEN** a complete dataset in `content/generated/`
- **WHEN** the developer runs `npm run content:check`
- **THEN** it exits with code 0 and writes `docs/qa/content-check-report.md` listing each check with its count and "pass"
- **AND** the checks reported are: 460 questions; 300 general; 16 × 10 Bundesland; 4 options per question; exactly one correct answer per question; a topic for every general question; 24 question images each with a text alternative; 19 picture-option questions each with an image and a text alternative on all 4 options; 100 images and 100 text alternatives in total

#### Scenario: Check fails on a broken picture-option question

- **GIVEN** a copy of the synthetic fixture in which option C of BY-01 has no image and option A of G-021 has an empty text alternative, pointed to by `CONTENT_DIR`
- **WHEN** the structural check runs on it
- **THEN** it exits with a non-zero code and the report marks the image checks "fail", naming BY-01 with option C and G-021 with option A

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

#### Scenario: Check output prints only labels that match the ID schema

- **GIVEN** a copy of the synthetic fixture in which the `id` field of the 17th question holds a sentence instead of an ID matching `^(G-[0-9]{3}|[A-Z]{2}-(0[1-9]|10))$`, pointed to by `CONTENT_DIR`
- **WHEN** the structural check runs on it
- **THEN** it exits with a non-zero code, and both the terminal output and the report refer to that entry by its position (question 17) and contain no part of the `id` value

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

#### Scenario: Line-break hyphenation does not cause a mismatch (unit test on synthetic text)

- **GIVEN** a synthetic catalogue text that breaks a word across two printed lines with a hyphen, and a dataset text holding the word joined without that hyphen, and a second pair in which the dataset holds the line-end hyphen and the catalogue does not
- **WHEN** the comparison runs
- **THEN** it reports 0 mismatches for both pairs
- **AND** a dataset text that differs in any other character from the catalogue text still reports a mismatch with its ID and position

#### Scenario: A short option matches only as a whole token (unit test on synthetic text)

- **GIVEN** a synthetic question whose option C is "7" in the dataset while the catalogue window of that question contains "17" and no standalone "7"
- **WHEN** the comparison runs
- **THEN** it reports a mismatch for that question ID at position "C"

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
- **AND** exact canonical names from the existing 16-entry `LANDS` list are excluded from this string search (owner-approved 2026-12-02; longer passages containing a name are not excluded)
- **WHEN** the source is searched for the question and option strings of `content/generated/`
- **THEN** no match is found

#### Scenario: Only project-owned data is tracked

- **GIVEN** the repository tree
- **WHEN** `git ls-files content docs/qa/content-check-report.md` is run
- **THEN** every listed path matches one of `content/schema/**`, `content/fixture/**`, `content/topic-mapping.json`, `content/topic-review.md` or `docs/qa/content-check-report.md`
- **AND** no path under `content/generated/` or `content/local/` is listed

### Requirement: Deterministic automatic answer matching

The ingestion SHALL treat an answer-key entry as matched automatically only when, after matching normalisation, the marked answer text equals exactly one of the question's 4 options, or the numeric-answer rule selects exactly one option; every other entry MUST stay unmatched for a hand resolution (FR-89), and the answer section MUST hold exactly one entry per catalogue question ID.

Covers: FR-3, FR-83, FR-89

#### Scenario: Marked text equals one option after normalisation

- **GIVEN** a synthetic question whose option B differs from the marked answer text only by typographic versus straight quotes, a dash variant, a no-break space and Unicode composition (NFC)
- **WHEN** the matcher runs
- **THEN** the entry is matched automatically with option B

#### Scenario: Marked text equal to two options stays unmatched

- **GIVEN** a synthetic question whose options A and C both equal the marked answer text after normalisation
- **WHEN** the matcher runs
- **THEN** the entry is unmatched and its question ID is listed for a hand resolution

#### Scenario: Numeric-answer rule selects the option the marked text ends in

- **GIVEN** a synthetic question whose 4 options are exactly "1", "2", "3" and "4" after normalisation, and a marked answer text that equals no option and ends in the standalone digit "3"
- **WHEN** the matcher runs
- **THEN** the entry is matched automatically with option C and counted as an automatic match

#### Scenario: Numeric-answer rule rejects ambiguous or non-numeric cases

- **GIVEN** synthetic questions, each with a marked text that equals no option: (a) options "1" to "4", marked text ends in "7"; (b) options "2", "2", "3", "4", marked text ends in "2"; (c) options "1", "2", "3", "10", marked text ends in "3"; (d) options "1" to "4", marked text ends in "12"; (e) options "1" to "4", marked text contains "3" but ends in a letter
- **WHEN** the matcher runs
- **THEN** all 5 entries are unmatched and their question IDs are listed for a hand resolution

#### Scenario: Answer section with a missing, duplicate or unknown entry stops the ingestion

- **GIVEN** synthetic answer text items that yield 459 entries, or a duplicate entry for G-100, or an entry for an ID not in the catalogue, or 15 instead of 16 Land sections
- **WHEN** the answer parser runs
- **THEN** it reports an integrity error naming the missing, duplicate or unknown ID or the section count
- **AND** the ingestion exits with a non-zero code and writes nothing to `content/generated/`

### Requirement: Slice 2 switches safely between complete and incomplete content
The root route SHALL select the shell only when the content loader reports a valid dataset and SHALL render the S0 setup state for missing or incomplete content without navigation or an uncaught error.

#### Scenario: Missing content shows setup instructions
- **GIVEN** `CONTENT_DIR` points to a missing directory
- **WHEN** the production root route is opened
- **THEN** the response is successful, the S0 heading and three README-directed setup steps are visible, and no navigation landmark is rendered

#### Scenario: Valid fixture shows the shell
- **GIVEN** `CONTENT_DIR=content/fixture`
- **WHEN** the production root route is opened
- **THEN** the shell is rendered and the app does not show the S0 missing-content message
