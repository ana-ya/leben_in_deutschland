// Task 7.1 (review round 1) — automatic answer matching: F8 matching normalisation and the
// numeric-answer rule (S1-14, CF-02; design D5 "Parser and matching rules (review round 1)";
// spec content-ingestion "Deterministic automatic answer matching"). Synthetic strings only.
// Contract: matchAnswers(questions, answers) as before (match.test.ts). Rules:
//   1. After matchingKey (NFC, typographic quotes/dashes folded, NBSP, whitespace) the marked text must equal
//      exactly 1 of the 4 options → that option. 2+ equal options → unmatched.
//   2. Only when NO option equals the marked text: the numeric-answer rule selects option k when
//      (a) each of the 4 options is exactly one character 0–9 after matching normalisation,
//      (b) the marked text, trailing whitespace removed, ends in a run of digits of length exactly 1,
//      (c) that digit equals exactly one option. Anything else stays unmatched. No tie-break, no guessing.
import { describe, expect, it } from "vitest";
import { matchAnswers } from "./match.ts";

const one = (options: string[], marked: string, id = "G-014") =>
  matchAnswers([{ id, options: options.map((text) => ({ text })) }], [{ id, marked: [marked] }]);

const DIGITS = ["1", "2", "3", "4"];

describe("matching normalisation (F8)", () => {
  it("option B equals the marked text up to quotes, a dash variant, a no-break space and NFC → B", () => {
    const options = [
      "Synthetische Antwort G-031 A",
      "Synthetische „Änderung“ – G-031 B", // typographic quotes, en dash, NBSP, decomposed Ä
      "Synthetische Antwort G-031 C",
      "Synthetische Antwort G-031 D",
    ];
    const r = one(options, 'Synthetische "Änderung" - G-031 B', "G-031");
    expect(r).toEqual({ matched: [{ id: "G-031", correct: 1 }], unmatched: [] });
  });

  it("options A and C both equal the marked text after normalisation → unmatched, listed for a hand resolution", () => {
    const options = ["Synthetische „Antwort“ G-032", "Synthetische Antwort G-032 B", 'Synthetische "Antwort" G-032', "Synthetische Antwort G-032 D"];
    const r = one(options, 'Synthetische "Antwort" G-032', "G-032");
    expect(r).toEqual({ matched: [], unmatched: ["G-032"] });
  });

  it("does not change the option texts it is given (matching only)", () => {
    const q = { id: "G-033", options: ["Synthetische „Antwort“ G-033", "b", "c", "d"].map((text) => ({ text })) };
    matchAnswers([q], [{ id: "G-033", marked: ['Synthetische "Antwort" G-033'] }]);
    expect(q.options[0].text).toBe("Synthetische „Antwort“ G-033");
  });
});

describe("numeric-answer rule (S1-14, CF-02): positive cases", () => {
  it('options "1"–"4" and a marked text that ends in the standalone digit "3" → C, counted as automatic', () => {
    const r = one(DIGITS, "Synthetische Antwort mit der Zahl 3");
    expect(r).toEqual({ matched: [{ id: "G-014", correct: 2 }], unmatched: [] });
  });

  it("trailing whitespace after the digit is removed first", () => {
    expect(one(DIGITS, "Synthetische Antwort mit der Zahl 4  ").matched).toEqual([{ id: "G-014", correct: 3 }]);
  });

  it('a digit "0" option is a single digit too (options "0"–"3", marked text ends in "0" → A)', () => {
    expect(one(["0", "1", "2", "3"], "Synthetische Antwort 0").matched).toEqual([{ id: "G-014", correct: 0 }]);
  });

  it("options are compared after matching normalisation (NBSP and surrounding spaces around a digit)", () => {
    expect(one([" 1", " 2 ", "3", "4"], "Synthetische Antwort 2").matched).toEqual([{ id: "G-014", correct: 1 }]);
  });

  it("a digit glued to the preceding word still ends the text in a 1-digit run (…Zahl3 → C)", () => {
    expect(one(DIGITS, "Synthetische Zahl3").matched).toEqual([{ id: "G-014", correct: 2 }]);
  });

  it("the order of the options decides the index, not the digit value (options 4,3,2,1; ends in 3 → B)", () => {
    expect(one(["4", "3", "2", "1"], "Synthetische Antwort 3").matched).toEqual([{ id: "G-014", correct: 1 }]);
  });
});

describe("numeric-answer rule: the 5 ambiguity cases of the spec stay unmatched", () => {
  it.each([
    ["(a) no option equals the final digit: options 1–4, ends in 7", DIGITS, "Synthetische Antwort 7"],
    ["(b) two options equal the final digit: options 2,2,3,4, ends in 2", ["2", "2", "3", "4"], "Synthetische Antwort 2"],
    ["(c) an option is not a single digit: options 1,2,3,10, ends in 3", ["1", "2", "3", "10"], "Synthetische Antwort 3"],
    ["(d) the digit is part of a longer number: options 1–4, ends in 12", DIGITS, "Synthetische Antwort 12"],
    ["(e) the digit is not at the end: options 1–4, contains 3, ends in a letter", DIGITS, "Synthetische 3 Antwort"],
  ])("%s → unmatched", (_label, options, marked) => {
    expect(one(options, marked)).toEqual({ matched: [], unmatched: ["G-014"] });
  });
});

describe("numeric-answer rule: further non-match cases (no guessing)", () => {
  it.each([
    ["trailing punctuation after the digit disqualifies (ends in '3.')", DIGITS, "Synthetische Antwort 3."],
    ["a closing parenthesis after the digit disqualifies", DIGITS, "Synthetische Antwort (3)"],
    ["a 2-digit final run whose last digit is an option ('Nr. 23') does not qualify", DIGITS, "Synthetische Antwort Nr. 23"],
    ["a decimal comma number '2,5' ends in the 1-digit run 5, which equals no option", DIGITS, "Synthetische Antwort 2,5"],
    ["an empty marked text", DIGITS, ""],
    ["a marked text of only whitespace", DIGITS, "   "],
    ["a non-ASCII digit (Arabic-Indic ٣) is not a digit 0–9", DIGITS, "Synthetische Antwort ٣"],
    ["a superscript digit (³) is not a digit 0–9", DIGITS, "Synthetische Antwort ³"],
    ["options with a letter digit-lookalike (1, 2, 3, 'l') are not all single digits", ["1", "2", "3", "l"], "Synthetische Antwort 3"],
    ["an empty option makes the options not all single digits", ["1", "2", "3", ""], "Synthetische Antwort 3"],
  ])("%s → unmatched", (_label, options, marked) => {
    expect(one(options, marked)).toEqual({ matched: [], unmatched: ["G-014"] });
  });

  it("picture options ('Bild 1'–'Bild 4') never use the rule: a marked text ending in 3 that equals no option stays unmatched", () => {
    const r = one(["Bild 1", "Bild 2", "Bild 3", "Bild 4"], "Synthetische Abbildung 3", "BY-01");
    expect(r).toEqual({ matched: [], unmatched: ["BY-01"] });
  });

  it("picture options still match their label exactly ('Bild 3' → C)", () => {
    expect(one(["Bild 1", "Bild 2", "Bild 3", "Bild 4"], "Bild 3", "BY-01").matched).toEqual([{ id: "BY-01", correct: 2 }]);
  });

  it("zero or two marked texts are never rescued by the rule", () => {
    const q = { id: "G-014", options: DIGITS.map((text) => ({ text })) };
    expect(matchAnswers([q], [{ id: "G-014", marked: [] }])).toEqual({ matched: [], unmatched: ["G-014"] });
    expect(matchAnswers([q], [{ id: "G-014", marked: ["Synthetische 3", "Synthetische 4"] }])).toEqual({ matched: [], unmatched: ["G-014"] });
  });
});

describe("exact matching takes precedence; the rule never overrides it", () => {
  it("one exact hit wins even when the options are not all digits (the rule is not consulted)", () => {
    expect(one(["1", "2", "3", "Synthetische Antwort 2"], "Synthetische Antwort 2").matched).toEqual([{ id: "G-014", correct: 3 }]);
  });

  it('a marked text equal to option "3" is an exact hit → C', () => {
    expect(one(DIGITS, "3").matched).toEqual([{ id: "G-014", correct: 2 }]);
  });

  it("an exact match on two options (options 2,2,3,4, marked '2') stays unmatched: the rule does not rescue an exact conflict", () => {
    expect(one(["2", "2", "3", "4"], "2")).toEqual({ matched: [], unmatched: ["G-014"] });
  });

  it("deterministic: the same input gives the same result across runs and option-object identities", () => {
    const a = one(DIGITS, "Synthetische Antwort 1");
    const b = one([...DIGITS], "Synthetische Antwort 1");
    expect(a).toEqual(b);
    expect(a.matched).toEqual([{ id: "G-014", correct: 0 }]);
  });

  it("several questions: rule hits, exact hits and ambiguous cases are reported independently, in question order", () => {
    const qs = [
      { id: "G-014", options: DIGITS.map((text) => ({ text })) },
      { id: "G-015", options: ["Synthetische Antwort G-015 A", "Synthetische Antwort G-015 B", "Synthetische Antwort G-015 C", "Synthetische Antwort G-015 D"].map((text) => ({ text })) },
      { id: "G-239", options: DIGITS.map((text) => ({ text })) },
    ];
    const r = matchAnswers(qs, [
      { id: "G-014", marked: ["Synthetische Antwort 4"] },
      { id: "G-015", marked: ["Synthetische Antwort G-015 B"] },
      { id: "G-239", marked: ["Synthetische Antwort 12"] },
    ]);
    expect(r).toEqual({ matched: [{ id: "G-014", correct: 3 }, { id: "G-015", correct: 1 }], unmatched: ["G-239"] });
  });
});

// @trace FR-3, FR-89, FR-83
