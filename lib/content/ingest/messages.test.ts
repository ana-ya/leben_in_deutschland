// Unit coverage of the content-CLI message formatters (lib/content/ingest/messages.ts;
// openspec/specs/content-ingestion/spec.md, design § Error handling). Each message names what is
// wrong, where to obtain the file and where to place it, using only file names, paths, hashes,
// counts and IDs. Per the content-text rule these tests assert those values and structural
// properties only, never prose wording; error clarity is graded by evals/cases/content.eval.ts.
import { describe, expect, it } from "vitest";
import {
  datasetInvalidMessage,
  EXPECTED_STAND,
  extractionFailedMessage,
  hashMismatchMessage,
  missingSourceMessage,
  parseErrorsMessage,
  RESOLUTIONS_PATH,
  resolutionErrorsMessage,
  SOURCES_README,
  sourcesReadmeMessage,
  standNotFoundMessage,
  unresolvedAnswersMessage,
  unresolvedImagesMessage,
  writeFailedMessage,
} from "./messages.ts";

const FILE = "catalogue.pdf";
const TARGET = "docs/input/sources/catalogue.pdf";
const FROM = "https://example.invalid/catalogue.pdf";
const SHA_A = "a".repeat(64);
const SHA_B = "b".repeat(64);
const ids = (n: number, prefix = "Q") => Array.from({ length: n }, (_, i) => `${prefix}${i + 1}`);
const lines = (s: string) => s.split("\n");
const lastLine = (s: string) => lines(s).at(-1)!;
/** No stack-trace frames or library internals leak into a message. */
function expectNoInternals(s: string) {
  expect(s).not.toMatch(/^\s+at\s+\S+\s+\(/m);
  expect(s).not.toMatch(/node_modules|Error:/);
}

// Every failure message that aborts generation ends with the same "nothing was written" line.
const aborting = () => [
  missingSourceMessage({ file: FILE, obtainFrom: FROM, targetPath: TARGET }),
  hashMismatchMessage({ file: FILE, expected: SHA_A, actual: SHA_B, obtainFrom: FROM, targetPath: TARGET }),
  standNotFoundMessage({ file: FILE }),
  sourcesReadmeMessage({ readmePath: SOURCES_README, reason: "ENOENT" }),
  extractionFailedMessage({ file: FILE, cause: "truncated" }),
  parseErrorsMessage({ file: FILE, errors: ["Q1: 3 options"] }),
  unresolvedAnswersMessage({ ids: ["Q1"], resolutionsPath: RESOLUTIONS_PATH }),
  unresolvedImagesMessage({ keys: ["Q1"], resolutionsPath: RESOLUTIONS_PATH }),
  resolutionErrorsMessage({ errors: ["x"], resolutionsPath: RESOLUTIONS_PATH }),
  datasetInvalidMessage({ failures: [{ name: "unique-ids", ids: ["Q1"] }] }),
];

// @trace FR-83, FR-84, FR-89
describe("content CLI messages: shared structure", () => {
  it("every aborting message ends with the same nothing-written line and is multi-line", () => {
    const all = aborting();
    const endings = new Set(all.map(lastLine));
    expect(endings.size).toBe(1);
    for (const m of all) {
      expect(lines(m).length).toBeGreaterThanOrEqual(3);
      expectNoInternals(m);
    }
  });

  it("the write failure is the only message that does not claim nothing was written (the previous dataset is kept)", () => {
    const m = writeFailedMessage({ target: "content/local/dataset.json", cause: "EACCES" });
    expect(lines(m)).toHaveLength(2);
    expect(lastLine(m)).not.toBe(lastLine(aborting()[0]));
    expect(lines(m)[0]).toContain("content/local/dataset.json");
    expect(lines(m)[0]).toContain("EACCES");
  });

  it("exports the documented paths and the expected version line", () => {
    expect(SOURCES_README).toBe("docs/input/sources/README.md");
    expect(RESOLUTIONS_PATH).toBe("content/local/answer-resolutions.json");
    expect(EXPECTED_STAND).toBe("Stand 07.05.2025");
  });
});

// @trace FR-84
describe("source verification messages (FR-84)", () => {
  it("missing source: names the file, the download location and the target path", () => {
    const m = missingSourceMessage({ file: FILE, obtainFrom: FROM, targetPath: TARGET });
    expect(lines(m)[0]).toContain(FILE);
    expect(m).toContain(FROM);
    expect(m).toContain(TARGET);
  });

  it("hash mismatch: names the file and both hashes on separate lines, the source and the README", () => {
    const m = hashMismatchMessage({ file: FILE, expected: SHA_A, actual: SHA_B, obtainFrom: FROM, targetPath: TARGET });
    expect(lines(m)[0]).toContain(FILE);
    const expectedLine = lines(m).findIndex((l) => l.includes(SHA_A));
    const actualLine = lines(m).findIndex((l) => l.includes(SHA_B));
    expect(expectedLine).toBeGreaterThan(0);
    expect(actualLine).toBe(expectedLine + 1);
    expect(m).toContain(FROM);
    expect(m).toContain(TARGET);
    expect(m).toContain(SOURCES_README);
  });

  it("version line not found: names the file and the expected Stand line", () => {
    const m = standNotFoundMessage({ file: FILE });
    expect(lines(m)[0]).toContain(FILE);
    expect(lines(m)[0]).toContain(EXPECTED_STAND);
  });

  it("unreadable sources README: names the path, the reason and the README to restore", () => {
    const m = sourcesReadmeMessage({ readmePath: "/abs/README.md", reason: "ENOENT" });
    expect(lines(m)[0]).toContain("/abs/README.md");
    expect(lines(m)[0]).toContain("ENOENT");
    expect(m).toContain(SOURCES_README);
  });

  it("extraction failed: names the file, the cause and the README", () => {
    const m = extractionFailedMessage({ file: FILE, cause: "bad xref" });
    expect(lines(m)[0]).toContain(FILE);
    expect(lines(m)[0]).toContain("bad xref");
    expect(m).toContain(SOURCES_README);
  });
});

// @trace FR-83
describe("parse and dataset messages (FR-83)", () => {
  it("parse errors: states the count and lists each error on its own line", () => {
    const errors = ["Q1: 3 options", "Q7: missing number", "p12: unexpected block"];
    const m = parseErrorsMessage({ file: FILE, errors });
    expect(lines(m)[0]).toContain(FILE);
    expect(lines(m)[0]).toContain("(3 ");
    errors.forEach((e, i) => expect(lines(m)[i + 1]).toContain(e));
    expect(lines(m)).toHaveLength(errors.length + 3);
  });

  it("parse errors: a single error is counted as 1", () => {
    const m = parseErrorsMessage({ file: FILE, errors: ["Q1"] });
    expect(lines(m)[0]).toContain("(1 ");
    expect(lines(m)).toHaveLength(4);
  });

  it("dataset invalid: counts the failed checks and lists each check with its IDs", () => {
    const m = datasetInvalidMessage({ failures: [{ name: "unique-ids", ids: ["Q1", "Q2"] }, { name: "four-options", ids: ["Q9"] }] });
    expect(lines(m)[0]).toMatch(/\b2\b/);
    expect(lines(m)[1]).toContain("unique-ids");
    expect(lines(m)[1]).toContain("Q1, Q2");
    expect(lines(m)[2]).toContain("four-options");
    expect(lines(m)[2]).toContain("Q9");
    expect(m).not.toContain("more");
  });

  it("dataset invalid: lists at most 20 IDs per check and counts the rest", () => {
    const m = datasetInvalidMessage({ failures: [{ name: "check", ids: ids(25) }] });
    const line = lines(m)[1];
    for (const id of ids(20)) expect(line).toMatch(new RegExp(`\\b${id}\\b`));
    for (const id of ["Q21", "Q22", "Q25"]) expect(line).not.toMatch(new RegExp(`\\b${id}\\b`));
    expect(line).toContain("+5");
  });

  it("dataset invalid: exactly 20 IDs are listed without an overflow count", () => {
    const line = lines(datasetInvalidMessage({ failures: [{ name: "check", ids: ids(20) }] }))[1];
    expect(line).toContain("Q20");
    expect(line).not.toContain("+");
  });
});

// @trace FR-89
describe("hand-resolution messages (FR-89)", () => {
  it("unresolved answers: counts and lists every ID, the resolutions path and an example for the first ID", () => {
    const list = ["Q12", "Berlin-3", "Q300"];
    const m = unresolvedAnswersMessage({ ids: list, resolutionsPath: RESOLUTIONS_PATH });
    expect(lines(m)[0].startsWith("3 ")).toBe(true);
    expect(lines(m)[1].trim()).toBe(list.join(", "));
    expect(m).toContain(RESOLUTIONS_PATH);
    expect(m).toContain(`"id": "Q12"`);
  });

  it("unresolved answers: the singular and plural headers differ beyond the count", () => {
    const one = lines(unresolvedAnswersMessage({ ids: ["Q1"], resolutionsPath: RESOLUTIONS_PATH }))[0];
    const two = lines(unresolvedAnswersMessage({ ids: ["Q1", "Q2"], resolutionsPath: RESOLUTIONS_PATH }))[0];
    expect(one.startsWith("1 ")).toBe(true);
    expect(two.startsWith("2 ")).toBe(true);
    expect(one.slice(2)).not.toBe(two.slice(2));
    // Every plural count above 1 uses the same wording.
    const five = lines(unresolvedAnswersMessage({ ids: ids(5), resolutionsPath: RESOLUTIONS_PATH }))[0];
    expect(five.slice(2)).toBe(two.slice(2));
  });

  it("unresolved answers with no IDs falls back to a placeholder example instead of 'undefined'", () => {
    const m = unresolvedAnswersMessage({ ids: [], resolutionsPath: RESOLUTIONS_PATH });
    expect(lines(m)[0].startsWith("0 ")).toBe(true);
    expect(m).not.toContain("undefined");
    expect(m).toContain(`"id": "<`);
  });

  it("unresolved images: counts and lists every key, the resolutions path and an example for the first key", () => {
    const keys = ["Q21", "Q55-3"];
    const m = unresolvedImagesMessage({ keys, resolutionsPath: "/abs/res.json" });
    expect(lines(m)[0].startsWith("2 ")).toBe(true);
    expect(lines(m)[1].trim()).toBe(keys.join(", "));
    expect(m).toContain("/abs/res.json");
    expect(m).toContain(`"image": "Q21"`);
  });

  it("unresolved images with no keys falls back to a placeholder example instead of 'undefined'", () => {
    const m = unresolvedImagesMessage({ keys: [], resolutionsPath: RESOLUTIONS_PATH });
    expect(m).not.toContain("undefined");
    expect(m).toContain(`"image": "<`);
  });

  it("resolution errors: names the file, counts and lists each problem, and shows the file format", () => {
    const errors = ["resolutions[0].correct: E", "duplicate id Q4"];
    const m = resolutionErrorsMessage({ errors, resolutionsPath: RESOLUTIONS_PATH });
    expect(lines(m)[0]).toContain(RESOLUTIONS_PATH);
    expect(lines(m)[0]).toMatch(/\b2\b/);
    errors.forEach((e, i) => expect(lines(m)[i + 1]).toContain(e));
    expect(m).toContain(`"schemaVersion": 1`);
  });
});
