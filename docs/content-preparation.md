# Content preparation (local, owner's machine)

How the real dataset and its topic files are prepared (FR-7, FR-82, FR-83, FR-89). Everything here runs
locally; CI only ever uses the synthetic fixture in `content/fixture/` (FR-88). No step sends content to
a service at app runtime: the app contains no AI-service call (A-2).

## What is committed and what is not

| Path | Committed | Content |
|---|---|---|
| `docs/input/sources/*.pdf` | never | the BAMF catalogue and the third-party answer PDF |
| `content/generated/` | never | the generated dataset (questions, options, images, answer key) |
| `content/local/` | never | `answer-resolutions.json` (hand resolutions), scratch files |
| `content/topic-mapping.json` | yes | question ID → topic key and confidence flag, IDs only |
| `content/topic-review.md` | yes | flagged IDs with the proposed topic and the owner decision, IDs only |

## Procedure

1. **Ingest.** Follow the content setup in `README.md` and run `npm run content:ingest`. The dataset is
   written to `content/generated/`.
2. **Classify (AI-assisted, local).** The owner runs an AI assistant locally over
   `content/generated/questions.json` and asks it to assign each of the 300 general questions (`G-001` to
   `G-300`) to exactly one topic key — `politik` (Leben in der Demokratie), `geschichte` (Geschichte und
   Verantwortung) or `gesellschaft` (Mensch und Gesellschaft) — with a confidence flag: `none`,
   `low-confidence` or `ambiguous`. The assistant returns an **ID-only draft**: one
   `{ "id", "topic", "flag" }` per general question, and no question, option or image text. Bundesland
   questions are never classified: their topic is derived ("Bundesland", FR-8).
3. **Write the topic files.**
   - `content/topic-mapping.json`: `{ "schemaVersion": 1, "entries": [{ "id": "G-001", "topic": "politik", "flag": "none" }, …] }`
     with exactly the 300 general IDs.
   - `content/topic-review.md`: one row per flagged entry, in the table
     `| ID | Proposed topic | Owner decision |`, with the decision left empty for now.
4. **Owner decisions.** The owner decides every flagged row (FR-82): the decision column gets a topic key.
   Where the decision overrides the proposal, the mapping entry's `topic` is changed to the decision.
5. **Check.** `npm run content:check` validates both files against the dataset: 300 general IDs, valid keys
   and flags, every topic used, flagged entries and review rows 1:1, every row decided, every override
   reflected. The slice is archived only after this passes (OD-2).

## Commit guard: local-only and CI checks

`npm install` / `npm ci` activates the git hooks (`git config core.hooksPath .githooks`, the `prepare`
script). Before every commit, the pre-commit guard (`scripts/content/guard.mjs`) checks the staged files;
the CI repository check (`tests/content/repo-guard.test.ts`, unit layer) applies the dataset-free rules to
every tracked file. Output names paths, IDs and counts only, never the matched text.

| Rule | Pre-commit (local) | CI |
|---|---|---|
| 1. Path rules, case-insensitive: `docs/input/sources/*.pdf`, `content/generated/**`, `content/local/**` | yes | yes |
| 2. Source PDF copy under any name: SHA-256 equal to a hash in `docs/input/sources/README.md` | yes | yes |
| 3. Generated image copy: SHA-256 equal to a file in `content/generated/images/` (names the image key) | local dataset only | no |
| 4. Catalogue text: 8 consecutive words of a longer string, or a whole 2–7-word string of 20+ normalised characters, re-cased, re-quoted or escaped (names the question ID) | local dataset only | no |
| 5. Answer-key copy: 20+ "ID answer" pairs in one file, 90 %+ equal to the generated key (path and pair count only) | local dataset only | no |

Rules 3–5 need the local dataset. Without `content/generated/` they are **skipped visibly** ("… skipped: no
local dataset"); that is the CI and fresh-clone state. If `content/generated/` exists but `questions.json`
or `answers.json` is missing or not valid JSON, or `images/` cannot be listed, the guard **fails closed**
("content scan NOT RUN: local dataset unreadable (<path>)"): re-run `npm run content:ingest` or remove the
folder. Binary files and files over 5 MiB are listed as skipped for the text rules (with the reason) and
are still hash-checked.

Owner-approved clarification (2026-12-02): the rule 4 short-option branch exempts only whole
options equal to an exact canonical name in the existing 16-entry `LAND_NAMES` list. Longer passages
containing a name remain protected. Hash checks cover every staged/tracked blob, including folders
excluded from text matching; a renamed PDF/image in the synthetic-fixture folder is still refused.
Evidence: `docs/qa/phase-4/slice-1-owner-decisions.md`,
`openspec/changes/add-content-foundation/guard-r2-evidence.txt`.
