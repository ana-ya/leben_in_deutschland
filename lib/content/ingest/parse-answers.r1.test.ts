// Task 7.1 (review round 1) — answer parser: F4 answer-section integrity and F7 one font-name error
// per page (design D5 "Parser and matching rules (review round 1)"; spec content-ingestion "Answer
// section with a missing, duplicate or unknown entry stops the ingestion"). Synthetic text items only.
// F4: the parser must yield exactly 460 entries in the order of allQuestionIds, with 16 Land sections of 10.
//     Missing, duplicate and unknown IDs and a wrong section count are each reported by ID or count.
// F7: a page without resolvable font names produces ONE error for that page with the count of affected items.
import { describe, expect, it } from "vitest";
import { parseAnswers } from "./parse-answers.ts";
import { buildAnswerDoc, syntheticQuestions, type SynthQuestion } from "../../../tests/helpers/synthetic-pdf.ts";

const all = () => syntheticQuestions();
const errorsOf = (qs: SynthQuestion[]) => parseAnswers(buildAnswerDoc(qs)).errors as string[];

describe("F4: answer-section integrity", () => {
  it("control: the complete synthetic answer document parses without integrity errors", () => {
    expect(errorsOf(all())).toEqual([]);
  });

  it("459 entries (G-100 missing) → an integrity error naming G-100", () => {
    const errs = errorsOf(all().filter((q) => q.id !== "G-100"));
    expect(errs.length).toBeGreaterThan(0);
    expect(errs.some((e) => /\bG-100\b/.test(e) && /missing/i.test(e)), errs.join("\n")).toBe(true);
  });

  it("a missing Land entry (HE-05) → an integrity error naming HE-05", () => {
    const errs = errorsOf(all().filter((q) => q.id !== "HE-05"));
    expect(errs.some((e) => /\bHE-05\b/.test(e) && /missing/i.test(e)), errs.join("\n")).toBe(true);
  });

  it("a duplicate entry for G-100 → an integrity error naming G-100 as duplicate", () => {
    const qs = all();
    const i = qs.findIndex((q) => q.id === "G-100");
    qs.splice(i + 1, 0, { ...qs[i] });
    const errs = errorsOf(qs);
    expect(errs.some((e) => /\bG-100\b/.test(e) && /duplicate/i.test(e)), errs.join("\n")).toBe(true);
  });

  it("an entry for an ID not in the catalogue (an 11th Bayern question, BY-11) → an integrity error naming BY-11 as unknown", () => {
    const qs = all();
    const i = qs.findIndex((q) => q.id === "BY-10");
    qs.splice(i + 1, 0, { ...qs[i], id: "BY-11", number: 11 });
    const errs = errorsOf(qs);
    expect(errs.some((e) => /\bBY-11\b/.test(e) && /unknown/i.test(e)), errs.join("\n")).toBe(true);
  });

  it("15 instead of 16 Land sections (Thüringen absent) → an integrity error stating the section count 15 of 16", () => {
    const errs = errorsOf(all().filter((q) => q.landCode !== "TH"));
    expect(errs.some((e) => /section/i.test(e) && /\b15\b/.test(e) && /\b16\b/.test(e)), errs.join("\n")).toBe(true);
  });

  it("integrity errors carry IDs and counts only, never option text", () => {
    const errs = errorsOf(all().filter((q) => q.id !== "G-100"));
    expect(errs.join("\n")).not.toContain("Synthetische");
  });

  it("the entries follow allQuestionIds order (control on the complete document)", () => {
    const r = parseAnswers(buildAnswerDoc(all()));
    expect(r.entries).toHaveLength(460);
    expect(r.entries.map((e: { id: string }) => e.id)).toEqual(all().map((q) => q.id));
  });
});

describe("F7: one font-name error per page, with a count", () => {
  it("3 items on one page without a resolvable font name → exactly 1 error for that page, stating 3", () => {
    const doc = buildAnswerDoc(all());
    const page = doc.pages[1];
    const targets = page.items.filter((i) => i.str.trim() !== "").slice(0, 3);
    expect(targets, "test setup: 3 non-empty items on page 2").toHaveLength(3);
    for (const t of targets) t.bold = null;
    const errs = parseAnswers(doc).errors as string[];
    const forPage = errs.filter((e) => new RegExp(`page ${page.page}\\b`).test(e) && /font/i.test(e));
    expect(forPage, errs.join("\n")).toHaveLength(1);
    expect(forPage[0]).toMatch(/\b3\b/);
  });

  it("unresolved items on 2 pages → exactly 2 font-name errors, one per page", () => {
    const doc = buildAnswerDoc(all());
    for (const p of [doc.pages[1], doc.pages[2]]) for (const t of p.items.filter((i) => i.str.trim() !== "").slice(0, 2)) t.bold = null;
    const errs = (parseAnswers(doc).errors as string[]).filter((e) => /font/i.test(e));
    expect(errs, errs.join("\n")).toHaveLength(2);
  });
});

// @trace FR-83, FR-3
