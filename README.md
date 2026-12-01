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
3. **Add the hand resolutions** in `content/local/answer-resolutions.json` (git-ignored). It resolves the
   answer-key entries that do not match automatically and any image without a text alternative. On a
   fresh machine, run step 4 once: it stops and lists exactly the IDs that need a resolution. Format:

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
5. **Check the dataset:**

   ```bash
   npm run content:check
   ```

   It runs the structural checks and the word-for-word comparison with the catalogue and writes the
   counts-only report `docs/qa/content-check-report.md`.
6. **Start the app:** `npm run dev`. To run with the committed synthetic fixture instead (as CI does), set
   `CONTENT_DIR=content/fixture`.

Do not commit `docs/input/sources/*.pdf`, anything under `content/generated/` or anything under
`content/local/`; all three are listed in `.gitignore`. Only project-owned data is versioned: the
JSON Schemas (`content/schema/`), the synthetic fixture (`content/fixture/`) and the ID-only topic files
(`content/topic-mapping.json`, `content/topic-review.md`). The topic classification procedure is in
`docs/content-preparation.md`.
