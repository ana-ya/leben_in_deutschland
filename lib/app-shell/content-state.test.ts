import { describe, expect, it } from "vitest";
// @ts-expect-error RED evidence: the slice implementation is intentionally absent.
import { screenForContent } from "./content-state.ts";

// @trace FR-86, FR-85
describe("content state boundary", () => {
  it("shows setup for missing and incomplete datasets", () => {
    expect(screenForContent({ status: "missing", dir: "content/generated" }).kind).toBe("setup");
    expect(screenForContent({ status: "incomplete", dir: "content/generated", failures: [] }).kind).toBe("setup");
  });

  it("opens the shell only for valid content", () => {
    expect(screenForContent({ status: "ok", dir: "content/fixture", dataset: {} as never }).kind).toBe("shell");
  });
});
