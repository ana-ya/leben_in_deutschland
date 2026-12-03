// Task 2.7 (catalogue part) — catalogue segmentation, text joins and image assignment
// (FR-83, FR-4; ADR-0004 amendment items 2 and 3). Synthetic text items only.
// Contract for lib/content/ingest/parse-catalogue.ts:
//   parseCatalogue(doc: PdfDoc): { questions: ParsedQuestion[]; errors: string[] }
//   ParsedQuestion = { id, part: "general" | "bundesland", number, land?, text,
//                      options: { text: string; image?: ParsedImage }[], image?: ParsedImage }
//   ParsedImage    = { key: "<id>" | "<id>-<n>", ref: string /* ImagePlacement.ref */, alt?: string }
//   PdfDoc / layout: tests/helpers/synthetic-pdf.ts.
// Errors name the question ID and never contain catalogue text.
import { describe, expect, it } from "vitest";
import { parseCatalogue } from "./parse-catalogue.ts";
import {
  CATALOGUE_LAYOUT,
  buildCatalogueDoc,
  pixelsFor,
  syntheticQuestions,
  type SynthQuestion,
} from "../../../tests/helpers/synthetic-pdf.ts";
import { LAND_CODES, LAND_NAMES, SPEC_PICTURE_OPTION_IDS, SPEC_QUESTION_IMAGE_IDS } from "../../../tests/helpers/content-fixture.ts";

interface PImg { key: string; ref: string; alt?: string }
interface PQ {
  id: string;
  part: string;
  number: number;
  land?: string;
  text: string;
  options: { text: string; image?: PImg }[];
  image?: PImg;
}

const parse = (questions: SynthQuestion[], opts?: Parameters<typeof buildCatalogueDoc>[1]) => {
  const r = parseCatalogue(buildCatalogueDoc(questions, opts));
  return { errors: r.errors as string[], questions: r.questions as unknown as PQ[] };
};

/** General questions first..last from the synthetic catalogue, optionally edited. */
function general(first: number, last: number, edit?: (q: SynthQuestion) => void): SynthQuestion[] {
  return syntheticQuestions()
    .filter((q) => q.part === "general" && q.number >= first && q.number <= last)
    .map((q) => {
      edit?.(q);
      return q;
    });
}

const byId = (qs: PQ[], id: string) => {
  const q = qs.find((x) => x.id === id);
  if (!q) throw new Error(`${id} not parsed; got ${qs.map((x) => x.id).join(",")}`);
  return q;
};

describe("segmentation (FR-1, FR-2)", () => {
  const all = syntheticQuestions();
  // Lazy (not at collection time), so a throwing parser fails each test instead of hiding the file.
  let cached: ReturnType<typeof parse> | undefined;
  const full = () => (cached ??= parse(all));

  it("segments Teil I into G-001..G-300 and Teil II into the 16 Länder × 10, in catalogue order, without errors", () => {
    const r = full();
    expect(r.errors).toEqual([]);
    expect(r.questions.map((q) => q.id)).toEqual(all.map((q) => q.id));
    const g = r.questions.filter((q) => q.part === "general");
    expect(g).toHaveLength(300);
    expect(g.map((q) => q.number)).toEqual(Array.from({ length: 300 }, (_, i) => i + 1));
  });

  it("assigns each Land question its Land name and per-Land number 1–10", () => {
    const r = full();
    LAND_CODES.forEach((code, i) => {
      const own = r.questions.filter((q) => q.id.startsWith(`${code}-`));
      expect(own.map((q) => q.number), code).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      expect(own.every((q) => q.part === "bundesland" && q.land === LAND_NAMES[i]), code).toBe(true);
    });
  });

  it("extracts the question text and 4 option texts exactly", () => {
    const r = full();
    for (const s of all) {
      const q = byId(r.questions, s.id);
      expect(q.text).toBe(s.lines.join(" "));
      expect(q.options.map((o) => o.text)).toEqual(s.options.map((o) => o.join(" ")));
    }
  });

  it("finds images on exactly the FR-4 IDs: 24 question images and 19 × 4 option images", () => {
    const r = full();
    expect(r.questions.filter((q) => q.image).map((q) => q.id).sort()).toEqual([...SPEC_QUESTION_IMAGE_IDS].sort());
    const pic = r.questions.filter((q) => q.options.some((o) => o.image));
    expect(pic.map((q) => q.id).sort()).toEqual([...SPEC_PICTURE_OPTION_IDS].sort());
    expect(pic.every((q) => q.options.every((o) => o.image))).toBe(true);
  });
});

describe("text joins (FR-83)", () => {
  it("joins a question line split into several text items by the text layer", () => {
    const r = parse(general(1, 3, (q) => q.id === "G-001" && (q.lines = [["Synthetische Frage", "G-001"]])));
    expect(r.errors).toEqual([]);
    expect(byId(r.questions, "G-001").text).toBe("Synthetische Frage G-001");
  });

  it("joins a question split across a page break (the Aufgabe 248 case) and keeps its 4 options", () => {
    const qs = general(1, 4, (q) => q.id === "G-002" && (q.lines = ["Synthetische Frage G-002 erster Teil", "und zweiter Teil"]));
    const doc = buildCatalogueDoc(qs, { splitAfterFirstLine: "G-002" });
    const pageOfHeading = doc.pages.find((p) => p.items.some((i) => i.str === CATALOGUE_LAYOUT.heading(2)))!.page;
    const pageOfOptions = doc.pages.find((p) => p.items.some((i) => i.str === "Synthetische Antwort G-002 A"))!.page;
    expect(pageOfOptions, "test setup: the question really spans two pages").toBe(pageOfHeading + 1);
    const r = parseCatalogue(doc) as unknown as { errors: string[]; questions: PQ[] };
    expect(r.errors).toEqual([]);
    const q = byId(r.questions, "G-002");
    expect(q.text).toBe("Synthetische Frage G-002 erster Teil und zweiter Teil");
    expect(q.options.map((o) => o.text)).toEqual(["A", "B", "C", "D"].map((l) => `Synthetische Antwort G-002 ${l}`));
    expect(byId(r.questions, "G-003").text).toBe("Synthetische Frage G-003");
  });

  it("joins line-break hyphenation in question and option text", () => {
    const r = parse(
      general(1, 4, (q) => {
        if (q.id === "G-003") {
          q.lines = ["Synthe-", "tische Frage G-003"];
          q.options[1] = ["Synthetische Ant-", "wort G-003 B"];
        }
      }),
    );
    expect(r.errors).toEqual([]);
    const q = byId(r.questions, "G-003");
    expect(q.text).toBe("Synthetische Frage G-003");
    expect(q.options[1].text).toBe("Synthetische Antwort G-003 B");
  });

  it("keeps a real hyphen before a capitalised continuation (Baden-Württemberg)", () => {
    const r = parse(general(1, 4, (q) => q.id === "G-004" && (q.lines = ["Synthetische Frage zu Baden-", "Württemberg"])));
    expect(byId(r.questions, "G-004").text).toBe("Synthetische Frage zu Baden-Württemberg");
  });

  it("normalises NBSP and repeated whitespace", () => {
    const r = parse(general(1, 5, (q) => q.id === "G-005" && (q.lines = ["Synthetische Frage  G-005"])));
    expect(byId(r.questions, "G-005").text).toBe("Synthetische Frage G-005");
  });
});

describe("header logo rule (ADR-0004 amendment 3)", () => {
  it("drops the one placement recurring on every page: no question gets the logo", () => {
    const r = parse(general(50, 60));
    expect(r.errors).toEqual([]);
    const refs = r.questions.flatMap((q) => [q.image?.ref, ...q.options.map((o) => o.image?.ref)]).filter(Boolean);
    expect(refs).toEqual(["xobj-G-055"]);
  });

  it("0 recurring placements is an error (layout changed)", () => {
    const r = parse(general(50, 60), { logo: "none" });
    expect(r.errors.join("\n")).toMatch(/logo/i);
  });

  it("2 recurring placements is an error (layout changed)", () => {
    const r = parse(general(50, 60), { logo: "two" });
    expect(r.errors.join("\n")).toMatch(/logo/i);
  });
});

describe("image assignment (ADR-0004 amendment 2, FR-4)", () => {
  it("assigns an image to the nearest question heading above it on the same page", () => {
    const qs = general(54, 56);
    const doc = buildCatalogueDoc(qs);
    const page = doc.pages.find((p) => p.images.some((i) => i.ref === "xobj-G-055"))!;
    const h56 = page.items.find((i) => i.str === CATALOGUE_LAYOUT.heading(56));
    expect(h56, "test setup: G-056 heading on the same page").toBeDefined();
    // Move the picture just below the G-056 heading: it now belongs to G-056, not G-055.
    const im = page.images.find((i) => i.ref === "xobj-G-055")!;
    im.y = h56!.y - 4 - im.height;
    const r = parseCatalogue(doc) as unknown as { errors: string[]; questions: PQ[] };
    expect(byId(r.questions, "G-056").image?.ref).toBe("xobj-G-055");
    expect(byId(r.questions, "G-055").image).toBeUndefined();
  });

  it("1 image gives a question image keyed by the ID, with the catalogue description as alt text", () => {
    const r = parse(general(54, 56));
    expect(byId(r.questions, "G-055").image).toMatchObject({ key: "G-055", ref: "xobj-G-055", alt: "Synthetische Bildbeschreibung G-055" });
    expect(byId(r.questions, "G-055").options.every((o) => !o.image)).toBe(true);
  });

  it("a missing description leaves the image without alt text (unresolved), still keyed", () => {
    const r = parse(general(54, 56, (q) => q.questionImage && delete q.questionImage.description));
    const img = byId(r.questions, "G-055").image!;
    expect(img).toMatchObject({ key: "G-055", ref: "xobj-G-055" });
    expect(img.alt).toBeUndefined();
  });

  it("4 images give one image per option, paired by the 'Bild n' label, not by placement order", () => {
    const r = parse(
      general(20, 22, (q) => {
        if (q.optionImages) {
          q.optionImages = [3, 1, 4, 2].map((label) => ({ ref: `xobj-G-021-${label}`, label }));
          q.optionImages[1].description = "Synthetische Bildbeschreibung G-021 A";
        }
      }),
    );
    expect(r.errors).toEqual([]);
    const q = byId(r.questions, "G-021");
    expect(q.image).toBeUndefined();
    q.options.forEach((o, i) => {
      expect(o.text).toBe(`Bild ${i + 1}`);
      expect(o.image).toMatchObject({ key: `G-021-${i + 1}`, ref: `xobj-G-021-${i + 1}` });
    });
    expect(q.options[0].image!.alt).toBe("Synthetische Bildbeschreibung G-021 A");
    expect(q.options[2].image!.alt).toBeUndefined();
  });

  it.each([
    ["2 images", "G-055"],
    ["3 images", "G-021"],
    ["5 images", "G-021"],
  ])("%s on one question is an error naming the ID", (label, id) => {
    let qs: SynthQuestion[];
    if (label === "2 images") {
      qs = general(54, 56);
      const doc = buildCatalogueDoc(qs);
      const page = doc.pages.find((p) => p.images.some((i) => i.ref === "xobj-G-055"))!;
      const im = page.images.find((i) => i.ref === "xobj-G-055")!;
      page.images.push({ ...im, ref: "xobj-extra", x: im.x + im.width + 20, pixels: pixelsFor("xobj-extra") });
      const r = parseCatalogue(doc) as unknown as { errors: string[] };
      expect(r.errors.some((e) => e.includes(id)), r.errors.join("\n")).toBe(true);
      return;
    }
    qs = general(20, 22, (q) => {
      if (!q.optionImages) return;
      q.optionImages = label === "3 images" ? q.optionImages.slice(0, 3) : [...q.optionImages, { ref: "xobj-G-021-5", label: 4 }];
    });
    const r = parse(qs);
    expect(r.errors.some((e) => e.includes(id)), r.errors.join("\n")).toBe(true);
  });

  it("a pairing that is not 1:1 (two pictures labelled 'Bild 1', none 'Bild 2') is an error naming the ID", () => {
    const r = parse(general(20, 22, (q) => q.optionImages && (q.optionImages = [1, 1, 3, 4].map((label, k) => ({ ref: `xobj-G-021-k${k}`, label })))));
    expect(r.errors.some((e) => e.includes("G-021")), r.errors.join("\n")).toBe(true);
  });

  it("errors carry IDs, never catalogue text", () => {
    const r = parse(general(20, 22, (q) => q.optionImages && (q.optionImages = q.optionImages.slice(0, 2))));
    expect(r.errors.length).toBeGreaterThan(0);
    expect(r.errors.join("\n")).not.toMatch(/Synthetische/);
  });
});

// @trace FR-83, FR-3, FR-4
