# Leben in Deutschland

A locally runnable study app for the German "Leben in Deutschland" test and the Einbürgerungstest.

## Content setup

The question catalogue, the answer key and the catalogue images are **not part of this repository**.
You build the dataset on your own machine from two PDFs. The source files and the generated content
**must not be committed**; a pre-commit guard and a CI repository check refuse them (FR-87).

1. **Download the BAMF catalogue** (Gesamtfragenkatalog, Stand 07.05.2025) from the public BAMF source:
   <https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile>
   and save it as `docs/input/sources/bamf-gesamtfragenkatalog-2025-05-07.pdf`.
2. **Obtain the answer PDF** "Fragen und Antworten" published by **lid-einbuergerung.de** (an independent
   learning site, not a BAMF source) and save it as
   `docs/input/sources/lid-einbuergerung-fragen-und-antworten-2026-11-02.pdf`.

   Both files go into `docs/input/sources/`. Their SHA-256 hashes are recorded in
   `docs/input/sources/README.md`; the ingestion refuses any other version.
3. **Add hand resolutions if needed** in `content/local/answer-resolutions.json` (git-ignored). It resolves the
   answer-key entries that do not match automatically and any image without a text alternative. On a
   fresh machine, run step 4 once: if any entry remains unresolved, it stops and lists exactly the IDs
   that need a resolution. If every answer and image description resolves automatically, no hand-resolution
   file is needed. Format:

   ```json
   {
     "schemaVersion": 1,
     "resolutions": [{ "id": "<question ID>", "correct": "<A|B|C|D>" }],
     "imageDescriptions": [{ "image": "<image key>", "alt": "<German description>" }]
   }
   ```

4. **Build the dataset:**

   ```bash
   npm install
   npm run content:ingest
   ```

   It verifies both files, extracts the questions, options, images and answer key, and writes the dataset
   to `content/generated/` (git-ignored). It prints counts only.
5. **Create the topic files** `content/topic-mapping.json` and `content/topic-review.md` (committed, IDs
   only) by following the classification and review procedure in `docs/content-preparation.md`. It runs
   on the generated dataset of step 4; the owner decides every flagged entry in the review file.
6. **Check the dataset:**

   ```bash
   npm run content:check
   ```

   It runs the structural checks, the topic-file checks and the word-for-word comparison with the catalogue
   and writes the counts-only report `docs/qa/content-check-report.md`.
7. **Start the app:** `npm run dev`. To run with the committed synthetic fixture instead (as CI does), set
   `CONTENT_DIR=content/fixture`.

Do not commit `docs/input/sources/*.pdf`, anything under `content/generated/` or anything under
`content/local/`; all three are listed in `.gitignore`. Only project-owned data is versioned: the
JSON Schemas (`content/schema/`), the synthetic fixture (`content/fixture/`) and the ID-only topic files
(`content/topic-mapping.json`, `content/topic-review.md`).

### Commit guard: what runs where

`npm install` (or `npm ci`) sets `git config core.hooksPath .githooks`, so the pre-commit content guard is
active from the first commit. It never prints the matched text, only paths, IDs and counts.

| Check | Pre-commit (local) | CI repository check |
|---|---|---|
| Path rules: `docs/input/sources/*.pdf`, `content/generated/**`, `content/local/**` (case-insensitive) | yes | yes |
| Source PDF copy under any name (SHA-256 recorded in `docs/input/sources/README.md`) | yes | yes |
| Copy of a generated image (SHA-256 of `content/generated/images/*`) | yes, with a local dataset | no |
| Catalogue text: 8 consecutive words, or a whole 2–7-word string of 20+ characters | yes, with a local dataset | no |
| Answer-key copy: 20+ "ID answer" pairs, 90 %+ equal to the generated key | yes, with a local dataset | no |

Without `content/generated/` (a fresh clone, CI) the three dataset checks are skipped and the output says
so. If `content/generated/` exists but is incomplete or unreadable, the guard refuses the commit with
"content scan NOT RUN"; re-run `npm run content:ingest` or remove the folder.
