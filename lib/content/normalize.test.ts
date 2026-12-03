// Task 7.1 (review round 1) — text normalisation: F2 hyphen joining and the F8 matching key
// (design D1 normalize.ts; D5 "Parser and matching rules (review round 1)"). Synthetic strings only.
// Contract for lib/content/normalize.ts (round 1):
//   joinLines(lines: string[]): string         F2 rule (below)
//   matchingKey(s: string): string             NEW: normalizeText + NFC + typographic quotes and dashes
//                                              folded to ASCII. For matching / NFR-34 comparison only.
//   normalizeText(s: string): string           unchanged: stored text keeps its quotes and dashes.
// F2: a line ending in letter + "-" is joined to the next line:
//   - hyphen + space kept when the next line starts with "und", "oder", "bzw.", "sowie" (elliptical compound);
//   - hyphen kept without a space when the next line starts with an upper-case letter or a digit, or when the
//     text before the hyphen is an all-caps abbreviation or a digit (hyphenated compound);
//   - otherwise the hyphen is a line-break hyphen and is removed.
import { describe, expect, it } from "vitest";
import * as normalize from "./normalize.ts";
import { joinLines, normalizeText } from "./normalize.ts";

/** Round-1 export, accessed dynamically so tsc stays green before it exists; fails at runtime if missing. */
function matchingKey(s: string): string {
  const fn = (normalize as Record<string, unknown>).matchingKey;
  if (typeof fn !== "function") throw new Error("lib/content/normalize.ts does not export matchingKey (round 1, F8)");
  return (fn as (s: string) => string)(s);
}

describe("joinLines hyphen rule (F2)", () => {
  it.each([
    ["und", ["Synthetische Bundes-", "und Landesfrage"], "Synthetische Bundes- und Landesfrage"],
    ["oder", ["Synthetische Vor-", "oder Nachfrage"], "Synthetische Vor- oder Nachfrage"],
    ["bzw.", ["Synthetische Ein-", "bzw. Ausfrage"], "Synthetische Ein- bzw. Ausfrage"],
    ["sowie", ["Synthetische Haupt-", "sowie Nebenfrage"], "Synthetische Haupt- sowie Nebenfrage"],
  ])("keeps the hyphen and a space before the conjunction %j (elliptical compound)", (_c, lines, want) => {
    expect(joinLines(lines)).toBe(want);
  });

  it("keeps the hyphen without a space before an upper-case continuation", () => {
    expect(joinLines(["Synthetische Baden-", "Württemberg-Frage"])).toBe("Synthetische Baden-Württemberg-Frage");
  });

  it("keeps the hyphen without a space before a digit continuation", () => {
    expect(joinLines(["Synthetische Artikel-", "3-Frage"])).toBe("Synthetische Artikel-3-Frage");
  });

  it("keeps the hyphen after an all-caps abbreviation (EU-weit)", () => {
    expect(joinLines(["Synthetische EU-", "weite Frage"])).toBe("Synthetische EU-weite Frage");
  });

  it("keeps the hyphen after a digit (3-fach)", () => {
    expect(joinLines(["Synthetische 3-", "fache Frage"])).toBe("Synthetische 3-fache Frage");
  });

  it("removes a line-break hyphen before a lower-case continuation that is not a conjunction", () => {
    expect(joinLines(["Synthe-", "tische Frage"])).toBe("Synthetische Frage");
    expect(joinLines(["Synthetische Unter-", "frage"])).toBe("Synthetische Unterfrage");
  });

  it("a conjunction only counts as a whole word: 'undenkbar' is a line-break continuation", () => {
    expect(joinLines(["Synthetisch-", "undenkbare Frage"])).toBe("Synthetischundenkbare Frage");
  });

  it("a mixed-case word before the hyphen is not an abbreviation (Synthe- + tisch → joined)", () => {
    expect(joinLines(["Synthetische Fra-", "ge"])).toBe("Synthetische Frage");
  });
});

describe("matching key (F8): folds for matching only", () => {
  it("folds typographic double quotes „ “ ” to ASCII \"", () => {
    expect(matchingKey("Synthetische „Antwort“ und ”Frage”")).toBe('Synthetische "Antwort" und "Frage"');
  });

  it("folds typographic single quotes ‚ ‘ ’ to ASCII '", () => {
    expect(matchingKey("Synthetische ‚Antwort‘ und ’s")).toBe("Synthetische 'Antwort' und 's");
  });

  it("folds guillemets « » to ASCII (no guillemet survives)", () => {
    const k = matchingKey("Synthetische «Antwort»");
    expect(k).not.toMatch(/[«»]/);
    expect(k).toMatch(/^[\x20-\x7e]+$/);
  });

  it("folds the dashes – — ‑ to ASCII -", () => {
    expect(matchingKey("Synthetisch – Antwort — Frage ‑ Ende")).toBe("Synthetisch - Antwort - Frage - Ende");
  });

  it("applies Unicode NFC (A + combining diaeresis equals Ä)", () => {
    expect(matchingKey("Synthetische Änderung")).toBe("Synthetische Änderung");
    expect(matchingKey("Synthetische Änderung")).toBe(matchingKey("Synthetische Änderung"));
  });

  it("includes normalizeText: NBSP, soft hyphen, collapsed whitespace, trim", () => {
    expect(matchingKey("  Synthe­tische Frage \n\t G-001 ")).toBe("Synthetische Frage G-001");
  });

  it("is idempotent", () => {
    const s = "„Synthetische“ Änderung – ‚Frage‘ G-001";
    expect(matchingKey(matchingKey(s))).toBe(matchingKey(s));
  });
});

describe("stored text is never folded (F8)", () => {
  it("normalizeText keeps typographic quotes, dashes and the composition of the input", () => {
    expect(normalizeText("Synthetische „Antwort“ – ‚Frage‘")).toBe("Synthetische „Antwort“ – ‚Frage‘");
  });

  it("joinLines keeps typographic quotes and dashes", () => {
    expect(joinLines(["Synthetische „Antwort“ –", "‚Frage‘"])).toBe("Synthetische „Antwort“ – ‚Frage‘");
  });
});

// @trace FR-83, FR-3
