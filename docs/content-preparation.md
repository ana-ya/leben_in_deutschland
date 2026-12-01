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

Before committing, the pre-commit guard checks that no catalogue text has leaked into a tracked file.
