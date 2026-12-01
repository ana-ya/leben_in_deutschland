// Task 2.7 (answer part) — bold detection in the two-column answer PDF (FR-83, FR-3;
// ADR-0004 amendment item 1). Synthetic text items only.
// Contract for lib/content/ingest/parse-answers.ts:
//   parseAnswers(doc: PdfDoc): { entries: { id: string; marked: string[] }[]; errors: string[] }
//     marked = the texts of the bold options of that question (normally exactly 1).
//     TextItem.bold === null everywhere (font names unresolvable) is an ERROR that says to open the
//     document with `fontExtraProperties: true` — never "0 bold".
import { describe, expect, it } from "vitest";
import { parseAnswers } from "./parse-answers.ts";
import { buildAnswerDoc, syntheticQuestions } from "../../../tests/helpers/synthetic-pdf.ts";

const all = syntheticQuestions();

describe("parseAnswers", () => {
  it("segments all 460 questions across both columns and every page, with IDs in catalogue order", () => {
    const r = parseAnswers(buildAnswerDoc(all));
    expect(r.errors).toEqual([]);
    expect(r.entries.map((e: { id: string }) => e.id)).toEqual(all.map((q) => q.id));
  });

  it("the bold option is the marked option", () => {
    const r = parseAnswers(buildAnswerDoc(all));
    for (const q of all) {
      const e = r.entries.find((x: { id: string }) => x.id === q.id)!;
      expect(e.marked, q.id).toEqual([q.options[q.correct].join(" ")]);
    }
  });

  it("a picture-option question marks its 'Bild n' label", () => {
    const r = parseAnswers(buildAnswerDoc(all, { marked: { "BY-01": [2] } }));
    expect(r.entries.find((x: { id: string }) => x.id === "BY-01")!.marked).toEqual(["Bild 3"]);
  });

  it("zero bold options gives an entry with no marked text; two bold options gives two", () => {
    const r = parseAnswers(buildAnswerDoc(all, { marked: { "G-010": [], "HE-05": [0, 3] } }));
    expect(r.entries.find((x: { id: string }) => x.id === "G-010")!.marked).toEqual([]);
    expect(r.entries.find((x: { id: string }) => x.id === "HE-05")!.marked).toHaveLength(2);
  });

  it("a document with no resolvable font names is an error naming fontExtraProperties: true, not '0 bold'", () => {
    const r = parseAnswers(buildAnswerDoc(all, { fontsResolved: false }));
    expect(r.errors.join("\n")).toContain("fontExtraProperties: true");
    expect(r.entries).toEqual([]);
  });
});

// @trace FR-83, FR-3
