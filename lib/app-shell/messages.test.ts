import { describe, expect, it } from "vitest";
import { LOCALES, getMessages } from "./messages.ts";

// @trace FR-14, NFR-22, NFR-28, NFR-29, NFR-30
describe("app-shell messages", () => {
  it("ships a complete UI catalogue for German, English and Russian", () => {
    expect(LOCALES).toEqual(["de", "en", "ru"]);
    const flatten = (value: unknown, prefix = ""): string[] => Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => child && typeof child === "object" ? flatten(child, `${prefix}${key}.`) : [`${prefix}${key}`]);
    const keys = flatten(getMessages("de")).sort();
    // Deliberate: the unused shell.language string was removed (PR #4 review of the NFR-26 work), leaving 20 keys.
    expect(keys.length).toBeGreaterThanOrEqual(20);
    for (const locale of LOCALES) {
      expect(flatten(getMessages(locale)).sort()).toEqual(keys);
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
