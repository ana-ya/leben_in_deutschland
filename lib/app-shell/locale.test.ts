import { describe, expect, it } from "vitest";
// @ts-expect-error RED evidence: the slice implementation is intentionally absent.
import { DEFAULT_LOCALE, getDir, readStoredLocale, supportedLocale } from "./locale.ts";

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
});
