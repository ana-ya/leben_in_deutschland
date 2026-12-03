// Task 2.7 (match part) — answer matching after normalisation (FR-83, FR-3, design D5 step 5).
// Contract for lib/content/ingest/match.ts:
//   matchAnswers(
//     questions: { id: string; options: { text: string }[] }[],
//     answers:   { id: string; marked: string[] }[],
//   ): { matched: { id: string; correct: 0 | 1 | 2 | 3 }[]; unmatched: string[] }
//   The marked text must equal exactly 1 of the 4 options after normalisation (lib/content/normalize.ts);
//   zero or several matches, or no answer entry, make the question unmatched.
// And lib/content/normalize.ts: normalizeText(s): NBSP → space, whitespace collapsed, trimmed.
import { describe, expect, it } from "vitest";
import { matchAnswers } from "./match.ts";
import { normalizeText } from "../normalize.ts";

const q = (id: string, opts?: string[]) => ({
  id,
  options: (opts ?? ["A", "B", "C", "D"].map((l) => `Synthetische Antwort ${id} ${l}`)).map((text) => ({ text })),
});

describe("matchAnswers", () => {
  it("a single bold option equal to one catalogue option gives its index", () => {
    const r = matchAnswers([q("G-001"), q("G-002")], [
      { id: "G-001", marked: ["Synthetische Antwort G-001 C"] },
      { id: "G-002", marked: ["Synthetische Antwort G-002 A"] },
    ]);
    expect(r.matched).toEqual([{ id: "G-001", correct: 2 }, { id: "G-002", correct: 0 }]);
    expect(r.unmatched).toEqual([]);
  });

  it("NBSP and whitespace differences are normalised before comparing", () => {
    const r = matchAnswers([q("G-003")], [{ id: "G-003", marked: ["Synthetische Antwort  G-003 D "] }]);
    expect(r.matched).toEqual([{ id: "G-003", correct: 3 }]);
  });

  it("picture options match on their 'Bild n' label", () => {
    const r = matchAnswers([q("BY-01", ["Bild 1", "Bild 2", "Bild 3", "Bild 4"])], [{ id: "BY-01", marked: ["Bild 3"] }]);
    expect(r.matched).toEqual([{ id: "BY-01", correct: 2 }]);
  });

  it("zero bold options gives unmatched", () => {
    const r = matchAnswers([q("G-004")], [{ id: "G-004", marked: [] }]);
    expect(r).toEqual({ matched: [], unmatched: ["G-004"] });
  });

  it("two bold options gives unmatched", () => {
    const r = matchAnswers([q("G-005")], [{ id: "G-005", marked: ["Synthetische Antwort G-005 A", "Synthetische Antwort G-005 B"] }]);
    expect(r).toEqual({ matched: [], unmatched: ["G-005"] });
  });

  it("a marked text that equals no option gives unmatched (wording differs)", () => {
    const r = matchAnswers([q("G-006")], [{ id: "G-006", marked: ["Synthetische Antwort G-006 X"] }]);
    expect(r).toEqual({ matched: [], unmatched: ["G-006"] });
  });

  it("a marked text equal to two identical options gives unmatched", () => {
    const r = matchAnswers([q("G-007", ["Synthetische Antwort G-007 A", "Synthetische Antwort G-007 A", "x", "y"])], [{ id: "G-007", marked: ["Synthetische Antwort G-007 A"] }]);
    expect(r.unmatched).toEqual(["G-007"]);
  });

  it("a question without an answer entry gives unmatched", () => {
    const r = matchAnswers([q("G-008")], []);
    expect(r.unmatched).toEqual(["G-008"]);
  });
});

describe("normalizeText", () => {
  it("turns NBSP into a space, collapses whitespace and trims", () => {
    expect(normalizeText(" Synthetische Frage \n\t G-001  ")).toBe("Synthetische Frage G-001");
  });

  it("removes soft hyphens", () => {
    expect(normalizeText("Synthe­tische Frage")).toBe("Synthetische Frage");
  });
});

// @trace FR-83, FR-3
