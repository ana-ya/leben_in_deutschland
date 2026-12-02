// Test-only builders for SYNTHETIC extracted-PDF documents (ADR-0004 as amended).
//
// The ingestion parsers (lib/content/ingest/*) consume the structural output of
// scripts/content/pdf.ts, never a PDF. These builders produce that structure
// from synthetic strings only (T-2 pattern), so no BAMF or answer content is
// ever needed in CI. The real PDFs under docs/input/sources/ are never read.
//
// ── Extracted-document contract (what scripts/content/pdf.ts must produce) ──
//   PdfDoc       = { pages: PdfPage[] }
//   PdfPage      = { page: number (1-based), items: TextItem[], images: ImagePlacement[] }
//   TextItem     = { str, x, y, bold }            bold: true | false | null (null = font name unresolved)
//   ImagePlacement = { ref, x, y, width, height, pixels }  one entry per image-XObject placement
//   Coordinates are PDF user space: origin bottom-left, y grows UPWARD. For text,
//   y is the baseline; for images, (x, y) is the bottom-left corner, so the TOP
//   edge is y + height. "Nearest heading above" = the heading with the smallest
//   y that is still >= the image's top edge, on the same page (spike rule).
//
// ── Layout assumptions (CATALOGUE_LAYOUT / ANSWER_LAYOUT) ──
// The spike (spike-evidence.txt) confirmed only: "Aufgabe N" headings, part
// order Teil I then the 16 Länder in ISO order (BW..TH), a checkbox glyph per
// option, "Bild n" labels on picture options, one header logo per page, and a
// two-column answer PDF with a bold number item in the left margin of each
// column. The exact coordinates, the Land heading wording and the image
// description prefix below are ASSUMPTIONS. If the real layout differs, adjust
// these constants deliberately (they describe the input, not the expected
// behaviour); never weaken an assertion in the parser tests.
import { createHash } from "node:crypto";
import { LAND_CODES, LAND_NAMES, SPEC_PICTURE_OPTION_IDS, SPEC_QUESTION_IMAGE_IDS } from "./content-fixture.ts";

export interface TextItem { str: string; x: number; y: number; width?: number; fontSize?: number; bold: boolean | null }
export interface Pixels { width: number; height: number; channels: 3; data: Uint8Array }
export interface ImagePlacement { ref: string; x: number; y: number; width: number; height: number; pixels: Pixels }
export interface PdfPage { page: number; items: TextItem[]; images: ImagePlacement[] }
export interface PdfDoc { pages: PdfPage[] }

export const CATALOGUE_LAYOUT = {
  top: 760,
  bottom: 60,
  line: 14,
  headingX: 56,
  textX: 56,
  checkboxX: 62,
  optionX: 80,
  checkbox: "☐",
  imageWidth: 100,
  imageHeight: 60,
  logo: { ref: "xobj-logo", x: 40, y: 792, width: 120, height: 30 },
  footerImage: { ref: "xobj-footer", x: 40, y: 20, width: 60, height: 20 },
  imageDescriptionPrefix: "Bildbeschreibung: ",
  partI: ["Teil I", "Allgemeine Fragen"],
  partII: ["Teil II"],
  landHeading: (name: string) => name,
  stand: "Stand: 07.05.2025",
  heading: (n: number) => `Aufgabe ${n}`,
  pictureLabel: (n: number) => `Bild ${n}`,
} as const;

export const ANSWER_LAYOUT = {
  top: 780,
  bottom: 50,
  line: 12,
  columns: [30, 301],
  numberDx: 5,
  textDx: 30,
  optionDx: 45,
} as const;

export interface SynthImage { ref: string; description?: string }
export interface SynthOptionImage extends SynthImage { label: number }
export interface SynthQuestion {
  id: string;
  part: "general" | "bundesland";
  number: number;
  land?: string;
  landCode?: string;
  /** Question text lines as printed; one TextItem per line unless a line is an array (text-layer split). */
  lines: (string | string[])[];
  /** 4 options; each option may span several printed lines. */
  options: string[][];
  questionImage?: SynthImage;
  /** Placement order on the page (not necessarily label order). */
  optionImages?: SynthOptionImage[];
  /** Index 0-3 of the correct option. */
  correct: number;
}

const pad = (n: number, w: number) => String(n).padStart(w, "0");

/** Deterministic distinct pixels for an image ref (4x4 RGB). */
export function pixelsFor(ref: string): Pixels {
  const a = createHash("sha256").update(`${ref}#1`).digest();
  const b = createHash("sha256").update(`${ref}#2`).digest();
  return { width: 4, height: 4, channels: 3, data: new Uint8Array(Buffer.concat([a, b]).subarray(0, 48)) };
}

/** The full synthetic catalogue: 460 questions with the FR-4 image structure (S1-5). */
export function syntheticQuestions(): SynthQuestion[] {
  const out: SynthQuestion[] = [];
  const make = (id: string, part: SynthQuestion["part"], number: number, landIndex: number, land?: string, landCode?: string) => {
    const picture = SPEC_PICTURE_OPTION_IDS.includes(id);
    const q: SynthQuestion = {
      id,
      part,
      number,
      land,
      landCode,
      lines: [`Synthetische Frage ${id}`],
      options: picture
        ? [1, 2, 3, 4].map((n) => [CATALOGUE_LAYOUT.pictureLabel(n)])
        : ["A", "B", "C", "D"].map((l) => [`Synthetische Antwort ${id} ${l}`]),
      correct: (number * 7 + landIndex) % 4,
    };
    if (SPEC_QUESTION_IMAGE_IDS.includes(id)) {
      q.questionImage = { ref: `xobj-${id}`, description: `Synthetische Bildbeschreibung ${id}` };
    }
    if (picture) {
      q.optionImages = [1, 2, 3, 4].map((n) => ({ ref: `xobj-${id}-${n}`, label: n }));
    }
    out.push(q);
  };
  for (let n = 1; n <= 300; n++) make(`G-${pad(n, 3)}`, "general", n, 0);
  LAND_CODES.forEach((code, i) => {
    for (let n = 1; n <= 10; n++) make(`${code}-${pad(n, 2)}`, "bundesland", n, i + 1, LAND_NAMES[i], code);
  });
  return out;
}

/** Image keys of the synthetic catalogue: "<id>" for a question image, "<id>-<n>" for option image n. */
export function syntheticImageKeys(questions: SynthQuestion[] = syntheticQuestions()): string[] {
  return questions.flatMap((q) => [
    ...(q.questionImage ? [q.id] : []),
    ...(q.optionImages ? q.optionImages.map((im) => `${q.id}-${im.label}`) : []),
  ]);
}

interface Block { items: TextItem[]; images: ImagePlacement[]; height: number }

function textItem(str: string, x: number, y: number, bold: boolean | null = false): TextItem {
  return { str, x, y, bold };
}

function image(ref: string, x: number, y: number, width: number, height: number): ImagePlacement {
  return { ref, x, y, width, height, pixels: pixelsFor(ref) };
}

/** Lays out one question block with its top line at `top`. */
export function catalogueBlock(q: SynthQuestion, top: number): Block {
  const L = CATALOGUE_LAYOUT;
  const items: TextItem[] = [];
  const images: ImagePlacement[] = [];
  let y = top;
  items.push(textItem(L.heading(q.number), L.headingX, y, true));
  for (const line of q.lines) {
    y -= L.line;
    if (Array.isArray(line)) {
      let x = L.textX;
      for (const part of line) {
        items.push(textItem(part, x, y));
        x += part.length * 5 + 3;
      }
    } else {
      items.push(textItem(line, L.textX, y));
    }
  }
  if (q.questionImage) {
    const imgTop = y - 6;
    const im = image(q.questionImage.ref, L.textX, imgTop - L.imageHeight, L.imageWidth, L.imageHeight);
    images.push(im);
    y = im.y;
    if (q.questionImage.description !== undefined) {
      y -= L.line;
      items.push(textItem(`${L.imageDescriptionPrefix}${q.questionImage.description}`, L.textX, y));
    }
  }
  for (const optLines of q.options) {
    optLines.forEach((line, i) => {
      y -= L.line;
      if (i === 0) items.push(textItem(L.checkbox, L.checkboxX, y));
      items.push(textItem(line, L.optionX, y));
    });
  }
  if (q.optionImages) {
    const gridTop = y - 6;
    const cellH = L.imageHeight + 3 * L.line;
    q.optionImages.forEach((oi, k) => {
      const col = k % 2;
      const row = Math.floor(k / 2);
      const imgTop = gridTop - row * cellH;
      const x = L.textX + col * 160;
      const im = image(oi.ref, x, imgTop - L.imageHeight, L.imageWidth, L.imageHeight);
      images.push(im);
      items.push(textItem(L.pictureLabel(oi.label), x, im.y - L.line));
      if (oi.description !== undefined) {
        items.push(textItem(`${L.imageDescriptionPrefix}${oi.description}`, x, im.y - 2 * L.line));
      }
    });
    y = gridTop - 2 * cellH;
  }
  return { items, images, height: top - y + L.line };
}

export interface CatalogueOptions {
  /** Version line on the cover page. Default "Stand: 07.05.2025". */
  stand?: string;
  /** Recurring page-furniture placements: "one" (default, the header logo), "none", or "two". */
  logo?: "one" | "none" | "two";
  /** Force a page break right after the given question's heading + first text line (text-layer split). */
  splitAfterFirstLine?: string;
}

/** Builds a synthetic catalogue document (cover page + flowed question blocks). */
export function buildCatalogueDoc(questions: SynthQuestion[], opts: CatalogueOptions = {}): PdfDoc {
  const L = CATALOGUE_LAYOUT;
  const pages: PdfPage[] = [];
  let page!: PdfPage;
  let y = 0;
  const newPage = () => {
    page = { page: pages.length + 1, items: [], images: [] };
    pages.push(page);
    y = L.top;
  };
  newPage();
  page.items.push(textItem("Synthetischer Gesamtfragenkatalog", L.textX, y, true));
  page.items.push(textItem(opts.stand ?? L.stand, L.textX, y - L.line));
  newPage();

  const heading = (str: string) => {
    if (y - L.line < L.bottom) newPage();
    page.items.push(textItem(str, L.headingX, y, true));
    y -= 2 * L.line;
  };

  let lastPart: string | undefined;
  let lastLand: string | undefined;
  for (const q of questions) {
    if (q.part !== lastPart) {
      for (const h of q.part === "general" ? L.partI : L.partII) heading(h);
      lastPart = q.part;
    }
    if (q.part === "bundesland" && q.land !== lastLand) {
      heading(L.landHeading(q.land!));
      lastLand = q.land;
    }
    if (opts.splitAfterFirstLine === q.id) {
      // Heading + first line at the very bottom of this page, the rest on the next.
      if (y - 2 * L.line < L.bottom) newPage();
      y = L.bottom + 2 * L.line;
      const head: SynthQuestion = { ...q, lines: [q.lines[0]], options: [], questionImage: undefined, optionImages: undefined };
      const b1 = catalogueBlock(head, y);
      page.items.push(...b1.items);
      newPage();
      const rest: SynthQuestion = { ...q, lines: q.lines.slice(1) };
      const b2 = catalogueBlock(rest, y + L.line);
      // Drop the repeated heading of the continuation block: the text layer continues without one.
      page.items.push(...b2.items.slice(1));
      page.images.push(...b2.images);
      y -= b2.height;
      continue;
    }
    const probe = catalogueBlock(q, y);
    if (y - probe.height < L.bottom) newPage();
    const b = catalogueBlock(q, y);
    page.items.push(...b.items);
    page.images.push(...b.images);
    y -= b.height;
  }

  const mode = opts.logo ?? "one";
  for (const p of pages) {
    if (mode !== "none") {
      const { ref, x, y: ly, width, height } = L.logo;
      p.images.unshift(image(ref, x, ly, width, height));
    }
    if (mode === "two") {
      const { ref, x, y: fy, width, height } = L.footerImage;
      p.images.push(image(ref, x, fy, width, height));
    }
  }
  return { pages };
}

export interface AnswerOptions {
  /** Override the bold (marked) option indexes per question ID. Default: [correct]. */
  marked?: Record<string, number[]>;
  /** Override an option's printed text in the answer PDF: id -> index -> text. */
  optionText?: Record<string, Record<number, string>>;
  /** false = every TextItem has bold: null (document opened without fontExtraProperties). */
  fontsResolved?: boolean;
}

/** Builds a synthetic two-column answer document (bold = marked option). */
export function buildAnswerDoc(questions: SynthQuestion[], opts: AnswerOptions = {}): PdfDoc {
  const A = ANSWER_LAYOUT;
  const resolved = opts.fontsResolved ?? true;
  const b = (v: boolean): boolean | null => (resolved ? v : null);
  const pages: PdfPage[] = [];
  let page!: PdfPage;
  let col = 0;
  let y = 0;
  const newPage = () => {
    page = { page: pages.length + 1, items: [], images: [] };
    pages.push(page);
    col = 0;
    y = A.top;
  };
  const ensure = (h: number) => {
    if (y - h >= A.bottom) return;
    if (col === 0) {
      col = 1;
      y = A.top;
    } else newPage();
  };
  newPage();
  page.items.push({ str: "Fragen: synthetischer Katalog, Stand 07.05.2025", x: A.columns[0] + A.textDx, y, bold: b(false) });
  y -= 2 * A.line;
  let lastPart: string | undefined;
  let lastLand: string | undefined;
  for (const q of questions) {
    const x0 = A.columns[col];
    if (q.part !== lastPart) {
      ensure(A.line);
      page.items.push({ str: q.part === "general" ? "Teil I" : "Teil II", x: A.columns[col] + A.textDx, y, bold: b(true) });
      y -= A.line;
      lastPart = q.part;
    }
    if (q.part === "bundesland" && q.land !== lastLand) {
      ensure(A.line);
      page.items.push({ str: q.land!, x: A.columns[col] + A.textDx, y, bold: b(true) });
      y -= A.line;
      lastLand = q.land;
    }
    const marked = opts.marked?.[q.id] ?? [q.correct];
    const height = (1 + q.options.length) * A.line + A.line;
    ensure(height);
    const cx = A.columns[col] ?? x0;
    page.items.push({ str: String(q.number), x: cx + A.numberDx, y, bold: b(true) });
    page.items.push({ str: q.lines.map((l) => (Array.isArray(l) ? l.join(" ") : l)).join(" "), x: cx + A.textDx, y, bold: b(false) });
    q.options.forEach((lines, i) => {
      y -= A.line;
      const text = opts.optionText?.[q.id]?.[i] ?? lines.join(" ");
      page.items.push({ str: "", x: cx + A.optionDx - 2, y, bold: b(false) });
      page.items.push({ str: text, x: cx + A.optionDx, y, bold: b(marked.includes(i)) });
    });
    y -= 2 * A.line;
  }
  return { pages };
}

/** All text of a document, page by page (for the NFR-34 comparator, which works on the page text stream). */
export function pageText(doc: PdfDoc): string {
  return doc.pages.map((p) => p.items.map((i) => i.str).join("\n")).join("\n");
}

/** A synthetic sources README: the committed README's format with test file names and hashes swapped in. */
export function syntheticSourcesReadme(
  realReadme: string,
  sub: { catalogueFile: string; catalogueSha256: string; answersFile: string; answersSha256: string },
): string {
  return realReadme
    .replace(/bamf-gesamtfragenkatalog-2025-05-07\.pdf/g, sub.catalogueFile)
    .replace(/lid-einbuergerung-fragen-und-antworten-2026-11-02\.pdf/g, sub.answersFile)
    .replace(/edd3ed5e56a35241b6cc61aa0630482dc9e64498db508a7d6892ccee2ec707a9/g, sub.catalogueSha256)
    .replace(/dc464e525cc907a164e19318c6ac1983c4309605e865c7ed8d020b7a8de8a468/g, sub.answersSha256);
}

export function sha256(data: string | Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}
