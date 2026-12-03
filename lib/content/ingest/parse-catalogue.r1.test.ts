// Task 7.1 (review round 1) — catalogue parser: F2 hyphen joining in context, F3 continuation lines,
// F8 stored text unchanged (design D5 "Parser and matching rules (review round 1)"; spec
// content-ingestion "A stray catalogue line stops the ingestion instead of being merged").
// Synthetic text items only (tests/helpers/synthetic-pdf.ts); the real PDFs are never read.
// F3 rule: a line continues the current option or question text only if its vertical gap to the previous line
// is within the line-gap tolerance AND it starts in that text's column (x within tolerance). Any other line
// between a heading and the next heading is a parse error naming the question ID, never merged.
import { describe, expect, it } from "vitest";
import { parseCatalogue } from "./parse-catalogue.ts";
import type { PdfDoc } from "./pdf-types.ts";
import { CATALOGUE_LAYOUT, buildCatalogueDoc, syntheticQuestions, type SynthQuestion } from "../../../tests/helpers/synthetic-pdf.ts";

interface PQ { id: string; text: string; options: { text: string }[] }
const STRAY = "Synthetische Streuzeile";

function general(first: number, last: number, edit?: (q: SynthQuestion) => void): SynthQuestion[] {
  return syntheticQuestions()
    .filter((q) => q.part === "general" && q.number >= first && q.number <= last)
    .map((q) => {
      edit?.(q);
      return q;
    });
}
const run = (doc: PdfDoc) => {
  const r = parseCatalogue(doc);
  return { errors: r.errors as string[], questions: r.questions as unknown as PQ[] };
};
const byId = (qs: PQ[], id: string) => {
  const q = qs.find((x) => x.id === id);
  if (!q) throw new Error(`${id} not parsed`);
  return q;
};
const allTexts = (qs: PQ[]) => qs.flatMap((q) => [q.text, ...q.options.map((o) => o.text)]);

/** Page and option-B item of G-010 in a G-009..G-011 document. */
function g010Doc() {
  const doc = buildCatalogueDoc(general(9, 11));
  const page = doc.pages.find((p) => p.items.some((i) => i.str === "Synthetische Antwort G-010 B"))!;
  const optB = page.items.find((i) => i.str === "Synthetische Antwort G-010 B")!;
  return { doc, page, optB };
}

/** Opens a vertical gap of `dy` below option B of G-010 by moving every later item and image down. */
function openGapBelowB(dy: number) {
  const env = g010Doc();
  for (const it of env.page.items) if (it.y < env.optB.y - 1) it.y -= dy;
  for (const im of env.page.images) if (im.y + im.height < env.optB.y - 1) im.y -= dy;
  return env;
}

describe("F3: a stray line is a parse error naming the question ID, never merged", () => {
  it("spec scenario: below option B of G-010, a line outside the option column AND outside the line gap → error naming G-010, not appended", () => {
    const { doc, page, optB } = openGapBelowB(60);
    page.items.push({ str: STRAY, x: 300, y: optB.y - 30, bold: false });
    const r = run(doc);
    expect(r.errors.some((e) => e.includes("G-010")), r.errors.join("\n")).toBe(true);
    expect(allTexts(r.questions).some((t) => t.includes("Streuzeile"))).toBe(false);
    expect(r.errors.join("\n"), "errors carry IDs, never catalogue text").not.toContain("Synthetische");
  });

  it("a line in the option column but beyond the line-gap tolerance is not a continuation → error naming G-010", () => {
    const { doc, page, optB } = openGapBelowB(60);
    page.items.push({ str: STRAY, x: CATALOGUE_LAYOUT.optionX, y: optB.y - 40, bold: false });
    const r = run(doc);
    expect(r.errors.some((e) => e.includes("G-010")), r.errors.join("\n")).toBe(true);
    expect(byId(r.questions, "G-010").options[1].text).toBe("Synthetische Antwort G-010 B");
  });

  it("a line within the line gap but outside the option column (far right) is not a continuation → error naming G-010", () => {
    const { doc, page, optB } = openGapBelowB(14);
    page.items.push({ str: STRAY, x: 400, y: optB.y - CATALOGUE_LAYOUT.line, bold: false });
    const r = run(doc);
    expect(r.errors.some((e) => e.includes("G-010")), r.errors.join("\n")).toBe(true);
    expect(allTexts(r.questions).some((t) => t.includes("Streuzeile"))).toBe(false);
  });

  it("a stray line between the question text and the first option (question column violated) → error naming G-010", () => {
    const doc = buildCatalogueDoc(general(9, 11));
    const page = doc.pages.find((p) => p.items.some((i) => i.str === "Synthetische Frage G-010"))!;
    const qLine = page.items.find((i) => i.str === "Synthetische Frage G-010")!;
    for (const it of page.items) if (it.y < qLine.y - 1) it.y -= 60;
    for (const im of page.images) if (im.y + im.height < qLine.y - 1) im.y -= 60;
    page.items.push({ str: STRAY, x: 350, y: qLine.y - 30, bold: false });
    const r = run(doc);
    expect(r.errors.some((e) => e.includes("G-010")), r.errors.join("\n")).toBe(true);
    expect(byId(r.questions, "G-010").text).toBe("Synthetische Frage G-010");
  });

  it("legitimate continuation lines (same column, normal line gap) are still joined without error", () => {
    const r = run(
      buildCatalogueDoc(
        general(9, 11, (q) => {
          if (q.id === "G-010") {
            q.lines = ["Synthetische Frage G-010", "mit zweiter Zeile"];
            q.options[1] = ["Synthetische Antwort G-010 B", "mit zweiter Zeile"];
          }
        }),
      ),
    );
    expect(r.errors).toEqual([]);
    expect(byId(r.questions, "G-010").text).toBe("Synthetische Frage G-010 mit zweiter Zeile");
    expect(byId(r.questions, "G-010").options[1].text).toBe("Synthetische Antwort G-010 B mit zweiter Zeile");
  });
});

describe("F2 in the parser: hyphen joining keeps conjunction and compound hyphens", () => {
  it("'Bundes-' + 'und …' keeps '- und' in question text; 'EU-' + 'weite' keeps the hyphen in an option", () => {
    const r = run(
      buildCatalogueDoc(
        general(1, 3, (q) => {
          if (q.id === "G-002") {
            q.lines = ["Synthetische Bundes-", "und Landesfrage G-002"];
            q.options[2] = ["Synthetische EU-", "weite Antwort G-002 C"];
          }
        }),
      ),
    );
    expect(r.errors).toEqual([]);
    expect(byId(r.questions, "G-002").text).toBe("Synthetische Bundes- und Landesfrage G-002");
    expect(byId(r.questions, "G-002").options[2].text).toBe("Synthetische EU-weite Antwort G-002 C");
  });
});

describe("F8: stored text is not folded", () => {
  it("typographic quotes and dashes in question and option text are kept as printed", () => {
    const r = run(
      buildCatalogueDoc(
        general(1, 3, (q) => {
          if (q.id === "G-003") {
            q.lines = ["Synthetische „Frage“ – G-003"];
            q.options[0] = ["Synthetische ‚Antwort‘ — G-003 A"];
          }
        }),
      ),
    );
    expect(r.errors).toEqual([]);
    expect(byId(r.questions, "G-003").text).toBe("Synthetische „Frage“ – G-003");
    expect(byId(r.questions, "G-003").options[0].text).toBe("Synthetische ‚Antwort‘ — G-003 A");
  });
});

// @trace FR-83, FR-3
