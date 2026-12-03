// Task 7.2a — review finding F9 (observed 2026-12-01): a word split across two text items on one printed
// line. In the real catalogue exactly one same-line item pair is split inside a word (x-gap 0.02 pt between
// the end of the first item and the start of the second; measured, counts only). Joining every same-line
// item pair with a space breaks that word, so the option does not equal its answer-PDF text (G-014).
// Rule under test (F9 recommendation, approved): a text item carries its width (and font size) from pdf.js;
// two items on the same line are joined with a space only when the x-gap between the end of the previous
// item (x + width) and the start of the next exceeds a fraction of the font size. A normal word gap
// (>= ~0.25 x font size) keeps the space. Items without a width (synthetic input) keep today's space join.
// Synthetic text items only (tests/helpers/synthetic-pdf.ts); the real PDFs are never read.
//
// Contract assumed (lib/content/ingest/pdf-types.ts TextItem may not have it yet, hence the cast):
//   TextItem.width?: number    advance width of the item in PDF user-space points (pdf.js item.width)
//   TextItem.fontSize?: number font size in points (from the pdf.js transform)
import { describe, expect, it } from "vitest";
import { parseCatalogue } from "./parse-catalogue.ts";
import { parseAnswers } from "./parse-answers.ts";
import { matchAnswers } from "./match.ts";
import type { TextItem } from "./pdf-types.ts";
import { buildAnswerDoc, buildCatalogueDoc, syntheticQuestions, type SynthQuestion } from "../../../tests/helpers/synthetic-pdf.ts";

const FONT = 10;
const LETTERS = ["A", "B", "C", "D"] as const;

/** A text item with the pdf.js width/fontSize fields, cast so it compiles before TextItem declares them. */
const item = (str: string, x: number, y: number, width?: number, fontSize: number = FONT): TextItem =>
  ({ str, x, y, bold: false, ...(width === undefined ? {} : { width, fontSize }) }) as unknown as TextItem;

function general(first: number, last: number): SynthQuestion[] {
  return syntheticQuestions().filter((q) => q.part === "general" && q.number >= first && q.number <= last);
}

/**
 * A G-009..G-011 catalogue whose G-010 option `letter` is printed as two items: `head` and `tail`, separated
 * by an x-gap of `gap` points after the end of `head` (or without widths when `gap` is undefined).
 */
function splitOption(letter: (typeof LETTERS)[number], head: string, tail: string, gap: number | undefined) {
  const qs = general(9, 11);
  const doc = buildCatalogueDoc(qs);
  const full = `Synthetische Antwort G-010 ${letter}`;
  const page = doc.pages.find((p) => p.items.some((i) => i.str === full))!;
  const idx = page.items.findIndex((i) => i.str === full);
  const orig = page.items[idx];
  const headWidth = head.length * 5;
  const parts =
    gap === undefined
      ? [item(head, orig.x, orig.y), item(tail, orig.x + headWidth, orig.y)]
      : [item(head, orig.x, orig.y, headWidth), item(tail, orig.x + headWidth + gap, orig.y, tail.length * 5)];
  page.items.splice(idx, 1, ...parts);
  return { qs, doc };
}

const optionText = (doc: ReturnType<typeof buildCatalogueDoc>, letter: (typeof LETTERS)[number]) => {
  const r = parseCatalogue(doc);
  const q = r.questions.find((x) => x.id === "G-010");
  if (!q) throw new Error(`G-010 not parsed; errors: ${r.errors.join(" | ")}`);
  return { text: q.options[LETTERS.indexOf(letter)]?.text, errors: r.errors };
};

describe("F9: same-line items split inside a word are joined without a space", () => {
  it("two items with width and an x-gap of 0.02 pt join without a space ('Synthe' + 'tische …' → 'Synthetische …')", () => {
    const { doc } = splitOption("B", "Synthe", "tische Antwort G-010 B", 0.02);
    const r = optionText(doc, "B");
    expect(r.errors).toEqual([]);
    expect(r.text).toBe("Synthetische Antwort G-010 B");
  });

  it("an x-gap of 0 pt (items touch) joins without a space", () => {
    const { doc } = splitOption("B", "Synthe", "tische Antwort G-010 B", 0);
    expect(optionText(doc, "B").text).toBe("Synthetische Antwort G-010 B");
  });

  it("a slight overlap (negative x-gap from kerning) joins without a space", () => {
    const { doc } = splitOption("B", "Synthe", "tische Antwort G-010 B", -0.05);
    expect(optionText(doc, "B").text).toBe("Synthetische Antwort G-010 B");
  });

  it("the split-word rule also applies to the question text line", () => {
    const qs = general(9, 11);
    const doc = buildCatalogueDoc(qs);
    const full = "Synthetische Frage G-010";
    const page = doc.pages.find((p) => p.items.some((i) => i.str === full))!;
    const idx = page.items.findIndex((i) => i.str === full);
    const orig = page.items[idx];
    page.items.splice(idx, 1, item("Synthetis", orig.x, orig.y, 45), item("che Frage G-010", orig.x + 45.02, orig.y, 75));
    const r = parseCatalogue(doc);
    expect(r.questions.find((q) => q.id === "G-010")?.text).toBe("Synthetische Frage G-010");
  });
});

describe("F9: a normal word gap keeps the space", () => {
  it("a measured normal word gap of 0.227 × font size keeps the space", () => {
    const { doc } = splitOption("B", "Synthetische", "Antwort G-010 B", 0.227 * FONT);
    expect(optionText(doc, "B").text).toBe("Synthetische Antwort G-010 B");
  });

  it("a gap of exactly 0.1 × font size keeps the space", () => {
    const { doc } = splitOption("B", "Synthetische", "Antwort G-010 B", 0.1 * FONT);
    expect(optionText(doc, "B").text).toBe("Synthetische Antwort G-010 B");
  });

  it("an x-gap of 0.3 × font size (3 pt at 10 pt) joins with exactly one space", () => {
    const { doc } = splitOption("B", "Synthetische", "Antwort G-010 B", 0.3 * FONT);
    const r = optionText(doc, "B");
    expect(r.errors).toEqual([]);
    expect(r.text).toBe("Synthetische Antwort G-010 B");
  });

  it("a wide x-gap (2 × font size) still joins with exactly one space (whitespace collapsed)", () => {
    const { doc } = splitOption("B", "Synthetische", "Antwort G-010 B", 2 * FONT);
    expect(optionText(doc, "B").text).toBe("Synthetische Antwort G-010 B");
  });
});

describe("F9: items without width keep today's space join", () => {
  it("adjacent items without width join with a space, even when they touch ('Synthe tische …')", () => {
    const { doc } = splitOption("B", "Synthe", "tische Antwort G-010 B", undefined);
    const r = optionText(doc, "B");
    expect(r.errors).toEqual([]);
    expect(r.text).toBe("Synthe tische Antwort G-010 B");
  });
});

describe("F9: a split option line matches its answer-PDF text", () => {
  it("the correct option of G-010, printed as 'Synthe' + 'tische …' with a 0.02 pt gap, matches the answer PDF", () => {
    const g010 = general(10, 10)[0];
    const letter = LETTERS[g010.correct];
    const { qs, doc } = splitOption(letter, "Synthe", `tische Antwort G-010 ${letter}`, 0.02);
    const cat = parseCatalogue(doc);
    expect(cat.errors).toEqual([]);
    // A 3-question answer document: completeness errors for the other IDs are expected and irrelevant here;
    // the G-010 entry itself must be parsed with the unsplit option text.
    const ans = parseAnswers(buildAnswerDoc(qs));
    expect(ans.entries.find((e) => e.id === "G-010")).toEqual({ id: "G-010", marked: [`Synthetische Antwort G-010 ${letter}`] });
    const m = matchAnswers(cat.questions, ans.entries);
    expect(m.unmatched).not.toContain("G-010");
    expect(m.matched.find((x) => x.id === "G-010")).toEqual({ id: "G-010", correct: g010.correct });
  });
});

// @trace FR-3, NFR-34
