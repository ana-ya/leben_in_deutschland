// Task 2.18 — error-clarity eval cases for the ingestion messages (FR-84, FR-89).
// Graded by the eval-suite workflow (fresh eval-judge agent). Each produce() calls a
// formatter of lib/content/ingest/messages.ts with SYNTHETIC inputs only.
// Contract for lib/content/ingest/messages.ts:
//   missingSourceMessage(i: { file: string; obtainFrom: string; targetPath: string }): string
//   hashMismatchMessage(i: { file: string; expected: string; actual: string; obtainFrom: string; targetPath: string }): string
//   unresolvedAnswersMessage(i: { ids: string[]; resolutionsPath: string }): string
import { hashMismatchMessage, missingSourceMessage, unresolvedAnswersMessage } from "../../lib/content/ingest/messages.ts";

interface EvalCase {
  id: string;
  trace: string[];
  dimension: string;
  capability: string;
  scenario: string;
  produce: () => Promise<string>;
  rubric: string[];
}

const BAMF_URL = "https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile";

export const cases: EvalCase[] = [
  {
    id: "eval-content-missing-source-pdf",
    trace: ["FR-84"],
    dimension: "error-clarity",
    capability: "content-ingestion",
    scenario: "`npm run content:ingest` on a fresh clone where the BAMF catalogue PDF has not been downloaded yet.",
    produce: async () =>
      missingSourceMessage({
        file: "bamf-gesamtfragenkatalog-2025-05-07.pdf",
        obtainFrom: BAMF_URL,
        targetPath: "docs/input/sources/bamf-gesamtfragenkatalog-2025-05-07.pdf",
      }),
    rubric: [
      "CRITICAL: no stack trace, no driver/library internals, no JavaScript error object text",
      "names the missing file by its file name",
      "gives the public download URL",
      "gives the exact target path where to place the file (docs/input/sources/<file>)",
      "states that nothing was written (the dataset was not created or changed)",
      "is short, blame-free and tells the developer the next step (download, place, re-run)",
    ],
  },
  {
    id: "eval-content-hash-mismatch",
    trace: ["FR-84"],
    dimension: "error-clarity",
    capability: "content-ingestion",
    scenario: "`npm run content:ingest` where the answer PDF on disk differs from the recorded version (SHA-256 mismatch).",
    produce: async () =>
      hashMismatchMessage({
        file: "lid-einbuergerung-fragen-und-antworten-2026-11-02.pdf",
        expected: "dc464e525cc907a164e19318c6ac1983c4309605e865c7ed8d020b7a8de8a468",
        actual: "0000000000000000000000000000000000000000000000000000000000000000",
        obtainFrom: "lid-einbuergerung.de",
        targetPath: "docs/input/sources/lid-einbuergerung-fragen-und-antworten-2026-11-02.pdf",
      }),
    rubric: [
      "CRITICAL: no stack trace and no library internals",
      "names the affected file",
      "shows both the expected and the actual SHA-256 hash, clearly labelled",
      "gives the next step: obtain the recorded version (where) and place it (where), or update the recorded hash deliberately",
      "states that the existing dataset was left unchanged",
    ],
  },
  {
    id: "eval-content-unresolved-answers",
    trace: ["FR-89"],
    dimension: "error-clarity",
    capability: "content-ingestion",
    scenario: "`npm run content:ingest` where 2 answer-key entries did not match automatically and have no hand resolution.",
    produce: async () => unresolvedAnswersMessage({ ids: ["G-010", "BY-05"], resolutionsPath: "content/local/answer-resolutions.json" }),
    rubric: [
      "CRITICAL: contains no question, option or answer text — question IDs only",
      "lists exactly the unresolved IDs (G-010, BY-05)",
      "names the hand-resolution file path content/local/answer-resolutions.json",
      "gives a format hint for a resolution entry (id plus a letter A-D)",
      "states that nothing was written",
    ],
  },
];

// @trace FR-84, FR-89
