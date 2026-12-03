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

**Owner decisions on the spike finding (2026-12-01, `docs/qa/phase-4/slice-1-owner-decisions.md`).** The
task 1.4 spike (`spike-evidence.txt`) returned bold GO and "one image per image question" NO-GO. The owner
approved the amendment as recommended:

| ID | Decision |
|---|---|
| S1-5 | FR-4 is amended: 43 image questions. 24 have one question image (8 general, `<Land>-08`); 19 have four picture options "Bild 1" to "Bild 4" (3 general, `<Land>-01`). 100 images, each with its own German text alternative. |
| S1-6 | The data model carries an image on the question or on each answer option (§ Data model). |
| S1-7 | ADR-0004 amended and re-approved: `fontExtraProperties: true`, per-XObject extraction, header logo excluded, no canvas. |
| S1-8 | Slice 5 renders picture options as a Klar-derived 2×2 grid of selectable image cards, reviewed at its vision checks. |
| S1-9 | Topic keys: `politik`, `geschichte`, `gesellschaft`. |

**Owner decisions on review round 1 (2026-12-01, `docs/qa/phase-4/slice-1-owner-decisions.md`).** The review
gate (code review F1–F15, security review SEC-1–SEC-10, spec audit CF-01–CF-11; consolidated in
`review-findings.json`) found no blocker. The owner decided:

| ID | Decision | Where in this design |
|---|---|---|
| S1-11 | Parser fixes F1–F4 and the smaller fixes are approved. | D5 "Parser and matching rules (review round 1)"; § Error handling |
| S1-12 | Commit-guard improvements, proportionate to accidental disclosure: no unnecessary complexity, few false positives. | D3 |
| S1-13 | An absent local dataset is a visible skip; an existing but corrupt or unreadable dataset fails closed. | D3 "Dataset states" |
| S1-14 | A deterministic numeric-answer rule, with regression tests that prove it unambiguous. | D5 "Numeric-answer rule" |
| S1-15 | Reconcile the measured answer counts everywhere through the amendment and correction procedures (COR-5); keep the executed RED/GREEN evidence. | D5 step 5; spec scenarios are count-agnostic |
| S1-16 | Scope stays slice 1. The owner resolves the remaining unmatched entries by hand (measured: G-014 only) and reviews the flagged topic cases; no archive while owner input is pending. | tasks 6.12, 7.5 |

F9 was observed and fixed on 2026-12-02 (resume amendment below); F14 stays **monitor**; CF-07 is **deferred** to slice 2 (§ D6).
`red-evidence.txt` stays as executed; round 1 adds `red-evidence-r1.txt` (task 7.1).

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
- Rendering `lang="de"`, image captions and picture options (FR-4, FR-9; slice 5, S1-8).
- Topic labels and cards on screen (FR-28 and FR-8 UI; slice 6).
- Serving images over HTTP (slice 5 adds a loader function for this).
- Caching strategy inside Next (slice 2).
- Running the AI classification as code. It is a documented local procedure; only its ID-only output is committed.

**Scenarios verified later.** The carried requirements keep their full text (MODIFIED, meaning unchanged). Their
UI scenarios are verified by the slice that builds the screen. This slice verifies the same data at loader level.

| Carried scenario | Verified in |
|---|---|
| FR-83 "App reads the generated dataset" (`npm run dev`, S4) | slice 5 |
| FR-85 "README setup steps reach a working app" (S1) | slice 1: README/setup and ingestion; slice 2: complete/incomplete shell switch; slice 4: full fresh-clone real S1 endpoint (owner-approved reconciliation, 2026-12-02) |
| NFR-37 "Switching datasets needs no code change" (app runs) | slice 5; loader-level equivalent here |
| FR-4 S4/S8 question-image and picture-option rendering, caption language, axe | slices 5 and 7 |
| FR-7 S3 grouping note; FR-8 badge and card names | slices 5 and 6 |
| FR-1 / FR-2 "rejected → app shows incomplete" | the "incomplete" result here; the S0 rendering in slice 2 |

## Key decisions

### D1. Module layout

- **`lib/content/`** is imported by the app and is pure except for the loader:
  - `schema.ts`: zod schemas, the single source of truth;
  - `types.ts`: `z.infer` types;
  - `lands.ts`: the 16 Länder with their ISO 3166-2 codes and German names;
  - `topics.ts`: the 3 general topic keys `politik` ("Leben in der Demokratie"), `geschichte` ("Geschichte und
    Verantwortung") and `gesellschaft` ("Mensch und Gesellschaft") (S1-9). Land questions use the derived topic
    "Bundesland", which is never a mapping key (FR-8);
  - `images.ts`: the FR-4 image constants (the 24 question-image IDs and the 19 picture-option IDs, S1-5);
  - `normalize.ts`: NBSP becomes a space, whitespace collapses, soft hyphens and line-break hyphenation are joined
    (hyphen rule: D5 F2); a separate matching key adds the F8 folds;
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
font's PostScript name in `page.commonObjs` after `getOperatorList()`. This works **only** when the document is
opened with `fontExtraProperties: true` (spike: 0 of 3,591 names resolvable without it; all resolvable with it).
Images are extracted **per XObject** from the `paintImageXObject` (and inline / mask) operators, with the current
transform tracked for the position, and their pixels from `page.objs`. They are encoded to PNG locally. The one
page-header logo placement that recurs on every catalogue page is excluded before assignment. No canvas
rendering is needed. The library is a dev dependency, pinned exactly, with no network use, and every document is
opened with `{ isEvalSupported: false, fontExtraProperties: true }` (ADR-0004 amendment, S1-7).

Two alternatives were compared:

- **pdfjs-dist:** the same engine, but 37.6 MB and an optional native canvas. It is the fallback.
- **pdf-parse 2.x:** a hard native `@napi-rs/canvas` dependency, pins pdf.js 5.4, gives plain-text output, and
  has not been published since 2025-10.

Owner decision OD-1: ADR-0004 is accepted. `pdfjs-dist` is the fallback, and spike task 1.4 is the go/no-go.

### D3. Commit guard (FR-87): no integrity-locked file is touched

**Proportionality (S1-12).** The guard protects against *accidental* disclosure by a developer or an agent: a
force-added file, a copied PDF or image, a pasted passage, a dumped key. It is not a defence against a
determined insider (who could paraphrase), so it uses exact hashes and exact normalised word runs, no fuzzy
similarity, no general allowlist machinery and no network (the owner-approved exact canonical Land-name exception is documented in the resume amendment).

- **`scripts/content/guard.mjs`:** plain ESM with JSDoc types and Node built-ins; the owner-approved exact-name exception imports the canonical `LAND_NAMES` from erasable TypeScript (Node >=22.18). It exports pure rule functions
  and `runPreCommitGuard()` / `runRepoCheck()`. Rules, in order:
  1. **Path rules** (`PATH_RULES`): `docs/input/sources/*.pdf`, `content/generated/**`, `content/local/**`,
     matched **case-insensitively** on the POSIX path (SEC-6), so `Content/Generated/x` cannot slip through a
     case-insensitive file system. The hand-resolution file is always blocked (T-4). Dataset-free.
  2. **Source PDF hash check** (SEC-1, CF-04): the SHA-256 of every staged (pre-commit) or tracked (CI) blob,
     including binary and large files, is compared with the two hashes parsed from the committed
     `docs/input/sources/README.md`. A hit names the path as a copy of a source PDF, whatever its name or
     folder. Dataset-free, so it **runs in CI**. Cost: one streaming hash per blob; the repository is small.
  3. **Generated image hash check** (SEC-1, local only): when the dataset is present, blobs are compared with the
     SHA-256 of every file in `content/generated/images/`. A hit names the path and the image key.
  4. **Text scan** (SEC-2, CF-05, local only): see "Text matching rule".
  5. **Answer-key leak check** (SEC-3, local only): see "Answer-key rule".
- **Scan scope:** staged (or tracked) files outside `docs/input/sources/`, `content/generated/`, `content/local/`
  and `content/fixture/`. Files the text rules cannot read are **skipped visibly** (SEC-5): binary (known binary
  extension, or a NUL byte in the first 8 KiB) or larger than 5 MiB. Each skipped path is printed with its reason
  ("binary", "too large") and counted separately from the scanned count; the hash checks still apply to them.
- **Text matching rule (SEC-2, OD-3 floor kept).** Both sides are normalised the same way (one shared function
  with a parity test against `lib/content/normalize.ts`, F6): Unicode NFC; case-fold; typographic quotes and
  dashes folded to ASCII; common escapes decoded (`\n`, `\t`, `\"`, `\'`, `\uXXXX`, `&quot;`, `&amp;`, `&nbsp;`);
  every character that is not a letter or digit becomes a space; whitespace collapses. The result is a word list.
  - A catalogue string (question, option or image description) with **8 or more words** contributes every run of
    8 consecutive words (a "shingle") whose joined length is at least 20 characters.
  - A string with **2 to 7 words** contributes itself as one key, only if it has at least **20 normalised
    characters**; shorter strings ("Bayern", "1949", "Bild 1") are never scanned (OD-3). A single word is never a
    key, however long: one long compound noun is ordinary German vocabulary, not a copied passage.
  - A file matches when any window of its word list equals a key. Windows are word-aligned, so a key never
    matches inside a longer word. Lookup is a hash set per window length (8 plus the short-key lengths 2–7),
    O(7 × words in the file).
  - **Why this keeps false positives low.** Eight consecutive words reproduced exactly from one specific
    catalogue are very unlikely to arise independently in code, tests or docs, while any copy-paste of a passage
    (even re-cased, re-quoted or wrapped in a string literal) contains such a run. The 20-character floor
    and the single-word exclusion remove Land names, years and vocabulary, which ordinary code and docs do use. The residual risk is a short
    whole option of 20+ characters that the project also writes itself (§ Risks); the output names the question
    ID, so the developer can confirm and reword. Seven words of a longer string are deliberately not flagged.
- **Answer-key rule (SEC-3).** In a scanned file, a *pair* is a question ID token (`G-001`…`G-300`,
  `<Land>-01`…`-10`) followed, within 40 characters and before the next ID token, by a standalone answer token:
  a letter A–D or a digit 0–3 (A=0 … D=3). Pairs are counted per distinct ID. A file is flagged when it has
  **at least 20 pairs and at least 90 % of them equal the generated key**. By chance a pair agrees 25 % of the
  time, so 18 or more agreements out of 20 is practically impossible without a copied key; a handful of
  hand-written test pairs (< 20) never triggers. Output: path and pair count only, no ID and no answer.
- **Dataset states (S1-13, SEC-4).**
  - *Absent:* `content/generated/` does not exist. Rules 3–5 are skipped and the output says so ("text scan
    skipped: no local dataset"); rules 1–2 run. Exit 0 on a clean tree. This is the CI and fresh-clone state.
  - *Present:* `questions.json` and `answers.json` parse, and `images/` is readable. All rules run.
  - *Corrupt or unreadable:* the directory exists but either file is missing, unparseable or unreadable, or
    `images/` cannot be listed. The guard **fails closed**: exit non-zero, "content scan NOT RUN: local dataset
    unreadable (<path>)". It never passes silently.
- **Output** names paths, rule names, question or image IDs and counts, never matched text.
- **Pre-commit:** `scripts/hooks-pre-commit.mjs` (not locked) gets a step "0 — content guard" before the
  secrets scan; `.githooks/pre-commit` already execs this file. Its pre-existing shell-interpolated git calls are
  replaced by `execFileSync` with argument arrays (SEC-10).
- **Hook activation (SEC-7):** a `prepare` script runs a small Node helper that sets `git config core.hooksPath
  .githooks` inside a git work tree and prints a notice (no failure) outside one. README and
  `docs/content-preparation.md` state which checks are local only (rules 3–5) and which run in CI (rules 1–2).
- **CI repository check:** `tests/content/repo-guard.test.ts` (Vitest unit layer, so it runs in CI through
  `npm run test:coverage`) runs `git ls-files` and applies rules 1–2 to every tracked path and blob, and rules 3–5
  when a dataset is present locally. A violation fails the test and names each path. CI workflows are
  integrity-locked, so this test is "the content check job" of the spec. The baseline scenario name "CI check
  enforces path rules only" is kept for archive matching; its body states that "only" means "no
  dataset-dependent rule".
- **Red/green fixtures (DoD):** `tests/content/guard.int.test.ts` creates a temporary git repository with a
  hook that calls the guard: force-added PDF, generated file, resolution file, a renamed PDF copy, a copied image,
  a copied passage, a key dump, a corrupt dataset — each refused with the path named; a clean commit succeeds.

### D4. Synthetic fixture (FR-88, T-2)

- **Generator:** `scripts/content/generate.ts` is a pure function of constants, with no randomness and no
  comparator shuffles.
- **IDs** are structural and shared with the real dataset:
  - general questions: `G-001` to `G-300`;
  - Land questions: `<ISO code>-01` to `-10`, for example `BY-03`.
- **Texts:** `Synthetische Frage <ID>`, `Synthetische Antwort <ID> <A-D>` and `Synthetische Bildbeschreibung <ID>`.
  All of them match the pattern.
- **Correct option:** `(n * 7 + landIndex) % 4`, so all 4 positions occur.
- **Image questions:** the fixture mirrors the real structure and uses the same IDs as `lib/content/images.ts`
  (IDs are structural, not content):
  - 24 with one question image: 8 general questions plus `<Land>-08` for every Land;
  - 19 with four picture options: 3 general questions plus `<Land>-01` for every Land.

  Picture-option texts follow the pattern (`Synthetische Antwort <ID> <A-D>`); each option image's alt text is
  `Synthetische Bildbeschreibung <ID> <A-D>`, a question image's alt text is `Synthetische Bildbeschreibung <ID>`.
- **Images:** 100 synthetic PNGs (24 + 19 × 4), 64 × 48 RGB geometric patterns, each distinct, stored with deflate
  level 0. The bytes are then independent of the zlib version across Node 22 and 24.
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
3. **Extract** (ADR-0004 as amended): the catalogue's text items and image XObjects, minus the header logo
   placement (exactly 1 must be found, otherwise stop: the layout changed); the answer PDF's text items with a
   bold flag (`fontExtraProperties: true`).
4. **Parse:**
   - the catalogue: part, Land, number, text, 4 options; each image XObject is assigned to the nearest question
     heading above it on the same page. A question with 1 image gets a question image. A question with 4 images
     gets one per option, paired through the "Bild n" label printed with each picture. Any other count, or a
     pairing that is not 1:1, stops the ingestion and names the ID;
   - the image descriptions, taken from the catalogue where the parser finds them;
   - the answer PDF: per (part, Land, number), the marked option text. For picture options this is the
     "Bild n" label, which matches like any option text.
5. **Match:** after the matching normalisation (F8), the marked text must equal exactly 1 of the 4 catalogue
   options; if no option equals it, the numeric-answer rule (below) may select one. Zero or several matches make
   the entry unmatched. **Historical figures, measured 2026-12-01** on the verified PDFs: 441 of 460 match by exact
   text and 19 are unmatched; with the numeric-answer rule and the F8 matching key, 459 match and 1 remains
   (G-014; measured 2026-12-01 in task 7.5, smoke-evidence.txt; G-239 matches through typographic folding). The spec scenarios are count-agnostic ("N match,
   the hand-resolution file resolves the other 460 − N"); the figures live here and in the smoke evidence only
   (S1-15, COR-5). The earlier figure 414/46 from the feasibility run was wrong.
6. **Resolutions:** `content/local/answer-resolutions.json` is
   `{schemaVersion:1, resolutions:[{id, correct:"A"|"B"|"C"|"D"}]}` (zod, OD-5). The cases:
   - an unresolved ID: stop, exit 1, and list the IDs only;
   - an unknown ID: an error;
   - a resolution that contradicts an automatic match: an error naming the ID;
   - a resolution that agrees with an automatic match: a notice.

   The same file carries the **image descriptions** the parser could not take from the catalogue (FR-89, S1-5):
   `imageDescriptions:[{image:"<id>"|"<id>-<n>", alt}]`, where the key equals the image file name without
   `.png`. An image with neither an extracted nor a hand description stops the ingestion (exit 1) and lists the
   image keys only. A hand description for an image key that does not exist is an error. A hand description
   for an image that already has a catalogue description is also an error naming the image key (CF-06,
   consistent with OD-5: the hand file never silently overrides the catalogue). The descriptions are written by
   the owner in German and stay git-ignored.
7. **Assemble and validate** with the dataset-intrinsic checks: counts, options, answers, images. Topic checks are
   left out, because the mapping may not exist before the first classification.
8. **Atomic write:** build `content/local/.staging/`, then rename it over `content/generated/`, and remove the old
   copy last. Every failure happens before the rename, so the previous dataset stays intact.
9. **Print counts only:** questions, image questions (question images and picture-option questions), image
   files, descriptions from the catalogue and by hand, automatic matches and hand matches.

**Parser and matching rules (review round 1, S1-11).**

- **F2 hyphen joining** (`joinLines`): a line ending in letter + "-" is joined to the next line as follows.
  The hyphen and a space are kept when the next line starts with a conjunction ("und", "oder", "bzw.",
  "sowie"): an elliptical compound such as "Bundes- und Landes…". The hyphen is kept without a space when the next
  line starts with an upper-case letter or a digit, or when the text before the hyphen is an all-caps
  abbreviation or a digit (a hyphenated compound). Otherwise the hyphen is a line-break hyphen and is removed.
- **F3 continuation lines:** a line continues the current option or question text only if its vertical gap to
  the previous line is within the line-gap tolerance and it starts in that text's column (x within tolerance).
  Any other line between a heading and the next heading is a parse error naming the question ID, never merged.
- **F4 answer-section integrity:** the answer parser must yield exactly 460 entries, in the order of
  `allQuestionIds`, with 16 Land sections of 10. Missing, duplicate and unknown IDs and a wrong section count are
  each reported by ID or count, and stop the ingestion before matching.
- **F7 font names:** a page without resolvable font names produces one error for that page with the count of
  affected items, not one error per item.
- **F8 matching normalisation:** for matching (and NFR-34 comparison) only, text is NFC-normalised and
  typographic quotes („ “ ” ‚ ‘ ’ « ») and dashes (– — ‑) fold to ASCII. Stored dataset text is never changed. The
  exactly-one-hit rule is unchanged.
- **Numeric-answer rule (S1-14, CF-02).** Applied only when no option equals the marked text. It selects option
  *k* when **all** of these hold, otherwise the entry stays unmatched:
  1. each of the 4 options, after matching normalisation, is exactly one character `0`–`9`;
  2. the marked text, after matching normalisation and with trailing whitespace removed, ends in a run of
     digits of length exactly 1 (so "…12" ends in the run "12" and does not qualify);
  3. that digit equals exactly one of the 4 options (0 or 2+ equal options: unmatched).

  The rule is deterministic and has no tie-break; trailing punctuation after the digit disqualifies the entry
  rather than being guessed away. Regression tests cover the 5 ambiguity cases of the spec (no option equal,
  two equal options, a non-single-digit option, a digit inside a longer number, a digit not at the end), and
  picture options ("Bild n") are not single digits, so the rule never applies to them.
- **F10 version check:** the Stand pattern tolerates whitespace inside the date
  (`/Stand\s*:?\s*07\s*\.\s*05\s*\.\s*2025/`). The messages separate the causes: a hash mismatch means the
  wrong file; a matching hash without the Stand line means the extraction or layout changed (a parser problem,
  not a download problem).
- **SEC-8 image names:** the schema restricts `image.file` to `images/<ID>.png` or `images/<ID>-<1-4>.png` with
  the ID pattern; the loader never probes the file system for a reference that failed this check.

**Output layout** (shared with the fixture):

- `manifest.json`: `{schemaVersion, kind:"generated"|"fixture", catalogueStand, counts}`;
- `questions.json`;
- `answers.json`;
- `images/<id>.png` for a question image (for example `images/G-055.png`);
- `images/<id>-<n>.png` for an option image, `<n>` = 1 to 4 for options A to D in catalogue order (for example
  `images/BY-01-3.png` is option C of BY-01).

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
- the repository check: case-insensitive path rules and the source PDF hash check (D3 rules 1–2);
- the schema and fixture drift tests;
- the static checks:
  - NFR-37: `app/`, `components/` and `lib/` reference `CONTENT_DIR`, `content/generated` or `content/fixture`
    only in `loader.ts` and in tests;
  - NFR-34: no workflow references `docs/input/sources/`.

`unpdf` is installed by `npm ci`, but nothing runs it. `content:check` on the real data is local only. Its committed
report has counts, pass/fail and IDs only.

## Data model

**Image:** `{file, alt}`. `file` is relative to the dataset directory (`images/…png`); `alt` is the non-empty
German text alternative.

**Option:** `{text, image?: Image}`.

**Question:** `{id, part:"general"|"bundesland", number, land?, text, options:[4 Option], image?: Image}`

- `number` is 1–300 for general questions and 1–10 for Land questions.
- `land` is the German Land name.
- A **picture-option question** has an image on all 4 options and no question image. A question never mixes
  picture and plain options, and never has both a question image and option images (schema refinement).
- For picture options, `text` holds the catalogue's option label ("Bild n"); answer matching, the word-for-word
  comparison and the answer index work on it unchanged.

**Why one option object, not a parallel `optionImages` array.** We considered keeping `options:[4 strings]` and
adding `optionImages?:[4 Image]`. That keeps text-only consumers unchanged, but two arrays must stay aligned:
the shuffle of slice 5 (FR-25) and the S4/S9 answer quotes would each have to reorder both. With one object per
option, text and picture move together, and the answer key (`correct: 0..3`) still indexes one array. The cost is
that every consumer reads `option.text` instead of a string; there are no consumers yet. A discriminated union
(`kind:"text"|"picture"`) was rejected: it adds a field that the all-or-none refinement already implies.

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
  duplicate, unknown ID, Land ID); and the image checks (FR-4, S1-5):
  - 43 image questions;
  - 24 question images, on exactly the IDs of `images.ts` (8 general plus `<Land>-08` for each of the 16 Länder);
  - 19 picture-option questions with 4 option images each, on exactly the IDs of `images.ts` (3 general plus
    `<Land>-01` for each Land);
  - 100 referenced image files, each existing, each referenced once, each named by the rule above, each with a
    non-empty alt text;
  - no question mixes picture and plain options or has both kinds of image.

  A failed image check names the question ID and, for an option image, the option letter.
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
- **Terminal and report carry the same facts (CF-03):** a word-for-word mismatch prints its question ID and
  position on the terminal as well as in the report; an end-to-end test of `scripts/content/check.ts` asserts it.
- **Labels only when they are IDs (F5, SEC-9):** the check prints a question or image label only if it matches
  the ID schema; otherwise it refers to the entry by position ("question 17"), so a malformed dataset cannot
  push content text into the output.
- **NFR-34 comparison (F1, CF-09):** the catalogue stream records each line-end hyphen as optional, so a dataset
  word matches with or without it; no other character is optional. Options shorter than 3 characters match only
  as a whole token (bounded by non-letter, non-digit characters), so "7" never matches inside "17".
- Guard output names paths and question IDs, never the matched strings.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Bold detection does not work through the font names of the answer PDF | Resolved by the spike: it works with `fontExtraProperties: true` (460 of 460 questions with exactly 1 bold option). `pdf.ts` always sets the option; a parser test asserts that a document without resolvable font names is an error, not "0 bold". |
| Image XObjects are misassigned: the page-header logo counted as content, or a picture paired with the wrong option | Resolved by the spike and the ADR-0004 amendment (S1-7): the logo is the single placement recurring on all 191 pages and is dropped (0 or 2+ such placements stop the ingestion); images are assigned per XObject to the nearest heading above; picture options are paired by their "Bild n" label, 1:1 or stop. The structural check pins the 24 + 19 IDs and the 100 files. Parser tests cover the rule on synthetic items. Residual: a wrong pairing within one question is not caught by counts; the owner's local vision review of the 19 picture-option questions in slice 5 covers it. |
| The catalogue gives no usable description for some images (likely for option images) | The hand-resolution file carries `imageDescriptions` (FR-89). The ingestion stops and lists the image keys until each has one. |
| BAMF layout parsing: hyphenation, split questions (Aufgabe 248) | Pure parser tests on synthetic items; the hand-resolution fallback; the NFR-34 comparison. |
| NFR-34 is partly circular (the same text layer) | `compare.ts` checks against the page text stream, independently of the parser's segmentation. The report names the method. |
| The real classification and the owner's FR-82 decisions are not finished when the rest of the slice is | CI is independent of them (OD-2). Archiving is gated on `content:check` passing over the real files (task 6.10), and the decisions are requested early (task 3.12). |
| The guard text scan gives false positives or misses short strings | The 20-character floor (OD-3) and the 8-word shingle rule (D3) keep false positives low; a short whole option of 20+ characters that the project also writes itself is the residual risk, reported by ID so the developer can reword. Strings below the floor are deliberately missed; the path and hash rules cover the sources fully. |
| A renamed copy of a source PDF or an extracted image is committed | Hash checks over every staged or tracked blob (D3 rules 2–3); the PDF rule needs no dataset and runs in CI. |
| A corrupt local dataset silently disables the scan | Fail closed (S1-13); only an absent dataset is a skip, and it is printed. |
| Item-split words in the catalogue text layer (F9, fixed 2026-12-02) | Width-aware 0.1-em joining and source printed-line reconstruction; `f9-evidence.txt`, `red-evidence-r2.txt`, `smoke-evidence.txt`. |
| An image key without any description (F14, monitor) | Never silent: the ingestion stops and lists the key. All 100 alt texts currently resolve from the catalogue. |
| Slice 1 does not run the CI build and e2e on the fixture (CF-07, deferred) | Slice 2 must point the CI build and e2e run at `CONTENT_DIR=content/fixture` and prove "CI runs without source PDFs" in full; recorded as a slice 2 task (task 7.6). |
| Committed evidence contains real content or home paths | Reports hold counts and IDs only, and a test checks this. The existing pre-commit home-path rule applies; RED and smoke logs replace the home prefix with `~`. |

## Resume amendment — 2026-12-02

F9 is confirmed: one same-line split inside a word. PDF extraction retains width and font size;
fragments with a gap below 0.1 em join without a space. The actual split is 0.002 em; observed normal
word gaps include 0.227 em. Missing geometry keeps the legacy space join. The source comparator
reconstructs printed lines directly from raw items, independent of question/option segmentation,
while retaining actual line breaks for hyphenation. Comparator matching rules were not relaxed.
Evidence: `f9-evidence.txt`, `red-evidence-r2.txt`, `green-evidence-r2.txt`, `smoke-evidence.txt`.

The verified 2026-12-02 run gives 460 automatic matches and zero hand resolutions. Previous 459/1
figures remain historical measurements, not current expectations. No hand-resolution file is needed
when all answers and image descriptions resolve automatically.

Owner-approved D3 clarification (2026-12-02): exact canonical names from `LANDS` are exempt from
short-option matching only; longer passages containing a name remain scanned. The local source-string
check has the identical whole-name exemption. Every staged/tracked blob is hash-checked before
text-scan exemptions, so a renamed PDF or image in an exempt folder is still refused.

Round 2 validation uses strict answer/mapping schemas before loader type narrowing. Check diagnostics
defensively handle null questions and malformed IDs, topic values and resolution field names without
echoing those untrusted values. See `docs/qa/phase-4/slice-1-owner-decisions.md` for the deliberate
invalid-topic assertion amendment.
