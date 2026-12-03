// Task 2.9 — NFR-34 word-for-word comparator on synthetic catalogue text.
// Contract for lib/content/ingest/compare.ts:
//   compareWithCatalogue(
//     questions: { id: string; text: string; options: { text: string }[] }[],
//     catalogueText: string,     // the page text stream, independent of the parser's segmentation
//   ): { questionsCompared: number; optionsCompared: number;
//        mismatches: { id: string; position: "question" | "A" | "B" | "C" | "D" }[] }
//   formatComparison(result): string   // counts, IDs and positions only — never dataset or catalogue text
import { describe, expect, it } from "vitest";
import { compareWithCatalogue, formatComparison } from "./compare.ts";

const ids = ["G-001", "G-002", "BY-03"];
const dataset = () =>
  ids.map((id) => ({
    id,
    text: `Synthetische Frage ${id}`,
    options: ["A", "B", "C", "D"].map((l) => ({ text: `Synthetische Antwort ${id} ${l}` })),
  }));

// Page text stream: line breaks and NBSP differ from the dataset, segmentation is irrelevant.
const catalogueText = [
  "Synthetischer Katalog\nStand: 07.05.2025",
  ...ids.map(
    (id, i) =>
      `Aufgabe ${i + 1}\nSynthetische Frage ${id}\n` +
      ["A", "B", "C", "D"].map((l) => `☐ Synthetische Antwort\n${id} ${l}`).join("\n"),
  ),
].join("\n");

describe("compareWithCatalogue (NFR-34)", () => {
  it("a match reports the count of questions and options compared and 0 mismatches", () => {
    const r = compareWithCatalogue(dataset(), catalogueText);
    expect(r).toEqual({ questionsCompared: 3, optionsCompared: 12, mismatches: [] });
  });

  it("an altered option C reports only the ID and position 'C'", () => {
    const d = dataset();
    d[1].options[2].text = "Veränderte Antwort G-002 C";
    const r = compareWithCatalogue(d, catalogueText);
    expect(r.mismatches).toEqual([{ id: "G-002", position: "C" }]);
    expect(r.questionsCompared).toBe(3);
    expect(r.optionsCompared).toBe(12);
  });

  it("an altered question text reports the ID and position 'question'", () => {
    const d = dataset();
    d[2].text = "Veränderte Frage BY-03";
    expect(compareWithCatalogue(d, catalogueText).mismatches).toEqual([{ id: "BY-03", position: "question" }]);
  });

  it("the formatted output names the ID and 'C' and contains neither the dataset nor the catalogue string", () => {
    const d = dataset();
    d[1].options[2].text = "Veränderte Antwort G-002 C";
    const out = formatComparison(compareWithCatalogue(d, catalogueText));
    expect(out).toContain("G-002");
    expect(out).toMatch(/\bC\b/);
    expect(out).toMatch(/\b1\b/); // 1 mismatch
    expect(out).not.toContain("Veränderte Antwort G-002 C");
    expect(out).not.toContain("Synthetische Antwort G-002 C");
    expect(out).not.toContain("Synthetische");
  });

  it("an empty dataset is not a pass: 0 questions compared is reported as such", () => {
    const r = compareWithCatalogue([], catalogueText);
    expect(r.questionsCompared).toBe(0);
    expect(formatComparison(r)).not.toMatch(/\bpass\b/i);
  });
});

// @trace NFR-34
