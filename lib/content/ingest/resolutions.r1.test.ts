// Task 7.1 (review round 1) — CF-06: a hand description for an image that already has a catalogue
// description is an error naming the image key (design D5 step 6, consistent with OD-5: the hand file
// never silently overrides the catalogue; spec content-ingestion "Hand description for an image the
// catalogue already describes is an error"). Synthetic strings only.
import { describe, expect, it } from "vitest";
import { applyResolutions } from "./resolutions.ts";

const CATALOGUE_ALT = "Synthetische Bildbeschreibung G-070 aus dem Katalog";
const HAND_ALT = "Synthetische Bildbeschreibung G-070 von Hand";

const input = () => ({
  automatic: [{ id: "G-001", correct: 0 }],
  unmatched: [] as string[],
  images: [
    { key: "G-070", alt: CATALOGUE_ALT as string | undefined },
    { key: "G-055", alt: undefined as string | undefined },
  ],
});
const file = (imageDescriptions: { image: string; alt: string }[]) => ({ schemaVersion: 1, resolutions: [], imageDescriptions });

describe("hand description versus catalogue description (CF-06)", () => {
  it("a hand description for G-070, which the catalogue already describes, is an error naming G-070", () => {
    const r = applyResolutions(input(), file([{ image: "G-055", alt: "Synthetische Bildbeschreibung G-055" }, { image: "G-070", alt: HAND_ALT }]));
    expect(r.errors.some((e) => e.includes("G-070")), JSON.stringify(r.errors)).toBe(true);
  });

  it("the error contains neither description", () => {
    const r = applyResolutions(input(), file([{ image: "G-055", alt: "Synthetische Bildbeschreibung G-055" }, { image: "G-070", alt: HAND_ALT }]));
    expect(r.errors.length, "non-vacuous: there is an error to inspect").toBeGreaterThan(0);
    const text = JSON.stringify({ e: r.errors, n: r.notices });
    expect(text).not.toContain(CATALOGUE_ALT);
    expect(text).not.toContain(HAND_ALT);
    expect(text).not.toContain("Synthetische");
  });

  it("it is not downgraded to a notice and the hand text never replaces the catalogue text", () => {
    const r = applyResolutions(input(), file([{ image: "G-055", alt: "Synthetische Bildbeschreibung G-055" }, { image: "G-070", alt: HAND_ALT }]));
    expect(r.notices.some((n) => n.includes("G-070"))).toBe(false);
    expect(r.images.find((i) => i.key === "G-070")?.alt).not.toBe(HAND_ALT);
  });

  it("control: a hand description for an image WITHOUT a catalogue description (G-055) is accepted, no error", () => {
    const r = applyResolutions(input(), file([{ image: "G-055", alt: "Synthetische Bildbeschreibung G-055" }]));
    expect(r.errors).toEqual([]);
    expect(r.images.find((i) => i.key === "G-055")?.alt).toBe("Synthetische Bildbeschreibung G-055");
    expect(r.images.find((i) => i.key === "G-070")?.alt).toBe(CATALOGUE_ALT);
  });

  it("a catalogue description of only whitespace counts as no description: a hand description fills it without error", () => {
    const inp = input();
    inp.images[0].alt = "   ";
    const r = applyResolutions(inp, file([{ image: "G-055", alt: "Synthetische Bildbeschreibung G-055" }, { image: "G-070", alt: HAND_ALT }]));
    expect(r.errors).toEqual([]);
    expect(r.images.find((i) => i.key === "G-070")?.alt).toBe(HAND_ALT);
  });
});

// @trace FR-89, FR-4
