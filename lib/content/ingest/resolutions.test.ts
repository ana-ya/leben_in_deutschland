// Task 2.8 — hand resolutions: answer letters (OD-5) and image descriptions (FR-89, S1-5).
// Contract for lib/content/ingest/resolutions.ts:
//   applyResolutions(
//     input: {
//       automatic: { id: string; correct: number }[];   // automatically matched entries
//       unmatched: string[];                              // question IDs that did not match
//       images: { key: string; alt?: string }[];          // every image, alt as extracted (if any)
//     },
//     file: unknown | null,   // parsed content/local/answer-resolutions.json, or null when the file is missing
//   ): {
//     answers: { id: string; correct: number }[];         // automatic + resolved
//     images: { key: string; alt: string }[];             // images that now have a description
//     unresolvedAnswers: string[];                        // question IDs only
//     unresolvedImages: string[];                         // image keys only
//     errors: string[];                                   // unknown ID / key, contradiction, bad letter
//     notices: string[];                                  // a resolution that agrees with an automatic match
//   }
//   File format: { schemaVersion: 1, resolutions: [{ id, correct: "A"|"B"|"C"|"D" }],
//                  imageDescriptions: [{ image: "<id>" | "<id>-<n>", alt }] }
import { describe, expect, it } from "vitest";
import { applyResolutions } from "./resolutions.ts";

const base = () => ({
  automatic: [
    { id: "G-001", correct: 0 },
    { id: "G-002", correct: 1 },
  ],
  unmatched: ["G-010", "BY-05", "HE-03"],
  images: [
    { key: "G-055", alt: undefined as string | undefined },
    { key: "BY-01-1", alt: "Synthetische Bildbeschreibung BY-01 A" },
    { key: "BY-01-2", alt: undefined as string | undefined },
  ],
});

const file = (resolutions: { id: string; correct: string }[], imageDescriptions: { image: string; alt: string }[] = []) => ({
  schemaVersion: 1,
  resolutions,
  imageDescriptions,
});

const allImages = [
  { image: "G-055", alt: "Synthetische Bildbeschreibung G-055" },
  { image: "BY-01-2", alt: "Synthetische Bildbeschreibung BY-01 B" },
];

describe("answer resolutions (FR-89, OD-5)", () => {
  it("applies resolutions: letters A–D become indexes 0–3 next to the automatic matches", () => {
    const r = applyResolutions(base(), file([{ id: "G-010", correct: "D" }, { id: "BY-05", correct: "A" }, { id: "HE-03", correct: "C" }], allImages));
    expect(r.errors).toEqual([]);
    expect(r.unresolvedAnswers).toEqual([]);
    expect([...r.answers].sort((a, b) => a.id.localeCompare(b.id))).toEqual(
      [
        { id: "BY-05", correct: 0 },
        { id: "G-001", correct: 0 },
        { id: "G-002", correct: 1 },
        { id: "G-010", correct: 3 },
        { id: "HE-03", correct: 2 },
      ].sort((a, b) => a.id.localeCompare(b.id)),
    );
  });

  it("2 missing resolutions list exactly those 2 IDs", () => {
    const r = applyResolutions(base(), file([{ id: "G-010", correct: "B" }], allImages));
    expect([...r.unresolvedAnswers].sort()).toEqual(["BY-05", "HE-03"]);
  });

  it("a missing file lists every unmatched ID", () => {
    const r = applyResolutions(base(), null);
    expect([...r.unresolvedAnswers].sort()).toEqual(["BY-05", "G-010", "HE-03"]);
  });

  it("an unknown ID is an error naming it", () => {
    const r = applyResolutions(base(), file([{ id: "G-010", correct: "A" }, { id: "BY-05", correct: "A" }, { id: "HE-03", correct: "A" }, { id: "XX-01", correct: "A" }], allImages));
    expect(r.errors.some((e) => e.includes("XX-01"))).toBe(true);
  });

  it("a resolution that contradicts an automatic match is an error naming the ID", () => {
    const r = applyResolutions(base(), file([{ id: "G-010", correct: "A" }, { id: "BY-05", correct: "A" }, { id: "HE-03", correct: "A" }, { id: "G-002", correct: "C" }], allImages));
    expect(r.errors.some((e) => e.includes("G-002"))).toBe(true);
  });

  it("a resolution that agrees with an automatic match is a notice, not an error", () => {
    const r = applyResolutions(base(), file([{ id: "G-010", correct: "A" }, { id: "BY-05", correct: "A" }, { id: "HE-03", correct: "A" }, { id: "G-002", correct: "B" }], allImages));
    expect(r.errors).toEqual([]);
    expect(r.notices.some((n) => n.includes("G-002"))).toBe(true);
  });

  it.each(["E", "a", "0", ""])("a letter %j outside A–D is rejected", (letter) => {
    const r = applyResolutions(base(), file([{ id: "G-010", correct: letter }, { id: "BY-05", correct: "A" }, { id: "HE-03", correct: "A" }], allImages));
    expect(r.errors.length).toBeGreaterThan(0);
  });

  it("a file that is not the expected shape is an error, not an exception", () => {
    const r = applyResolutions(base(), { resolutions: "nope" });
    expect(r.errors.length).toBeGreaterThan(0);
  });
});

describe("image descriptions (FR-89, FR-4)", () => {
  it("imageDescriptions fill images without an extracted description (G-055 and BY-01-2)", () => {
    const r = applyResolutions(base(), file([{ id: "G-010", correct: "A" }, { id: "BY-05", correct: "A" }, { id: "HE-03", correct: "A" }], allImages));
    expect(r.unresolvedImages).toEqual([]);
    const alt = (k: string) => r.images.find((i) => i.key === k)?.alt;
    expect(alt("G-055")).toBe("Synthetische Bildbeschreibung G-055");
    expect(alt("BY-01-2")).toBe("Synthetische Bildbeschreibung BY-01 B");
    expect(alt("BY-01-1")).toBe("Synthetische Bildbeschreibung BY-01 A");
  });

  it("an image still without a description lists exactly its image key and never any text", () => {
    const r = applyResolutions(base(), file([{ id: "G-010", correct: "A" }, { id: "BY-05", correct: "A" }, { id: "HE-03", correct: "A" }], [allImages[0]]));
    expect(r.unresolvedImages).toEqual(["BY-01-2"]);
    const everything = JSON.stringify({ e: r.errors, n: r.notices, u: r.unresolvedImages });
    expect(everything).not.toContain("Synthetische");
  });

  it("an empty hand description does not resolve the image", () => {
    const r = applyResolutions(base(), file([{ id: "G-010", correct: "A" }, { id: "BY-05", correct: "A" }, { id: "HE-03", correct: "A" }], [allImages[0], { image: "BY-01-2", alt: "  " }]));
    expect(r.unresolvedImages.length + r.errors.length).toBeGreaterThan(0);
    expect(r.images.find((i) => i.key === "BY-01-2")).toBeUndefined();
  });

  it("a description for an unknown image key is an error naming the key", () => {
    const r = applyResolutions(base(), file([{ id: "G-010", correct: "A" }, { id: "BY-05", correct: "A" }, { id: "HE-03", correct: "A" }], [...allImages, { image: "G-056", alt: "Synthetische Bildbeschreibung G-056" }]));
    expect(r.errors.some((e) => e.includes("G-056"))).toBe(true);
  });
});

// @trace FR-89, FR-3, FR-4
