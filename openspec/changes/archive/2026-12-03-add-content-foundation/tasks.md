## 1. Dependencies and dataset schema

- [x] 1.1 Install `zod` ^4 (dependency) and `unpdf` 2.2.3 (devDependency, exact pin), as decided in ADR-0004
  (Accepted by the owner on 2026-12-01).
  Confirm that `npm audit --audit-level=high` stays clean.
- [x] 1.2 Add `"allowImportingTsExtensions": true` to `tsconfig.json`.
  - Add the ESLint rule `@typescript-eslint/consistent-type-imports` for `lib/content/**` and `scripts/content/**`.
  - Reason: design D1 (Node native type stripping).
- [x] 1.3 Add the npm scripts `content:ingest`, `content:check` and `content:generate`. Each runs
  `node scripts/content/<name>.ts`.
- [x] 1.4 Spike, local only, on the owner's machine (ADR-0004). Use `unpdf` to count:
  - the bold-font text items in the answer PDF;
  - the image XObjects per image question in the catalogue.

  Record the counts only, no text, in `openspec/changes/add-content-foundation/spike-evidence.txt`. If bold is not
  detectable or an image question does not have exactly 1 XObject, stop and amend ADR-0004 first.
  This spike is the go/no-go (OD-1). The documented fallback is `pdfjs-dist`.

  Done 2026-12-01. Evidence: `openspec/changes/add-content-foundation/spike-evidence.txt`. Result: bold GO (with
  `fontExtraProperties: true`); one XObject per image question NO-GO (43 image questions: 24 × 1 XObject,
  19 × 4 XObjects; 100 images; 1 header logo per page). ADR-0004 was amended and re-approved by the owner
  ("Amendment 2026-12-01", S1-7; `docs/qa/phase-4/slice-1-owner-decisions.md` S1-5 to S1-9) before any
  ingestion code is built.
- [x] 1.5 Extend `.gitignore` with `content/generated/` and `content/local/`. `docs/input/sources/*.pdf` is already
  in it.
- [x] 1.6 Write the zod schemas in `lib/content/schema.ts`:
  - manifest, image `{file, alt}`, option `{text, image?}`, question (4 option objects, `image?`, with the
    refinements "all 4 options or none carry an image" and "never both a question image and option images"),
    answers array, topic mapping (strict entries), answer resolutions with `imageDescriptions`;
  - the `z.infer` types in `lib/content/types.ts`;
  - the constants in `lib/content/lands.ts` (16 ISO codes and German names), `lib/content/topics.ts` (`politik`,
    `geschichte`, `gesellschaft`, S1-9) and `lib/content/images.ts` (the 24 question-image IDs and the 19
    picture-option IDs, S1-5).

  Data model: design § Data model.

## 2. Failing tests first (red), written from the spec before any implementation

Every test file carries its `// @trace` ids. Local-only suites skip with a printed reason when no dataset is present,
and FAIL when `CONTENT_LOCAL=1` is set and the dataset is missing.

- [x] 2.1 `lib/content/schema.test.ts`. Schemas accept valid shapes (a plain question, a question-image question
  and a picture-option question) and reject: a mapping entry with an extra field; an answer index of 4; a
  question with images on only 3 of its 4 options; a question with both a question image and option images; an
  image with an empty alt text; a topic key outside `politik`, `geschichte`, `gesellschaft`.
  `@trace FR-1, FR-2, FR-3, FR-4, FR-7, FR-88`
- [x] 2.2 `lib/content/validate.test.ts`. One case for each derived scenario, on in-memory fixture copies:
  - 3 or 5 options (names question number 7);
  - Hessen with 9 questions (names Hessen and the expected 10);
  - no correct answer, two correct answers, index 4;
  - an empty alt text or a missing image file, on the question image of G-055 and on option C of BY-01 (names
    the ID and, for the option, the letter);
  - picture-option question G-209 with images on only 3 options (names G-209);
  - a question image moved to an ID outside the FR-4 list, or removed from `<Land>-08` (names the ID);
  - an image file referenced twice, or an image file name that breaks the `images/<id>.png` /
    `images/<id>-<n>.png` rule;
  - image totals other than 43 questions, 24 question images, 19 × 4 option images, 100 files;
  - 459 questions;
  - a mapping that is unmapped, has an unknown key, a duplicate ID, an unknown ID, or a Land ID with a general
    topic (each names the ID);
  - manifest counts that differ from the constants;
  - the fixture passes every check.

  `@trace NFR-32, FR-1, FR-2, FR-3, FR-4, FR-7, FR-8`
- [x] 2.3 `lib/content/loader.test.ts`. Cases:
  - the fixture gives 300 general questions numbered 1–300, each once, with 4 non-empty options;
  - 160 Bundesland questions, 10 per Land, numbered 1–10 (Bayern has no 301–310);
  - 24 question images and 19 picture-option questions on the FR-4 IDs, 100 image references that resolve to
    distinct files with non-empty alt text;
  - the answer index of each picture-option question points to an option that carries an image;
  - Land questions have topic "Bundesland" and their own Land;
  - Bayern selection gives 310 relevant questions;
  - `CONTENT_DIR` default and override;
  - a missing directory gives `missing` without throwing;
  - a deleted answer file or a removed question gives `incomplete` with IDs;
  - a second synthetic dataset with different texts gives different text for the same ID (NFR-37 at loader
    level).

  `@trace FR-1, FR-2, FR-3, FR-4, FR-8, NFR-37`
- [x] 2.4 `lib/content/fixture.test.ts`. Cases:
  - every question, option and alt-text string matches
    `^Synthetische (Frage|Antwort|Bildbeschreibung) [A-Z0-9-]{1,12}( [A-D])?$`;
  - using `content/fixture/topic-mapping.json` (OD-2): the 300 general questions split into all 3 topics, each
    with at least 1;
  - the 100 image files exist under `content/fixture/images/` (24 named `<id>.png`, 76 named `<id>-<n>.png`),
    are pairwise distinct by hash, and no other file is in that folder;
  - the fixture's image IDs equal those in `lib/content/images.ts`;
  - the generator output equals the committed files (drift check);
  - the generated JSON Schema equals `content/schema/*` (drift check).

  `@trace FR-88, FR-7`
- [x] 2.5 `lib/content/topic-review.test.ts`. Cases:
  - parse the review table;
  - flagged mapping entries and review rows correspond 1:1, with no row for an unflagged ID;
  - rows contain only ID, proposed topic and decision;
  - an empty decision makes the check fail and names the ID;
  - an overriding decision must be reflected in the mapping, and a stale mapping fails with the ID;
  - no flags passes with 0 rows;
  - `content/fixture/topic-mapping.json` and `content/fixture/topic-review.md` pass, with all decisions made (OD-2);
  - the root `content/topic-mapping.json` and `content/topic-review.md`, if present, contain IDs, topic keys,
    flags and decisions only. Their completeness is checked locally by `content:check` (task 2.11), not in CI.

  `@trace FR-7, FR-82`
- [x] 2.6 `lib/content/ingest/sources.test.ts`. Cases:
  - the sources README parser extracts the file names, sha256 values, BAMF URL and publisher;
  - a missing catalogue gives a message naming the file name, the URL and `docs/input/sources/<file>`;
  - a different answer hash gives a message with the expected and actual hash, where to obtain the file and where
    to place it;
  - the Stand check accepts "Stand 07.05.2025" and "Stand: 07.05.2025" and rejects other dates.

  `@trace FR-84`
- [x] 2.7 `lib/content/ingest/parse-catalogue.test.ts`, `parse-answers.test.ts` and `match.test.ts`. They run on
  synthetic text items and synthetic strings only. Cases:
  - segmentation into Teil I, Teil II and the 16 Länder;
  - a question split by the text layer and joined back;
  - line-break hyphenation joined;
  - the header logo rule: one placement recurring on every page is dropped; 0 or 2 such placements is an error;
  - image assignment per XObject to the nearest question heading above it on the same page;
  - 1 image gives a question image; 4 images give one image per option, paired by the "Bild n" label; 2, 3 or 5
    images, or a pairing that is not 1:1, is an error naming the ID;
  - the image description, where present, becomes the alt text; a missing one leaves the image unresolved;
  - a document with no resolvable font names is an error ("open with `fontExtraProperties: true`"), not "0 bold";
  - bold gives the marked option;
  - zero or two bold options give unmatched;
  - NBSP is normalised.

  `@trace FR-83, FR-3, FR-4`
- [x] 2.8 `lib/content/ingest/resolutions.test.ts`. Cases:
  - resolutions are applied;
  - 2 missing resolutions list exactly those 2 IDs;
  - a missing file lists every unmatched ID;
  - an unknown ID is an error;
  - a resolution that contradicts an automatic match is an error naming the ID;
  - a letter outside A–D is rejected (OD-5);
  - `imageDescriptions` fill images without an extracted description (for example `G-055` and `BY-01-2`);
  - an image still without a description lists exactly its image ID, never text;
  - a description for an unknown image key is an error.

  `@trace FR-89, FR-3, FR-4`
- [x] 2.9 `lib/content/ingest/compare.test.ts` (NFR-34 comparator, synthetic catalogue text). Cases:
  - a match reports the count of questions and options compared and 0 mismatches;
  - an altered option C reports only the ID and "C";
  - the output contains neither string.

  `@trace NFR-34`
- [x] 2.10 `tests/content/ingest.int.test.ts` (service smoke flow: the pipeline with an injected fake extractor,
  in a temporary directory). Cases:
  - a missing catalogue exits non-zero and creates no output file;
  - a different hash leaves the existing output files byte-identical;
  - a missing "Stand 07.05.2025" (test double with a hash override) exits non-zero and writes nothing;
  - unresolved answers exit non-zero and write nothing;
  - an option image without any description (`BY-01-2`) exits non-zero, lists `BY-01-2` and writes nothing;
  - success writes a dataset that passes `validate`, including `images/<id>.png` and `images/<id>-<n>.png`, and
    nothing changes under the sources or local folders.

  `@trace FR-83, FR-84, FR-89, FR-4`
- [x] 2.11 `tests/content/check.int.test.ts`. Cases:
  - a fixture copy with 3 options and an unmapped general question exits non-zero, and the report marks both
    "fail" with the IDs;
  - a fixture copy where option C of BY-01 has no image and option A of G-021 has an empty alt exits non-zero,
    and the report names BY-01 / C and G-021 / A;
  - on the fixture the report lists the image checks with 24, 19 × 4 and 100;
  - a missing dataset exits non-zero, says "missing" and never "pass";
  - on the fixture the structural checks pass and word-for-word is reported as not applicable (fixture);
  - the report contains no fixture strings;
  - a dataset without the catalogue PDF reports word-for-word as "not run", exits non-zero and points to the
    README;
  - for a generated-kind dataset (temporary copy), the root mapping and review are validated: an undecided review
    row or a stale override exits non-zero and names the ID (FR-82, OD-2).

  `@trace NFR-32, NFR-34, FR-7, FR-82`
- [x] 2.12 `tests/content/guard.test.ts`. Cases:
  - the path rules flag `docs/input/sources/x.pdf`, `content/generated/**` and
    `content/local/answer-resolutions.json`, and pass `content/fixture/**`;
  - the text scan reports the path and the question ID and never the text;
  - strings shorter than 20 normalised characters are ignored, and path rules still block every protected path
    whatever its content (OD-3);
  - `git check-ignore` reports `docs/input/sources/example.pdf`, `content/generated/example.json` and
    `content/local/answer-resolutions.json`.

  `@trace FR-87, FR-89`
- [x] 2.13 `tests/content/repo-guard.test.ts` (the CI repository check). `git ls-files` has no path violation;
  the message names each offending path; without a dataset it logs "text scan skipped: no local dataset".
  `@trace FR-87`
- [x] 2.14 `tests/content/guard.int.test.ts` (red/green fixtures in a temporary git repository with a hook that
  calls the guard). Each of these is refused, with no commit created and the path named:
  - a force-added PDF;
  - a file in `content/generated/`;
  - `content/local/answer-resolutions.json`;
  - a staged file containing a synthetic "catalogue" string while a temporary dataset is present (the output gives
    the path and question ID, not the text).

  A clean commit succeeds. `@trace FR-87`
- [x] 2.15 `lib/content/boundaries.test.ts` (static checks). Cases:
  - `app/`, `components/` and `lib/` reference `CONTENT_DIR`, `content/generated` or `content/fixture` only in
    `lib/content/loader.ts` and in test files;
  - `git ls-files content docs/qa/content-check-report.md` lists only the allowed paths;
  - no file under `.github/workflows/` references `docs/input/sources/` or runs the word-for-word comparison.

  `@trace NFR-37, NFR-34`
- [x] 2.16 `tests/content/readme.test.ts`. `README.md` contains:
  - the BAMF URL from `docs/input/sources/README.md`;
  - "lid-einbuergerung.de";
  - `docs/input/sources/`;
  - `npm run content:ingest`;
  - the do-not-commit statement.

  It also checks that `docs/content-preparation.md` names the classification procedure. `@trace FR-85, FR-7`
- [x] 2.17 Local-only suite `lib/content/local-dataset.test.ts` (guarded by `CONTENT_LOCAL=1`). Cases:
  - the generated dataset meets the FR-1 to FR-4 loader assertions (43 image questions, 24 question images,
    19 × 4 option images, 100 files with non-empty alt text);
  - no image hash and no string is shared between the fixture and the generated dataset;
  - no generated string occurs in `app/`, `components/` or `lib/`;
  - the content-check report contains no generated string.

  `@trace FR-1, FR-2, FR-3, FR-4, FR-88, NFR-32, NFR-37`
- [x] 2.18 Eval cases in `evals/cases/content.eval.ts`, dimension `error-clarity`. Each `produce()` calls the
  `lib/content/ingest/messages.ts` formatters with synthetic inputs.
  - `eval-content-missing-source-pdf` (FR-84). The rubric requires the file name, the URL and the target path,
    and a statement that nothing was written. CRITICAL: no stack trace.
  - `eval-content-hash-mismatch` (FR-84). The rubric requires the expected and actual hash and the next step.
  - `eval-content-unresolved-answers` (FR-89). The rubric requires IDs only, the file path and the format hint.
    CRITICAL: no content text.

  `@trace FR-84, FR-89`
- [x] 2.19 Run `npm run test:run` and `npm run test:integration`. They must fail on assertions or on modules not
  yet implemented, never on syntax errors in the tests. The test-engineer records the executed RED output in
  `openspec/changes/add-content-foundation/red-evidence.txt` before any §3 code exists, with the home prefix
  replaced by `~` (plan principle 7).

  Done 2026-12-01. Evidence: `openspec/changes/add-content-foundation/red-evidence.txt`. 19 test files, 211 tests
  (unit 189, integration 22) plus 3 eval cases: 202 red, 3 pre-satisfied regression guards, 6 skipped by design
  (local-only). The module contracts the tests assume are stated in each test file's header comment. The
  scripts/content test files live in `tests/content/` so that `check-traceability.mjs` scans their `@trace` ids.

## 3. Domain logic and scripts (green): implement until §2 passes, without weakening any test

- [x] 3.1 `lib/content/normalize.ts`, `lands.ts` and `topics.ts`.
- [x] 3.2 `lib/content/validate.ts`: the structural checks with injected I/O and the result shape from the design.
- [x] 3.3 `lib/content/topic-review.ts`: the review parser, the correspondence and decision checks, and the
  override consistency check.
- [x] 3.4 `lib/content/loader.ts`. It is the only reader of `CONTENT_DIR` (default `content/generated`) and of
  `content/topic-mapping.json`. It returns `ok | missing | incomplete` and never throws on content.
- [x] 3.5 `scripts/content/png.ts` (`node:zlib`) and `scripts/content/generate.ts`. The generator writes:
  - the JSON Schema to `content/schema/`;
  - the deterministic fixture to `content/fixture/`, with 100 distinct synthetic PNGs at deflate level 0:
    24 question images and 19 × 4 option images on the IDs of `lib/content/images.ts`;
  - its own `topic-mapping.json` and `topic-review.md` (OD-2).

  It also has a `--check` mode. Commit its output.
- [x] 3.6 `lib/content/ingest/sources.ts`, `parse-catalogue.ts`, `parse-answers.ts`, `match.ts`,
  `resolutions.ts`, `compare.ts` and `messages.ts`.
- [x] 3.7 `scripts/content/pdf.ts`: the unpdf wrapper, opening every document with `{ isEvalSupported: false,
  fontExtraProperties: true }` (ADR-0004 amendment). It provides text items with position and a bold flag, and
  one entry per image XObject placement with its page, position and pixels. The header-logo exclusion and the
  assignment live in the pure parser (3.6), so they are unit-tested.

  Done 2026-12-01 (3.6/3.7). Real-layout findings, counts only, beyond the synthetic helper's assumptions: the
  catalogue's checkbox is a private-use symbol glyph; headings can be split into "Aufgabe" + number items (lines
  are grouped by baseline); the Land heading reads "Fragen für das Bundesland <Land>" after a "Teil II" per Land;
  picture labels sit below the pictures and above the option list; image descriptions are the tagged-PDF Figure
  /Alt texts (100 of 100), not printed "Bildbeschreibung:" lines; the header logo's XObject ID differs on page 1,
  so the logo rule keys on the placement (position and size); the answer PDF numbers Land questions 301–310.
  The parsers accept both the synthetic and the real form.
- [x] 3.8 `scripts/content/ingest.ts`: verify, extract, parse, match, resolve, validate, then an atomic write
  through `content/local/.staging/`. It prints counts only. `--sources` and `--readme` exist for tests.
- [x] 3.9 `scripts/content/check.ts`: the structural checks plus word-for-word. It writes the counts-only
  `docs/qa/content-check-report.md` (with `--report` to override the path).
- [x] 3.10 `scripts/content/guard.mjs`. Wire it into `scripts/hooks-pre-commit.mjs` as step 0. Do not edit
  `.githooks/*`, `.github/workflows/*` or `scripts/check-*.mjs`.
- [x] 3.11 A new `README.md` with ONLY the content-setup section (FR-85, OD-6; slice 8 adds the approved legal
  sections), and `docs/content-preparation.md` (FR-7). The
  procedure has 4 steps:
  1. ingest;
  2. an AI-assisted local classification of `content/generated/` into an ID-only draft;
  3. write `content/topic-mapping.json` and `content/topic-review.md`;
  4. the owner decides the flagged rows, and the overriding decisions are applied to the mapping.
- [x] 3.12 Local, on the owner's machine: run the documented classification and commit the ID-only
  `content/topic-mapping.json` and `content/topic-review.md`. The owner records a decision for every flagged
  row (FR-82). CI does not depend on this (OD-2); task 6.10 step 5 gates the archive on it.

## 4. UI

- [x] 4.1 Confirm that this slice adds no UI and no route. S0 (FR-86) belongs to slice 2. The S4, S8 and S3
  rendering of FR-4 (question images and picture options as a 2×2 grid of selectable image cards, S1-8), FR-7,
  FR-8 and FR-9 belongs to slices 5 and 6. There are no auth or role guards to wire,
  because the app has no accounts (ADR-0001).

## 5. Validation and docs

- [x] 5.1 `npx openspec validate add-content-foundation --strict`
- [x] 5.2 `node scripts/check-traceability.mjs`: every owned FR and NFR has spec, test and `@trace` links, with no
  gaps.
- [x] 5.3 `npm run check:integrity`: no integrity-locked file changed.
- [x] 5.4 The orchestrator updates `docs/current-state.md` with the active change, the claims and their evidence
  paths. ADR-0004 is Accepted (owner 2026-12-01). After review round 1 it also records the round 1 status,
  COR-5 and the latest owner-input status (CF-11). Updated 2026-12-02: no topic/hand-answer input remains; archive blocked on audit/build. Evidence: `docs/current-state.md`, `docs/qa/phase-4/slice-1-blockers.md`.

## 7. Review round 1 fixes (runs before §6; owner decisions S1-11 to S1-16)

Scope: every finding in `review-findings.json` with disposition fix, amend or defer. Test-first: no §7.2 code
before 7.1 is recorded red. `red-evidence.txt` (§2) stays as executed and is not rewritten (S1-15).

- [x] 7.1 Write the failing tests (RED), from the revised spec deltas and design, and record the executed output
  in `openspec/changes/add-content-foundation/red-evidence-r1.txt` (home prefix replaced by `~`, no content
  text). Each new case carries its `// @trace` ids. Cases:
  - **Parser (F1–F4, F7, F8, F10):** hyphen joining keeps "- und"/"- oder" with a space and keeps the hyphen
    before an upper-case or digit continuation and after an all-caps abbreviation, and removes it otherwise;
    a stray line outside the gap/column tolerance is a parse error naming the ID; the answer parser rejects 459
    entries, a duplicate, an unknown ID and 15 Land sections; one font-name error per page with a count; typographic
    quotes, dashes and NFC fold for matching only (stored text unchanged); the Stand pattern accepts whitespace
    inside the date, and a matching hash without the Stand line yields the "layout changed" message, distinct
    from the wrong-file message. `@trace FR-83, FR-84, FR-3`
  - **Numeric-answer rule (S1-14, CF-02):** options "1"–"4" and a marked text ending in "3" selects C; the 5
    ambiguity cases of the spec (no equal option, two equal options, a non-single-digit option, "…12", digit not
    at the end) stay unmatched; picture options ("Bild n") never use the rule; exact matching wins when it gives
    one hit. `@trace FR-3, FR-89`
  - **Resolutions (CF-06):** a hand description for an image that has a catalogue description is an error naming
    the image key. `@trace FR-89, FR-4`
  - **Comparator (F1, CF-09):** a line-end hyphen is optional on both sides; any other difference still
    mismatches; option "7" does not match inside "17". `@trace NFR-34`
  - **Check CLI (CF-03, F5, SEC-9):** an end-to-end run of `scripts/content/check.ts` on a dataset copy with an
    altered option C prints the ID and "C" on the terminal and in the report and neither text; a malformed `id`
    is referred to by position and never printed. `@trace NFR-34, NFR-32`
  - **Schema (SEC-8):** `../outside.png` and `images/G-055.png/../../x.png` are rejected naming G-055, and the
    loader makes no file-system call for them (spy on the injected I/O). `@trace FR-4`
  - **Guard (SEC-1 to SEC-7, CF-04, CF-05, F6):** case-insensitive path rules; a blob with a README-pinned PDF hash
    under any name is blocked by the pre-commit guard and by the repository check without a dataset; a copied
    generated image is blocked with its image key; an 8-word run (re-cased, re-quoted, escaped, wrapped) is
    blocked; a 2–7-word string of 20+ characters is blocked whole; strings under 20 characters, a single long
    word and 7-word runs are not flagged; an answer-key dump (≥ 20 pairs, ≥ 90 % agreement) is blocked with path
    and count only, while 5 agreeing pairs and 40 pairs at ≤ 50 % are not; absent dataset prints the skip and
    exits 0; a corrupt or unreadable dataset (missing or unparseable `questions.json` / `answers.json`,
    unreadable `images/`) fails closed with the path; binary and > 5 MiB files are listed with reason and
    counted separately, and still hash-checked; the guard's normalisation equals `lib/content/normalize.ts` on a
    shared sample set (parity, F6); after `npm ci` in a temporary clone `git config core.hooksPath` prints
    `.githooks`. `@trace FR-87`
  - **Integration (CF-10):** the ingestion integration case leaves exactly 2 IDs unresolved and asserts that
    exactly those 2 are listed. `@trace FR-89`
  - **README (CF-08):** the README check also requires the setup step that points to
    `docs/content-preparation.md` for the root topic mapping and review. `@trace FR-85, FR-7`

  Run `npm run test:run` and `npm run test:integration`: the new cases fail on assertions or missing exports,
  never on syntax errors; previously green tests stay green.

  Done 2026-12-01. Evidence: `openspec/changes/add-content-foundation/red-evidence-r1.txt` (unit 116 failed /
  252 passed / 6 skipped of 374; integration 21 failed / 29 passed of 50; 0 syntax or import errors; round-0
  tests all green; 2 deliberate round-0 test edits listed with spec lines).
- [x] 7.2 Implement until 7.1 is green, without weakening any test:
  - `lib/content/normalize.ts` (F2, F8 matching key), `lib/content/ingest/parse-catalogue.ts` (F3, F7),
    `parse-answers.ts` (F4), `match.ts` (numeric-answer rule), `resolutions.ts` (CF-06), `compare.ts` (F1, CF-09),
    `sources.ts` and `messages.ts` (F10), `lib/content/schema.ts` and `loader.ts` (SEC-8);
  - `scripts/content/check.ts` (CF-03, F5/SEC-9 output) and shared CLI helpers reusing `verifySources` (F11);
  - `scripts/content/guard.mjs` (D3 rules 1–5, dataset states, skip reporting) and `scripts/hooks-pre-commit.mjs`
    with `execFileSync` argument arrays (SEC-10);
  - `package.json`: `prepare` hook installer (SEC-7), `engines.node` `>=22.18` (F12), `zod` pinned exactly (F15);
  - `scripts/content/generate.ts` ignores dotfiles (F13); regenerate and confirm `generate --check` is clean;
  - `README.md` and `docs/content-preparation.md`: root-mapping setup step (CF-08) and the list of local-only
    versus CI guard checks (SEC-7).

  Do not edit `.githooks/*`, `.github/workflows/*` or `scripts/check-*.mjs`.

  Done 2026-12-01 (uncommitted working tree). No test file edited: the 16 fingerprints of
  `red-evidence-r1.txt` § 6 all match; `red-evidence.txt` matches except the 2 deliberate round-0 edits that
  `red-evidence-r1.txt` § 4 lists. Shared CLI helpers in `scripts/content/cli.ts`; hook installer
  `scripts/install-hooks.mjs` (`prepare`); `content/schema/questions.schema.json` regenerated (SEC-8 pattern).
- [x] 7.3 Battery: `npm run lint`, `npm run typecheck`, `npm run test:run`, `npm run test:coverage` with
  `node scripts/check-coverage-ratchet.mjs`, `npm run test:integration`, `npm run test:gates`, `npm run build`,
  `npx openspec validate add-content-foundation --strict`, `npx openspec validate --all --strict`,
  `node scripts/check-traceability.mjs`, `npm run check:integrity`. Record the exit codes in the handoff.

  Done 2026-12-01: exit 0 for lint, typecheck (`tsc --noEmit -p .`), test:run (368 passed, 6 skipped of 374),
  test:coverage, test:integration (50 of 50), test:gates, build, `CONTENT_DIR=content/fixture` build, both
  openspec validations, traceability (0 failures) and check:integrity (25 locked files). The coverage ratchet
  prints SKIP-pending (no committed `quality/coverage-baseline.json`). `npm audit --audit-level=high` exits 1
  on a new advisory (tar via the dev dependency `@fission-ai/openspec`), present before §7.2 as well.
- [x] 7.4 Re-review: run the `review-gate` workflow again (round 2) over the round 1 diff. Set each finding's
  `status` in `review-findings.json` (fixed, amended, deferred, monitor) with its evidence path; any new
  confirmed finding goes back through 7.1–7.3. Done 2026-12-03: fresh prearchive review refreshed
  `review-findings.json` with source/report bindings; historical PD-5/15/16 findings remain retained.
- [x] 7.5 Real-data measurement, local, on the owner's machine. Append to
  `openspec/changes/add-content-foundation/smoke-evidence.txt` counts and IDs only (no text, home prefix `~`):
  - if present, move `content/local/answer-resolutions.json` aside; run `npm run content:ingest`, record the number of
    automatic matches and the unmatched IDs (measured 2026-12-01: 459 and G-014; before the rule 441 and 19; the expected 458 + G-239 was
    superseded, design D5 and task 6.10 updated, recorded in COR-5); the spec scenarios stay count-agnostic;
  - no hand-resolution file exists or is needed on the 2026-12-02 all-auto run; do not invent a hand answer;
  - run `npm run content:check` and record the word-for-word counts and mismatch count after F1; decide F9
    (monitor) from it;
  - run the guard once with the dataset present and once with `content/generated/` moved aside, and record the
    rule counts and the skip line.
- [x] 7.6 Record CF-07 (deferred) as a slice 2 task: CI build and e2e run with `CONTENT_DIR=content/fixture`,
  completing the "CI runs without source PDFs" scenario. The orchestrator adds it to the slice 2 entry of
  `docs/mvp-capability-plan.md` (or the slice 2 change when it is created) and cites the path in the handoff.

## 6. Validation battery, real-data smoke, review, archive

§6 runs after §7.

- [x] 6.1 `npm run lint`
- [x] 6.2 `npm run typecheck`
- [x] 6.3 `npm run test:run`, then `npm run test:coverage` and `node scripts/check-coverage-ratchet.mjs`
- [x] 6.4 `npm run test:integration`
- [x] 6.5 `npm run test:gates`
- [x] 6.6 `npm run build`
- [x] 6.7 `npx openspec validate --all --strict`
- [x] 6.8 `node scripts/check-traceability.mjs` and `node scripts/check-trajectory.mjs`
  Done 2026-12-03: the actual prearchive consumer runs `node scripts/check-trajectory.mjs --change add-content-foundation`; PD-16 scoped acceptance passes and PD-5 active trajectory is bound to the refreshed independent review.
- [x] 6.9 `node scripts/check-eval-ratchet.mjs`, after the `eval-suite` workflow has graded `content.eval.ts`.
- [x] 6.10 Local real-data smoke test on the owner's machine. The evidence contains counts only and goes to
  `openspec/changes/add-content-foundation/smoke-evidence.txt`, with the home prefix replaced by `~`.
  1. Run `shasum -a 256 docs/input/sources/*.pdf`. Both hashes must equal `docs/input/sources/README.md`.
  2. If a hand-resolution file exists, move it aside and run `npm run content:ingest`. With unresolved IDs, expect a non-zero exit and no dataset write. With all entries/descriptions resolved automatically, expect success without a hand file. Measured 2026-12-02: 460 automatic, 0 unmatched, all 100 catalogue descriptions; `smoke-evidence.txt`. Historical 2026-12-01 measurements are preserved there.
  3. Run `npm run content:ingest`. Expect exit 0 and the printed counts: 460 questions, 300 general, 16 × 10,
     43 image questions (24 question images, 19 picture-option questions), 100 image files, descriptions from
     the catalogue plus by hand = 100, and N automatic plus 460 − N by hand (measured 2026-12-01: 441 + 19
     before the numeric-answer rule; 459 + 1 with it, task 7.5). Then run
     `ls content/generated/images | wc -l` (expect 100).
  4. Run `git status --porcelain docs/input/sources content/generated content/local`. Expect empty output.
  5. Run `npm run content:check`. Expect exit 0. `docs/qa/content-check-report.md` lists every NFR-32 check as
     "pass", and word-for-word shows 460 questions, 1,840 options and 0 mismatches. The real `content/topic-mapping.json`
     and `content/topic-review.md` checks also pass:
     - 300 general IDs, each with a valid topic;
     - flagged entries and review rows correspond 1:1;
     - **every flagged entry has an owner decision**;
     - every override is reflected in the mapping.

     This is a hard precondition for 6.12 (OD-2).
  6. Hash-mismatch negative test:
     - record `shasum` of `content/generated/*`;
     - copy both PDFs to a temporary directory and append one byte to the answer PDF copy;
     - run `npm run content:ingest -- --sources <tmp>`. Expect a non-zero exit with the expected and actual hash;
     - re-run `shasum`. The values are unchanged.
  7. Missing-PDF negative test: run `npm run content:ingest -- --sources <empty tmp>`. Expect a non-zero exit that
     names both files, the BAMF URL and the target path.
  8. Commit guard. For each of these, `git add -f` the file and run `git commit -m guard-smoke`. The commit must
     be refused and the output must name the path. Then run `git reset`.
     - a source PDF;
     - `content/generated/questions.json`;
     - `content/local/answer-resolutions.json`.
  9. Content guard, each case staged alone, refused, output names path and ID or count only, then unstaged and
     deleted:
     - 8 consecutive words of one generated question text, re-cased, in an untracked `guard-smoke.txt`;
     - a copy of the answer PDF renamed to `guard-smoke.bin`;
     - a copy of `content/generated/images/G-055.png` renamed to `guard-smoke.png`;
     - 20 or more `ID letter` lines copied from the generated key into `guard-smoke-key.txt` (output: path and
       count only).
     Then rename `content/generated/questions.json` aside and stage a harmless file: the commit must be refused
     with "content scan NOT RUN" (fail closed). Restore the file.
  10. Run `CONTENT_LOCAL=1 npx vitest run lib/content/local-dataset.test.ts`. Expect all passing.
  11. Run `CONTENT_DIR=content/fixture npm run build`. Expect exit 0. Done 2026-12-03 in the authorized environment with `npm run build -- --webpack`; default Turbopack remains an environment port-bind failure, recorded separately.
- [x] 6.11 Run the `review-gate` workflow (scope `add-content-foundation`, change `add-content-foundation`, baseRef
  the commit before this slice). Fix every confirmed finding, then re-run 6.1 to 6.8. The clean run persists
  `openspec/changes/add-content-foundation/review-findings.json`.

  Round 1 ran 2026-12-01: 0 blockers; findings F1–F15, SEC-1–SEC-10, CF-01–CF-11 in `review-findings.json`,
  owner decisions S1-11 to S1-16. The fixes are §7; 6.11 is done when the 7.4 re-review is clean. Done 2026-12-03: round-3 binding and fresh independent report are recorded in `review-findings.json` and `docs/qa/phase-4/slice-1-prearchive-independent-review.md`.
- [x] 6.12 Archive only after §7 and 6.1 to 6.11 pass, including the real-data smoke test, the owner's hand
  resolutions of any remaining unmatched IDs (none on the 2026-12-02 run), task 3.12 (the real topic classification
  with every flagged row reviewed and decided by the owner) and the complete, fully decided real topic mapping
  and review (6.10 step 5, OD-2). While any owner input is pending, stop before archiving:
  `npx openspec archive add-content-foundation --yes`. Then run `npx openspec validate --all --strict`,
  `node scripts/check-traceability.mjs` and `node scripts/check-trajectory.mjs`. The commit carries the trailers
  `Slice: add-content-foundation` and
  `Refs: FR-1, FR-2, FR-3, FR-4, FR-7, FR-8, FR-82, FR-83, FR-84, FR-85, FR-87, FR-88, FR-89`.
- [x] 6.13 After the archive, correct the `## Purpose` text of `openspec/specs/question-catalogue/spec.md`, which
  still says "21 image questions" twice. Archive merges requirements only, not Purpose (COR-4, S1-5). Re-run
  `npx openspec validate --all --strict`.

  Done 2026-12-03: archived as `openspec/changes/archive/2026-12-03-add-content-foundation/`; the
  selected G4 consumer checks passed, exact authorized Turbopack success evidence is retained in
  `docs/qa/phase-4/slice-1-build-fresh-{default,fixture}.txt`, and the question-catalogue Purpose now
  records 43 image questions. Post-archive strict validation and trajectory both exit 0.

## Resume checkpoint — 2026-12-02 (not an archive verdict)

- Task 3.12: classification and all 53 owner decisions recorded, no overrides; the commit portion remains pending.
  Evidence: `content/topic-mapping.json`, `content/topic-review.md`, `docs/qa/phase-4/slice-1-owner-decisions.md`.
- Tasks 5.4 and 7.5: handoff reconciled; real dataset now 460 automatic + 0 hand, 100 images/descriptions,
  25/25 structural/topic checks and 460/1,840/0 word-for-word. Evidence: `smoke-evidence.txt`, `docs/qa/content-check-report.md`.
- F9 and round 2 findings: test-first fixes recorded in `f9-evidence.txt`, `red-evidence-r2.txt`,
  `green-evidence-r2.txt`, `guard-r2-evidence.txt`; reviewed independently in the three
  `docs/qa/phase-4/slice-1-review-r2-*.md` reports. Review aggregation keeps the audit finding open.
- Checked final validation tasks above cite `docs/qa/phase-4/slice-1-resume-battery.txt`.
  Unit 388 pass / 1 inactive-placeholder skip; integration 66 pass. Coverage baseline newly created
  (lines94.89/statements93.38/functions91.18/branches86.33), eval baseline error-clarity100 from
  three independent judges (`docs/qa/eval-report.md`); baselines remain uncommitted.
- Task 6.8: traceability exit0, but trajectory has 0 archived slices (SKIP-pending, not PASS).
- Tasks 6.6 and 6.10 step11: both default and fixture production builds blocked by Turbopack worker
  port EPERM; even the escalation retry failed. Evidence: `docs/qa/phase-4/slice-1-build-evidence.txt`.
- The initial process-ratchet baseline was then earned through the native update sequence (26/215
  acceptance coverage, zero vacuous passes) and resealed under the approved PD-14 adaptation;
  see `docs/qa/phase-4/slice-1-process-baseline-evidence.md`.
  Remaining real-data smoke steps were executed in an isolated temporary local git repository, leaving
  the primary index/dataset unchanged; `smoke-evidence.txt`. No real-content commit succeeded.
- Tasks 7.4/6.11/6.12 remain unchecked: review rechecks ran, but dependency audit is still red
  (`docs/qa/phase-4/slice-1-audit.json`) and build validation is blocked. Do not archive, merge or
  start slice 2. No UI was changed; no vision/a11y evidence is claimed for this data-only slice.

- Inherited COR-5 was resolved by the independent process auditor under explicit owner disposition on
  2026-12-02 (`docs/qa/phase-4/slice-1-process-handoff.md`); corrections check now exits0.
  New coverage/eval baselines still need review/commit and an authorized
  integrity-sealing procedure; existing integrity exit0 does not prove integrity for those unsealed files.
  Evidence: `docs/qa/phase-4/slice-1-blockers.md`, `docs/qa/phase-4/slice-1-resume-battery.txt`.

## Incremental commit checkpoint — 2026-12-02

- dbd2aa5: F9 parser/PDF geometry, unchanged original execution evidence and independent sequencing audit.
- 52224b7: malformed-data/report/comparison fixes with original red/green execution logs.
- be9ffd8: guarded hash scope and explicit owner-approved exact-name exception.
- b2f209e: ID-only topic mapping/all53 owner decisions, contract documents and COR5 disposition.
- Applicable milestone validation: `docs/qa/phase-4/slice-1-milestone-validation.txt`; fresh build:
  `docs/qa/phase-4/slice-1-milestone-build.txt`. Scope is local commits, not G4/archive approval.
- Missed RED-only Git checkpoints are agent execution failures, explicitly recorded in
  `docs/qa/phase-4/slice-1-tdd-sequencing-deviation.md`; execution evidence retained without
  retrospective RED commits, Git history rewriting or a waiver. Future slices commit executed RED before implementation.
- All archive/review completion boxes remain subject to PD5/15/16 resolution and fresh applicable gates.
