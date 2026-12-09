import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, getDir, messageFor, readStoredLocale, supportedLocale } from "./locale.ts";

// @trace FR-14, FR-59, NFR-22
describe("app-shell locale state", () => {
  it("accepts only the three supported locales and stays left-to-right", () => {
    expect(DEFAULT_LOCALE).toBe("de");
    expect(supportedLocale("de")).toBe(true);
    expect(supportedLocale("fr")).toBe(false);
    expect(getDir("ru")).toBe("ltr");
  });

  it("fails safely to German for missing, corrupt or unavailable storage", () => {
    expect(readStoredLocale(null)).toBe("de");
    expect(readStoredLocale("fr")).toBe("de");
    expect(readStoredLocale("en")).toBe("en");
  });

  it("exposes the typed catalogue through the locale helper", () => {
    // Deliberate: a soft hyphen marks the Russian syllable break (Chromium has no Russian hyphenation dictionary).
    expect(messageFor("ru").navigation.settings).toBe("Настрой\u00ADки");
  });
});
