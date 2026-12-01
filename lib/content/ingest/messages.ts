// Every user-facing message of the content CLIs (design § Error handling). Each says what is
// wrong, where to obtain the file and where to place it. No stack traces, no library internals and
// never content text: only file names, paths, hashes, counts and IDs. The eval cases in
// evals/cases/content.eval.ts grade these formatters (error-clarity).

export const SOURCES_README = "docs/input/sources/README.md";
export const RESOLUTIONS_PATH = "content/local/answer-resolutions.json";
export const EXPECTED_STAND = "Stand 07.05.2025";

const NOTHING_WRITTEN = "Nothing was written: the dataset was not created or changed (an existing one is left as it was).";

export function missingSourceMessage(i: { file: string; obtainFrom: string; targetPath: string }): string {
  return [
    `Missing source file: ${i.file}`,
    `  Download it from: ${i.obtainFrom}`,
    `  Place it at:      ${i.targetPath}`,
    `  Then re-run:      npm run content:ingest`,
    `  ${NOTHING_WRITTEN}`,
  ].join("\n");
}

export function hashMismatchMessage(i: { file: string; expected: string; actual: string; obtainFrom: string; targetPath: string }): string {
  return [
    `Source file differs from the recorded version: ${i.file}`,
    `  Expected SHA-256: ${i.expected}`,
    `  Actual SHA-256:   ${i.actual}`,
    `  Next step: obtain the recorded version from ${i.obtainFrom} and place it at ${i.targetPath}, then re-run npm run content:ingest.`,
    `  If the source has deliberately changed, update its sha256 in ${SOURCES_README} in a reviewed change first.`,
    `  ${NOTHING_WRITTEN}`,
  ].join("\n");
}

/**
 * F10: the catalogue's hash matched the record (so it IS the recorded file), but the extracted text has no
 * "Stand 07.05.2025" line: the extraction or the parser's view of the layout changed. Not a download problem.
 */
export function standNotFoundMessage(i: { file: string }): string {
  return [
    `Version line not found: the text extracted from ${i.file} does not contain "${EXPECTED_STAND}".`,
    `  The file's SHA-256 matches the recorded version, so the file itself is correct: the PDF text extraction or the`,
    `  expected layout has changed (for example after a PDF library update). The extraction or the parser must be`,
    `  checked and updated deliberately; replacing the file will not help.`,
    `  ${NOTHING_WRITTEN}`,
  ].join("\n");
}

export function sourcesReadmeMessage(i: { readmePath: string; reason: string }): string {
  return [
    `Cannot read the source records in ${i.readmePath}: ${i.reason}`,
    `  The file lists the source PDFs with their download location and SHA-256 hash; restore it from git (git checkout -- ${SOURCES_README}).`,
    `  ${NOTHING_WRITTEN}`,
  ].join("\n");
}

export function extractionFailedMessage(i: { file: string; cause: string }): string {
  return [
    `Could not read ${i.file}: ${i.cause}`,
    `  Check that the file is the complete, verified PDF (see ${SOURCES_README}).`,
    `  ${NOTHING_WRITTEN}`,
  ].join("\n");
}

export function parseErrorsMessage(i: { file: string; errors: string[] }): string {
  return [
    `The layout of ${i.file} did not parse as expected (${i.errors.length} problem(s)):`,
    ...i.errors.map((e) => `  - ${e}`),
    `  The parser names question IDs and positions only. If the PDF layout has changed, the parser must be updated deliberately.`,
    `  ${NOTHING_WRITTEN}`,
  ].join("\n");
}

const RESOLUTION_FORMAT = `{ "schemaVersion": 1, "resolutions": [{ "id": "<question ID>", "correct": "<A|B|C|D>" }], "imageDescriptions": [{ "image": "<image key>", "alt": "<German description>" }] }`;

export function unresolvedAnswersMessage(i: { ids: string[]; resolutionsPath: string }): string {
  return [
    `${i.ids.length} answer-key entr${i.ids.length === 1 ? "y" : "ies"} did not match automatically and ${i.ids.length === 1 ? "has" : "have"} no hand resolution:`,
    `  ${i.ids.join(", ")}`,
    `  Add one entry per ID to ${i.resolutionsPath}, with the correct option as a letter A–D, for example:`,
    `    { "id": "${i.ids[0] ?? "<question ID>"}", "correct": "<A, B, C or D>" }`,
    `  File format: ${RESOLUTION_FORMAT}`,
    `  Verify each answer in the BAMF Online-Testcenter before adding it.`,
    `  ${NOTHING_WRITTEN}`,
  ].join("\n");
}

export function unresolvedImagesMessage(i: { keys: string[]; resolutionsPath: string }): string {
  return [
    `${i.keys.length} image(s) have no text alternative from the catalogue and no hand description:`,
    `  ${i.keys.join(", ")}`,
    `  Add one entry per image key to "imageDescriptions" in ${i.resolutionsPath}, with a German description, for example:`,
    `    { "image": "${i.keys[0] ?? "<image key>"}", "alt": "<German description>" }`,
    `  The key is the image file name without .png: <id> for a question image, <id>-<n> for option image n (1–4 = A–D).`,
    `  ${NOTHING_WRITTEN}`,
  ].join("\n");
}

export function resolutionErrorsMessage(i: { errors: string[]; resolutionsPath: string }): string {
  return [
    `${i.resolutionsPath} has ${i.errors.length} problem(s):`,
    ...i.errors.map((e) => `  - ${e}`),
    `  File format: ${RESOLUTION_FORMAT}`,
    `  ${NOTHING_WRITTEN}`,
  ].join("\n");
}

export function datasetInvalidMessage(i: { failures: { name: string; ids: string[] }[] }): string {
  return [
    `The assembled dataset fails ${i.failures.length} structural check(s):`,
    ...i.failures.map((f) => `  - ${f.name}: ${f.ids.slice(0, 20).join(", ")}${f.ids.length > 20 ? ` (+${f.ids.length - 20} more)` : ""}`),
    `  ${NOTHING_WRITTEN}`,
  ].join("\n");
}

export function writeFailedMessage(i: { target: string; cause: string }): string {
  return [`Could not write the dataset to ${i.target}: ${i.cause}`, `  The previous dataset, if any, was kept.`].join("\n");
}
