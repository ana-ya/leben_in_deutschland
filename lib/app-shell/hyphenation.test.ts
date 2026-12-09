import { describe, expect, it } from "vitest";
import { LOCALES, getMessages } from "./messages.ts";
import { navLabelWithBreaks } from "./hyphenation.ts";

// @trace NFR-20, NFR-30
// CI run 48276570234 (Linux): with no hyphenation dictionary, TabBar labels fell back to
// anywhere-breaks ("Einstellunge / n", "Настро / й"). Labels carry explicit syllable
// break hints (soft hyphens) so wrapping never depends on the OS dictionary.

const SHY = "­";
const KEYS = ["start", "topics", "progress", "settings"] as const;

describe("TabBar label break hints", () => {
  for (const locale of LOCALES) {
    for (const key of KEYS) {
      const label = getMessages(locale).navigation[key];
      it(`${locale} ${key}: "${label}" keeps its text and breaks only at syllables`, () => {
        expect(label).not.toContain(SHY);
        const hinted = navLabelWithBreaks(locale, label);
        expect(hinted.replaceAll(SHY, "")).toBe(label);
        for (const word of label.split(/\s+/)) {
          if (Array.from(word).length > 5) expect(hinted, `${word} needs a break hint`).toMatch(new RegExp(`${SHY}`));
        }
        for (const fragment of hinted.split(/[\s­]+/)) expect(Array.from(fragment).length).toBeGreaterThanOrEqual(2);
      });
    }
  }

  it("leaves unknown text unchanged", () => {
    expect(navLabelWithBreaks("de", "Unbekannt")).toBe("Unbekannt");
  });
});
