import { describe, expect, it } from "vitest";
// @ts-expect-error RED evidence: the slice implementation is intentionally absent.
import { LOCALES, getMessages } from "./messages.ts";

// @trace FR-14, NFR-22, NFR-28, NFR-29, NFR-30
describe("app-shell messages", () => {
  it("ships a complete UI catalogue for German, English and Russian", () => {
    expect(LOCALES).toEqual(["de", "en", "ru"]);
    const keys = Object.keys(getMessages("de")).sort();
    expect(keys.length).toBeGreaterThan(20);
    for (const locale of LOCALES) {
      expect(Object.keys(getMessages(locale)).sort()).toEqual(keys);
      expect(getMessages(locale).navigation).toEqual(
        expect.objectContaining({ start: expect.any(String), topics: expect.any(String), progress: expect.any(String), settings: expect.any(String) }),
      );
    }
  });

  it("keeps official names and German content language labels", () => {
    expect(getMessages("en").productName).toBe("Leben in Deutschland");
    expect(getMessages("ru").contentLanguage).toMatch(/Deutsch|немец/);
  });
});
