// Task 7.1 (review round 1) — NFR-34 comparator: F1 line-break hyphenation is optional on both sides,
// CF-09 options shorter than 3 characters match only as a whole token (design § Error handling
// "NFR-34 comparison (F1, CF-09)"; spec content-ingestion "Line-break hyphenation does not cause a
// mismatch" and "A short option matches only as a whole token"). Synthetic text only.
// The catalogue page text stream joins printed lines with "\n", as scripts/content/check.ts builds it.
import { describe, expect, it } from "vitest";
import { compareWithCatalogue } from "./compare.ts";

type Q = { id: string; text: string; options: { text: string }[] };
const q = (id: string, text: string, options: string[]): Q => ({ id, text, options: options.map((t) => ({ text: t })) });
const block = (n: number, text: string, options: string[]) => [`Aufgabe ${n}`, text, ...options.map((o) => `☐ ${o}`)].join("\n");
const head = "Synthetischer Katalog\nStand: 07.05.2025";

describe("F1: a line-end hyphen is optional on both sides", () => {
  it("catalogue breaks 'Ant-' / 'wort' across lines, dataset holds 'Antwort' → 0 mismatches", () => {
    const cat = [head, block(1, "Synthetische Frage G-001", ["Synthetische Ant-\nwort G-001 A", "Synthetische Antwort G-001 B", "Synthetische Antwort G-001 C", "Synthetische Antwort G-001 D"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-001", ["A", "B", "C", "D"].map((l) => `Synthetische Antwort G-001 ${l}`))];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([]);
  });

  it("catalogue breaks 'Ant-' / 'wort', dataset holds the line-end hyphen 'Ant-wort' → 0 mismatches", () => {
    const cat = [head, block(1, "Synthetische Frage G-001", ["Synthetische Ant-\nwort G-001 A", "b G-001", "c G-001", "d G-001"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-001", ["Synthetische Ant-wort G-001 A", "b G-001", "c G-001", "d G-001"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([]);
  });

  it("a real compound hyphen at a line end ('Baden-' / 'Württemberg') matches the dataset 'Baden-Württemberg' → 0 mismatches", () => {
    const cat = [head, block(1, "Synthetische Frage zu Baden-\nWürttemberg", ["a G-001", "b G-001", "c G-001", "d G-001"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage zu Baden-Württemberg", ["a G-001", "b G-001", "c G-001", "d G-001"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([]);
  });

  it("both pairs in one stream: 0 mismatches, counts still reported", () => {
    const cat = [
      head,
      block(1, "Synthetische Fra-\nge G-001", ["Synthetische Ant-\nwort G-001 A", "b G-001", "c G-001", "d G-001"]),
      block(2, "Synthetische Frage G-002", ["Synthetische Ant-\nwort G-002 A", "b G-002", "c G-002", "d G-002"]),
    ].join("\n");
    const ds = [
      q("G-001", "Synthetische Frage G-001", ["Synthetische Antwort G-001 A", "b G-001", "c G-001", "d G-001"]),
      q("G-002", "Synthetische Frage G-002", ["Synthetische Ant-wort G-002 A", "b G-002", "c G-002", "d G-002"]),
    ];
    expect(compareWithCatalogue(ds, cat)).toEqual({ questionsCompared: 2, optionsCompared: 8, mismatches: [] });
  });

  it("any other difference still mismatches, by ID and position (a dropped letter next to a line-end hyphen)", () => {
    const cat = [head, block(1, "Synthetische Frage G-001", ["a G-001", "b G-001", "Synthetische Ant-\nwort G-001 C", "d G-001"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-001", ["a G-001", "b G-001", "Synthetische Antwrt G-001 C", "d G-001"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([{ id: "G-001", position: "C" }]);
  });

  it("a hyphen that is NOT at a line end is not optional: catalogue 'Ant-wort' on one line vs dataset 'Antwort' → mismatch", () => {
    const cat = [head, block(1, "Synthetische Frage G-001", ["a G-001", "Synthetische Ant-wort G-001 B", "c G-001", "d G-001"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-001", ["a G-001", "Synthetische Antwort G-001 B", "c G-001", "d G-001"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([{ id: "G-001", position: "B" }]);
  });

  it("only the hyphen is optional, not the line break's letters: dataset 'Antwortt' still mismatches", () => {
    const cat = [head, block(1, "Synthetische Frage G-001", ["Synthetische Ant-\nwort G-001 A", "b G-001", "c G-001", "d G-001"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-001", ["Synthetische Antwortt G-001 A", "b G-001", "c G-001", "d G-001"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([{ id: "G-001", position: "A" }]);
  });

  it("a hyphenated question text that differs elsewhere reports position 'question'", () => {
    const cat = [head, block(1, "Synthetische Fra-\nge G-001", ["a G-001", "b G-001", "c G-001", "d G-001"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-009", ["a G-001", "b G-001", "c G-001", "d G-001"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toContainEqual({ id: "G-001", position: "question" });
  });
});

describe("CF-09: options shorter than 3 characters match only as a whole token", () => {
  it("dataset option C '7' while the window holds '17' and no standalone 7 → mismatch at C", () => {
    const cat = [head, block(1, "Synthetische Frage G-001", ["1", "5", "17", "9"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-001", ["1", "5", "7", "9"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([{ id: "G-001", position: "C" }]);
  });

  it("a 2-character option 'Ab' does not match inside 'Abend'", () => {
    const cat = [head, block(1, "Synthetische Frage G-001", ["Synthetischer Abend", "x1", "x2", "x3"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-001", ["Ab", "x1", "x2", "x3"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([{ id: "G-001", position: "A" }]);
  });

  it("control: a standalone '7' (bounded by spaces, line breaks or punctuation) matches", () => {
    const cat = [head, block(1, "Synthetische Frage G-001", ["1", "5", "7", "9"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-001", ["1", "5", "7", "9"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([]);
  });

  it("control: '7' followed by punctuation ('7.') is still a whole token", () => {
    const cat = [head, "Aufgabe 1\nSynthetische Frage G-001\n☐ 1.\n☐ 5.\n☐ 7.\n☐ 9."].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-001", ["1", "5", "7", "9"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([]);
  });

  it("the whole-token rule stays inside the question window: a standalone '7' in the NEXT question does not satisfy G-001", () => {
    const cat = [head, block(1, "Synthetische Frage G-001", ["1", "5", "17", "9"]), block(2, "Synthetische Frage G-002", ["7", "8", "x2", "x3"])].join("\n");
    const ds = [q("G-001", "Synthetische Frage G-001", ["1", "5", "7", "9"]), q("G-002", "Synthetische Frage G-002", ["7", "8", "x2", "x3"])];
    expect(compareWithCatalogue(ds, cat).mismatches).toEqual([{ id: "G-001", position: "C" }]);
  });
});

// @trace NFR-34
