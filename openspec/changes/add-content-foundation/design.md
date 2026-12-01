# Design: add-content-foundation

## Owner decisions (owner 2026-12-01)

| ID | Decision |
|---|---|
| OD-1 | ADR-0004 **Accepted**: `unpdf` 2.2.3, exact-pinned dev dependency. `pdfjs-dist` stays the documented fallback. Spike task 1.4 is the go/no-go for building the ingestion. |
| OD-2 | The synthetic fixture carries its **own** synthetic topic mapping and review file: `content/fixture/topic-mapping.json` and `content/fixture/topic-review.md` (FR-88). CI is therefore independent of the real classification. `npm run content:check` validates the real `content/topic-mapping.json` and `content/topic-review.md` locally. They must be complete, with every flagged entry decided (FR-82), **before slice 1 is archived**. This is not checked on every CI run. |
| OD-3 | The commit-guard text scan covers catalogue strings of **at least 20 normalised characters** only. The path rules still block every source PDF, generated file and local file, whatever its content. |
| OD-4 | The version check accepts "Stand 07.05.2025" with an optional colon ("Stand: 07.05.2025"). |
| OD-5 | The hand-resolution file uses the letters A–D. A resolution that contradicts an automatic match is an error naming the ID. |
| OD-6 | Slice 1 creates `README.md` with only the content-setup section (FR-85). Slice 8 adds the approved legal sections. |

**How OD-2 reads the carried scenarios.** The requirement text is carried unchanged; only the test fixtures follow
OD-2. Two scenarios name the root files literally:

- question-catalogue FR-7, "Every general question maps to exactly one topic": "the committed
  `content/topic-mapping.json` and the synthetic fixture";
- question-catalogue FR-82, "All flagged assignments are in the review file".

The checks they describe (one entry per general ID, a valid key and flag, every topic used at least once, flagged
entries and review rows matching 1:1) run as follows:

- **In CI:** on the fixture's own mapping and review file, so that each dataset is paired with the mapping for the
  same IDs;
- **Locally:** `content:check` runs the identical checks on the real root files, as a precondition for archiving
  (task 6.10).

The FR-7 "Mapping file contains IDs only" and FR-82 "Review file contains no content text" checks run in CI on both
the fixture files and the root files, whenever the root files exist. Those checks need no dataset.

## Goals / Non-goals

**Goals**

- Define one dataset contract: a schema plus structural checks. Three consumers share it: the loader, `content:check`
  and the fixture. The checks give "complete" and "incomplete" one definition (NFR-32, T-3).
- Build the real dataset locally and reproducibly from hash-verified PDFs (FR-83, FR-84, FR-89).
- Run CI only on the synthetic fixture (FR-88). Keep third-party text, images and the answer key out of git, by
  construction and by guard (FR-87).

**Non-goals**

- Any UI or route, including S0 (FR-86, slice 2).
- Rendering `lang="de"` and image captions (FR-4, FR-9; slice 5).
- Topic labels and cards on screen (FR-28 and FR-8 UI; slice 6).
- Serving images over HTTP (slice 5 adds a loader function for this).
- Caching strategy inside Next (slice 2).
- Running the AI classification as code. It is a documented local procedure; only its ID-only output is committed.

**Scenarios verified later.** The carried requirements keep their full text (MODIFIED, meaning unchanged). Their
UI scenarios are verified by the slice that builds the screen. This slice verifies the same data at loader level.

| Carried scenario | Verified in |
|---|---|
| FR-83 "App reads the generated dataset" (`npm run dev`, S4) | slice 5 |
| FR-85 "README setup steps reach a working app" (S1) | slice 2 (S0 / S1 switch); README content verified here |
| NFR-37 "Switching datasets needs no code change" (app runs) | slice 5; loader-level equivalent here |
| FR-4 S4/S8 image rendering, caption language, axe | slices 5 and 7 |
| FR-7 S3 grouping note; FR-8 badge and card names | slices 5 and 6 |
| FR-1 / FR-2 "rejected → app shows incomplete" | the "incomplete" result here; the S0 rendering in slice 2 |

## Key decisions

### D1. Module layout

- **`lib/content/`** is imported by the app and is pure except for the loader:
  - `schema.ts`: zod schemas, the single source of truth;
  - `types.ts`: `z.infer` types;
  - `lands.ts`: the 16 Länder with their ISO 3166-2 codes and German names;
  - `topics.ts`: the 3 topic keys;
  - `normalize.ts`: NBSP becomes a space, whitespace collapses, soft hyphens and line-break hyphenation are joined;
  - `validate.ts`: the NFR-32 structural checks, I/O injected;
  - `topic-review.ts`: the review-file parser and checks;
  - `loader.ts`: the ONLY module that reads `CONTENT_DIR` and the topic mapping. If
    `<CONTENT_DIR>/topic-mapping.json` exists, the loader uses it (the fixture, OD-2). Otherwise it uses the
    committed `content/topic-mapping.json` (the generated dataset). The ingestion never writes a mapping into
    `content/generated/`.
- **`lib/content/ingest/`** holds the pure ingestion logic, unit-tested with synthetic text items:
  - `sources.ts`: parse the sources README; verify the hash and the Stand;
  - `parse-catalogue.ts`, `parse-answers.ts`, `match.ts`, `resolutions.ts`, `compare.ts` (NFR-34);
  - `messages.ts`: every user-facing error string, which the eval cases reuse.
- **`scripts/content/`** holds the I/O entry points, run by Node 24 native type stripping:
  - `ingest.ts`, `check.ts`, `generate.ts` (fixture plus JSON Schema, with a `--check` drift mode);
  - `pdf.ts`: the unpdf wrapper;
  - `png.ts`: a minimal encoder built on `node:zlib` `deflateSync` and `crc32`;
  - `guard.mjs`.
- **npm scripts:** `content:ingest`, `content:check` and `content:generate`.
- **The real topic files** sit at the repository root of `content/`, as the spec fixes: `content/topic-mapping.json`
  and `content/topic-review.md`. The fixture's synthetic copies sit in `content/fixture/` (OD-2). The procedure is in `docs/content-preparation.md`. It is not in a
  `content/README.md`, because the NFR-37 tracked-path scenario allows only the listed paths under `content/`.
- **Why the guard is not in `lib/`:** the NFR-37 scenario greps `lib/` for `content/generated`, and the guard's
  path rules must contain that string.
- **Trade-off: Node type stripping instead of `tsx`.** It needs no extra dependency. The cost is three rules for
  `lib/content` and `scripts/content`:
  - only erasable TS syntax (no enums and no parameter properties);
  - `import type` for every type-only import;
  - relative imports with the `.ts` extension. This needs `allowImportingTsExtensions` in `tsconfig.json`, which
    is allowed because the project has `noEmit`.

  CI never runs these CLIs; it runs Vitest only. If type stripping turns out to be flaky, the fallback is the
  `tsx` dev dependency, and only the npm script bodies change.

### D2. PDF extraction library: **ADR-worthy**, see `docs/adr/0004-pdf-extraction.md` (Accepted by the owner on 2026-12-01, OD-1)

The decision is **`unpdf` 2.2.3**:

- MIT licence, 3.1 MB unpacked, zero runtime dependencies;
- it bundles the pdf.js 6.5 serverless build and exposes the full pdf.js document proxy;
- it was published 2026-11-26.

Text comes from `getTextContent()`, with a `transform` (position) and a `fontName` per item. Bold is read from the
font's PostScript name in `page.commonObjs` after `getOperatorList()`. The tick glyph is a corroborating signal.
Images come from the `paintImageXObject` operators plus the current transform (for the y position), and their
pixels from `page.objs`. They are encoded to PNG locally. The library is a dev dependency, pinned exactly,
with no network use, and it is called with `isEvalSupported: false`.

Two alternatives were compared:

- **pdfjs-dist:** the same engine, but 37.6 MB and an optional native canvas. It is the fallback.
- **pdf-parse 2.x:** a hard native `@napi-rs/canvas` dependency, pins pdf.js 5.4, gives plain-text output, and
  has not been published since 2025-10.

Owner decision OD-1: ADR-0004 is accepted. `pdfjs-dist` is the fallback, and spike task 1.4 is the go/no-go.

### D3. Commit guard (FR-87): no integrity-locked file is touched

- **`scripts/content/guard.mjs`:** plain ESM with JSDoc types, node built-ins only. It exports:
  - `PATH_RULES`: `docs/input/sources/*.pdf`, `content/generated/**`, `content/local/**`. The
    hand-resolution file is always blocked (T-4).
  - `findPathViolations(paths)` returns `{path, rule}[]`.
  - `findTextViolations(files, catalogue)` returns `{path, questionId}[]` and never the matched text. Strings are
    normalised (D1). Only catalogue strings of at least **20 normalised characters** are scanned: short options
    like "Bayern" or "1949" would block ordinary code (OD-3). Matching uses a set of 20-character
    prefix windows, O(length of the file).
  - `runPreCommitGuard()`: the staged list is `git diff --cached --name-only --diff-filter=ACMR`. It applies the
    path rules. When `content/generated/questions.json` is readable, it also runs the text scan over staged blobs
    outside the content folders and `content/fixture/`. Otherwise it prints `text scan skipped: no local
    dataset`. An unreadable dataset prints `text scan NOT RUN: <reason>`. It never passes silently.
- **Pre-commit:** `scripts/hooks-pre-commit.mjs` (not locked) gets a step "0 — content guard" before the
  secrets scan. `.githooks/pre-commit` already execs this file.
- **CI repository check:** `scripts/content/repo-guard.test.ts` (Vitest unit layer, so it runs in CI through
  `npm run test:coverage`) runs `git ls-files`.
  - A violation fails the test, and the message names each path.
  - On CI (no dataset) it logs that the text scan was skipped.
  - Locally, with a dataset, it also text-scans the tracked files.

  This test is "the content check job" of the spec: CI workflows are integrity-locked, so there is no separate job.
- **Red/green fixtures (DoD):** `scripts/content/guard.int.test.ts` creates a temporary git repository with a
  hook that calls the guard. It force-adds a PDF, a generated file and the resolution file: each commit is refused
  and names the path. A clean commit succeeds.

### D4. Synthetic fixture (FR-88, T-2)

- **Generator:** `scripts/content/generate.ts` is a pure function of constants, with no randomness and no
  comparator shuffles.
- **IDs** are structural and shared with the real dataset:
  - general questions: `G-001` to `G-300`;
  - Land questions: `<ISO code>-01` to `-10`, for example `BY-03`.
- **Texts:** `Synthetische Frage <ID>`, `Synthetische Antwort <ID> <A-D>` and `Synthetische Bildbeschreibung <ID>`.
  All of them match the pattern.
- **Correct option:** `(n * 7 + landIndex) % 4`, so all 4 positions occur.
- **Image questions:** the general questions 60, 120, 180, 240 and 300, plus question 08 of each Land.
- **Images:** 64 × 48 RGB geometric PNGs, stored with deflate level 0. The bytes are then independent of the zlib
  version across Node 22 and 24.
- **Drift test:** a unit test asserts that `generate --check` output equals the committed files.
- **Topics (OD-2):** the generator also writes two files:
  - `content/fixture/topic-mapping.json`: 300 general IDs, assigned to the 3 topics by `n % 3`, with a
    deterministic set of flagged entries (`n % 50 === 0`, alternating "low-confidence" and "ambiguous");
  - `content/fixture/topic-review.md`: one decided row per flagged entry, including at least one overriding
    decision that the mapping reflects.

  The IDs keep the same structural scheme as the real dataset.

### D5. Ingestion pipeline (FR-83, FR-84, FR-89)

1. **Sources:** parse `docs/input/sources/README.md` for the file names, the sha256 values, the BAMF URL and the
   publisher of the answer PDF. This keeps a single record of truth. `--sources <dir>` and `--readme <path>` exist
   for tests and the smoke run.
2. **Verify** each file: it exists, its sha256 matches (expected and actual are both printed), and the catalogue
   text matches `/Stand:?\s*07\.05\.2025/`; the PDF prints "Stand: …" (OD-4). Every failure is collected
   before exit, so both files can be reported. On failure: exit 1, and the output directory is untouched.
3. **Extract** (ADR-0004): the catalogue's text items and images; the answer PDF's text items with a bold flag.
4. **Parse:**
   - the catalogue: part, Land, number, text, 4 options, and the image plus its description;
   - the answer PDF: per (part, Land, number), the marked option text.
5. **Match:** after normalisation, the marked text must equal exactly 1 of the 4 catalogue options. Zero or
   several matches make the entry unmatched. The feasibility run expects 414.
6. **Resolutions:** `content/local/answer-resolutions.json` is
   `{schemaVersion:1, resolutions:[{id, correct:"A"|"B"|"C"|"D"}]}` (zod, OD-5). The cases:
   - an unresolved ID: stop, exit 1, and list the IDs only;
   - an unknown ID: an error;
   - a resolution that contradicts an automatic match: an error naming the ID;
   - a resolution that agrees with an automatic match: a notice.
7. **Assemble and validate** with the dataset-intrinsic checks: counts, options, answers, images. Topic checks are
   left out, because the mapping may not exist before the first classification.
8. **Atomic write:** build `content/local/.staging/`, then rename it over `content/generated/`, and remove the old
   copy last. Every failure happens before the rename, so the previous dataset stays intact.
9. **Print counts only:** questions, images, automatic matches and hand matches.

**Output layout** (shared with the fixture):

- `manifest.json`: `{schemaVersion, kind:"generated"|"fixture", catalogueStand, counts}`;
- `questions.json`;
- `answers.json`;
- `images/<id>.png`.

### D6. Local-only work vs CI

**Local only (owner's machine)**

- `content:ingest` and the PDFs;
- the word-for-word comparison;
- the generated-dataset suites, run with `CONTENT_LOCAL=1`. Without a dataset they skip with an explicit reason;
  with `CONTENT_LOCAL=1` and no dataset they FAIL;
- the pre-commit text scan;
- the classification procedure;
- the real-mapping checks in `content:check`. These are a precondition for archiving (OD-2).

**CI**

- the unit and integration tests on `content/fixture`;
- the repository path check;
- the schema and fixture drift tests;
- the static checks:
  - NFR-37: `app/`, `components/` and `lib/` reference `CONTENT_DIR`, `content/generated` or `content/fixture`
    only in `loader.ts` and in tests;
  - NFR-34: no workflow references `docs/input/sources/`.

`unpdf` is installed by `npm ci`, but nothing runs it. `content:check` on the real data is local only. Its committed
report has counts, pass/fail and IDs only.

## Data model

**Question:** `{id, part:"general"|"bundesland", number, land?, text, options:[4 strings], image?:{file, alt}}`

- `number` is 1–300 for general questions and 1–10 for Land questions.
- `land` is the German Land name.

**Answer:** `[{id, correct:0..3}]`

This is an array, not a map, so a duplicate entry shows up as "two correct options". JSON maps silently keep the
last duplicate key.

**Topic mapping:** `{schemaVersion:1, entries:[{id, topic, flag:"none"|"low-confidence"|"ambiguous"}]}`

The real mapping is at `content/topic-mapping.json`; the fixture's is at `content/fixture/topic-mapping.json` (OD-2).

- The entries are strict objects: these fields only.
- There are 300 general IDs. A Land ID in the mapping fails the check (FR-8).

**Topic review:** a Markdown table `| ID | Proposed topic | Owner decision |`.

- A raised flag requires exactly one review row.
- An empty decision fails the review-decision check.
- The mapping topic must equal the decision.
- With no flags there are 0 rows.

**Structural check result:** `{name, expected, actual, status:"pass"|"fail", ids[]}`.

- The checks are: manifest counts equal the constants; 460 questions; 300 general (1–300); 16 × 10 (1–10);
  4 non-empty options; exactly one correct answer; a topic for every general question (unmapped, unknown key,
  duplicate, unknown ID, Land ID); 21 images (the file exists and the alt text is non-empty).
- The fixture declares its counts in `manifest.json`. They are checked against the constants, not trusted.

## Error handling

- The loader never throws on content problems:
  - `missing` when the directory is absent;
  - `incomplete` with the failed checks and their IDs.

  Programmer errors still throw.
- The CLIs exit 1 with one message per problem, built in `lib/content/ingest/messages.ts`. Each message says what
  is wrong, where to obtain the file and where to place it. There is no stack trace, no driver internals and
  never any content text, only IDs and positions.
- `content:check` never reports "pass" over 0 questions. When the PDF is absent, the word-for-word step is
  "not run" (exit 1) and points to the README.
- Guard output names paths and question IDs, never the matched strings.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Bold detection does not work through the font names of the answer PDF | A local spike (task 1.4) reports counts only: bold items per page and matches. If it fails, the tick glyph becomes the primary signal, then pdfjs-dist with `fontExtraProperties`. ADR-0004 is amended. |
| An image question carries more than one XObject (for example, image options) | The spike counts XObjects per image question. If any count is not 1, render the question region with `@napi-rs/canvas` (an optional peer) and amend ADR-0004. |
| BAMF layout parsing: hyphenation, split questions (Aufgabe 248) | Pure parser tests on synthetic items; the hand-resolution fallback; the NFR-34 comparison. |
| NFR-34 is partly circular (the same text layer) | `compare.ts` checks against the page text stream, independently of the parser's segmentation. The report names the method. |
| The real classification and the owner's FR-82 decisions are not finished when the rest of the slice is | CI is independent of them (OD-2). Archiving is gated on `content:check` passing over the real files (task 6.10), and the decisions are requested early (task 3.12). |
| The guard text scan gives false positives or misses short strings | The 20-character floor is documented, and the owner confirms it (A3). The path rules cover the sources fully. |
| Committed evidence contains real content or home paths | Reports hold counts and IDs only, and a test checks this. The existing pre-commit home-path rule applies; RED and smoke logs replace the home prefix with `~`. |
