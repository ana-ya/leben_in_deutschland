// Catalogue parser (FR-83, FR-1, FR-2, FR-4; ADR-0004 amendment items 2 and 3). Pure: consumes
// the extracted document of scripts/content/pdf.ts. Errors name question IDs, pages and counts,
// never catalogue text.
//
// Layout rules (verified against the catalogue's structure by counts only; see the change notes):
// - Text items are grouped into printed lines (same page, same baseline); items with a word gap
//   are separated by a space. Near-touching items with known widths join inside a word (F9).
//   Items without geometry keep the legacy space join.
// - "Teil I" starts the general part; "Teil II" the Bundesland part. A bold line equal to, or
//   ending with, a Land name names the Land section (the catalogue prints "Fragen für das Bundesland
//   <Land>"); Länder must follow catalogue order.
// - "Aufgabe N" (bold) starts a question; an option line starts with a checkbox glyph; other lines
//   continue the question text, or the last option once options have started — but only when they
//   are within the line gap (1.5 × the document's line pitch; a page break or a question image in
//   between does not count) and start in that text's column (F3). The first text line after the
//   heading sets the column. Any other line is a parse error naming the question ID, never merged.
// - "Bild n" labels that are not option lines label a picture; "Bildbeschreibung: …" items carry a
//   printed image description; page footers ("Seite x von y") are ignored.
// - Images: the one placement recurring on every page is the header logo and is dropped (exactly 1
//   must exist). Every other image belongs to the nearest question heading above its top edge on
//   the same page. 1 image = a question image; 4 images = one per option, paired by the "Bild n"
//   label printed below each picture. Anything else is an error naming the question ID.
// - An image's text alternative is the tagged-PDF /Alt of its Figure when present, else a printed
//   "Bildbeschreibung:" description below it, else none (resolved by hand, FR-89).
import { LANDS, generalId, landQuestionId } from "../lands.ts";
import { joinLines, normalizeText } from "../normalize.ts";
import type { ImagePlacement, PdfDoc, TextItem } from "./pdf-types.ts";
import { joinTextItems } from "./join-text-items.ts";

export interface ParsedImage {
  /** `<id>` for a question image, `<id>-<n>` for option image n. */
  key: string;
  /** ImagePlacement.ref */
  ref: string;
  /** 1-based page of the placement (refs are unique per page). */
  page: number;
  alt?: string;
}

export interface ParsedQuestion {
  id: string;
  part: "general" | "bundesland";
  number: number;
  land?: string;
  text: string;
  options: { text: string; image?: ParsedImage }[];
  image?: ParsedImage;
}

const DESCRIPTION_PREFIX = /^Bildbeschreibung:\s*/;
const PICTURE_LABEL = /^Bild\s+([1-9])$/;
const HEADING = /^Aufgabe\s*(\d{1,3})$/;
const FOOTER = /^Seite\s+\d+\s+von\s+\d+$/;
/** Checkbox glyphs: ☐ and other box shapes, or a private-use symbol-font glyph (the catalogue's). */
const isCheckbox = (s: string) => {
  const t = s.trim();
  if ([...t].length !== 1) return false;
  const cp = t.codePointAt(0)!;
  return (cp >= 0x2610 && cp <= 0x2612) || (cp >= 0x25a0 && cp <= 0x25ff) || cp === 0x2751 || (cp >= 0xe000 && cp <= 0xf8ff);
};

const LINE_TOLERANCE = 2;
/** F3: a continuation line starts within this many points of its text's column. */
const COLUMN_TOLERANCE = 4;
/** F3: a continuation line is at most this many line pitches below the previous line. */
const GAP_FACTOR = 1.5;

/** The document's line pitch: the most common vertical distance between consecutive lines of a page. */
function linePitch(lines: readonly { page: number; y: number }[]): number {
  const counts = new Map<number, number>();
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].page !== lines[i - 1].page) continue;
    const d = Math.round(lines[i - 1].y - lines[i].y);
    if (d > 0) counts.set(d, (counts.get(d) ?? 0) + 1);
  }
  let best = 0;
  let bestCount = 0;
  for (const [d, n] of counts) if (n > bestCount || (n === bestCount && d < best)) [best, bestCount] = [d, n];
  return best || Infinity;
}

interface Line {
  page: number;
  y: number;
  /** x of the first text item after the checkbox (the line's column). */
  x: number;
  items: TextItem[];
  text: string;
  bold: boolean;
  option: boolean;
}

interface Label {
  page: number;
  x: number;
  y: number;
  n: number;
}

interface Description {
  page: number;
  x: number;
  y: number;
  text: string;
}

interface Building {
  q: ParsedQuestion;
  page: number;
  y: number;
  textLines: string[];
  optionLines: string[][];
  /** The previous line of this question (heading, text or option line), for the F3 rule. */
  prev: { page: number; y: number };
  /** Column of the question text (x of its first line) and of the current option's text. */
  textX?: number;
  optionX?: number;
}

const placementKey = (im: ImagePlacement) => [im.x, im.y, im.width, im.height].map((v) => Math.round(v)).join(",");

/** The header-logo rule: the placement(s) recurring on every page. */
function recurringPlacements(doc: PdfDoc): string[] {
  if (doc.pages.length < 2) return [];
  const pagesWith = new Map<string, number>();
  for (const p of doc.pages) for (const key of new Set(p.images.map(placementKey))) pagesWith.set(key, (pagesWith.get(key) ?? 0) + 1);
  return [...pagesWith].filter(([, n]) => n === doc.pages.length).map(([k]) => k);
}

export function parseCatalogue(doc: PdfDoc): { questions: ParsedQuestion[]; errors: string[] } {
  const errors: string[] = [];

  // ── header logo ──
  const logo = recurringPlacements(doc);
  if (logo.length !== 1) {
    errors.push(`header logo: expected exactly 1 image placement recurring on every page, found ${logo.length}; the catalogue layout has changed`);
  }
  const logoSet = new Set(logo.length === 1 ? logo : []);

  // ── classify items, build lines ──
  const labels: Label[] = [];
  const descriptions: Description[] = [];
  const lines: Line[] = [];
  for (const page of doc.pages) {
    const items = page.items.filter((i) => i.str.trim() !== "" && !FOOTER.test(normalizeText(i.str)));
    const checkboxYs = items.filter((i) => isCheckbox(i.str)).map((i) => i.y);
    const onCheckboxLine = (i: TextItem) => checkboxYs.some((y) => Math.abs(y - i.y) <= LINE_TOLERANCE);
    const pageLines: { y: number; items: TextItem[] }[] = [];
    for (const it of items) {
      const s = normalizeText(it.str);
      const label = PICTURE_LABEL.exec(s);
      if (label && !onCheckboxLine(it)) {
        labels.push({ page: page.page, x: it.x, y: it.y, n: Number(label[1]) });
        continue;
      }
      if (DESCRIPTION_PREFIX.test(s)) {
        descriptions.push({ page: page.page, x: it.x, y: it.y, text: s.replace(DESCRIPTION_PREFIX, "") });
        continue;
      }
      const line = pageLines.find((l) => Math.abs(l.y - it.y) <= LINE_TOLERANCE);
      if (line) line.items.push(it);
      else pageLines.push({ y: it.y, items: [it] });
    }
    pageLines.sort((a, b) => b.y - a.y);
    for (const l of pageLines) {
      l.items.sort((a, b) => a.x - b.x);
      const option = isCheckbox(l.items[0].str);
      const rest = option ? l.items.slice(1) : l.items;
      lines.push({
        page: page.page,
        y: l.y,
        x: rest.length ? rest[0].x : l.items[0].x,
        items: rest,
        text: joinTextItems(rest),
        bold: rest.length > 0 && rest.every((i) => i.bold === true),
        option,
      });
    }
  }

  // ── segmentation ──
  const maxGap = linePitch(lines) * GAP_FACTOR;
  const imagesOf = (page: number) => doc.pages.find((p) => p.page === page)?.images.filter((im) => !logoSet.has(placementKey(im))) ?? [];
  const built: Building[] = [];
  let part: "general" | "bundesland" | null = null;
  let landIndex = -1;
  let current: Building | null = null;
  const landByName = [...LANDS].sort((a, b) => b.name.length - a.name.length);
  const landOfLine = (text: string) => landByName.find((l) => text === l.name || text.endsWith(` ${l.name}`));

  for (const line of lines) {
    if (line.text === "Teil I") {
      part = "general";
      current = null;
      continue;
    }
    if (line.text === "Teil II") {
      part = "bundesland";
      current = null;
      continue;
    }
    if (part === null) continue; // cover page and preface
    const heading = line.bold && !line.option ? HEADING.exec(line.text) : null;
    if (heading) {
      const n = Number(heading[1]);
      if (part === "general") {
        // Continuity between consecutive headings; completeness (1–300) is the structural check's job.
        const prev = built.length && built[built.length - 1].q.part === "general" ? built[built.length - 1].q.number : undefined;
        const want = prev === undefined ? n : prev + 1;
        if (n !== want) errors.push(`page ${line.page}: Aufgabe ${n} where Aufgabe ${want} of Teil I was expected`);
        current = start(generalId(n), "general", n, undefined, line);
      } else {
        if (landIndex < 0) {
          errors.push(`page ${line.page}: Aufgabe ${n} of Teil II before any Land heading`);
          continue;
        }
        const land = LANDS[landIndex];
        const last = built[built.length - 1];
        const want = (last?.q.part === "bundesland" && last.q.land === land.name ? last.q.number : 0) + 1;
        if (n !== want) errors.push(`page ${line.page}: Aufgabe ${n} where Aufgabe ${want} of ${land.name} was expected`);
        current = start(landQuestionId(land.code, n), "bundesland", n, land.name, line);
      }
      built.push(current);
      continue;
    }
    if (part === "bundesland" && line.bold && !line.option && (current === null || current.q.number === 10)) {
      const land = landOfLine(line.text);
      if (land) {
        const want = LANDS[landIndex + 1];
        if (!want || want.code !== land.code) errors.push(`page ${line.page}: Land section ${land.name} where ${want?.name ?? "no further Land"} was expected`);
        landIndex = LANDS.indexOf(land);
        current = null;
        continue;
      }
    }
    if (!current) continue;
    // F3: an option line always starts a new option, and the first text line after the heading starts
    // the question text (it defines the text column). Any other line continues the current option or the
    // question text only when it is within the line gap and in that text's column. An image printed
    // between two lines (a question image) does not count towards the gap.
    if (line.option) {
      current.optionLines.push([line.text]);
      current.optionX = line.x;
    } else if (current.optionLines.length === 0 && current.textLines.length === 0) {
      current.textLines.push(line.text);
      current.textX = line.x;
    } else {
      const inOption = current.optionLines.length > 0;
      const column = inOption ? current.optionX : current.textX;
      const gapOk = line.page !== current.prev.page || gapBelow(current.prev.y, line, imagesOf(line.page)) <= maxGap;
      const columnOk = column === undefined || Math.abs(line.x - column) <= COLUMN_TOLERANCE;
      if (!gapOk || !columnOk) {
        errors.push(
          `${current.q.id}: page ${line.page}: a line ${inOption ? "after an option" : "in the question text"} is ${!columnOk ? "outside the text column" : "beyond the line gap"} and cannot be assigned (stray line, not merged); the catalogue layout has changed`,
        );
        continue;
      }
      if (inOption) current.optionLines[current.optionLines.length - 1].push(line.text);
      else current.textLines.push(line.text);
    }
    current.prev = { page: line.page, y: line.y };
  }

  for (const b of built) {
    b.q.text = joinLines(b.textLines);
    b.q.options = b.optionLines.map((ls) => ({ text: joinLines(ls) }));
    if (b.q.options.length !== 4) errors.push(`${b.q.id}: ${b.q.options.length} options found, expected 4`);
    if (!b.q.text) errors.push(`${b.q.id}: no question text found`);
  }

  // ── images ──
  const perQuestion = new Map<string, ImagePlacement[]>();
  const pageOf = new Map<ImagePlacement, number>();
  for (const page of doc.pages) {
    const heads = built.filter((b) => b.page === page.page);
    for (const im of page.images) {
      if (logoSet.has(placementKey(im))) continue;
      const top = im.y + im.height;
      const owner = heads.filter((h) => h.y >= top - 1).sort((a, b) => a.y - b.y)[0];
      if (!owner) {
        errors.push(`page ${page.page}: an image above the first question heading of the page cannot be assigned`);
        continue;
      }
      perQuestion.set(owner.q.id, [...(perQuestion.get(owner.q.id) ?? []), im]);
      pageOf.set(im, page.page);
    }
  }

  const altFor = (im: ImagePlacement, page: number): string | undefined => {
    const tagged = im.alt !== undefined ? normalizeText(im.alt) : "";
    if (tagged) return tagged;
    const below = descriptions
      .filter((d) => d.page === page && d.y < im.y && d.x >= im.x - 2 && d.x <= im.x + im.width)
      .map((d) => ({ d, dist: im.y - d.y }));
    // A description belongs to the nearest picture above it.
    const own = below.filter(({ d }) => nearestImageAbove(d, doc, page, logoSet) === im).sort((a, b) => a.dist - b.dist)[0];
    return own ? own.d.text || undefined : undefined;
  };

  for (const b of built) {
    const ims = perQuestion.get(b.q.id) ?? [];
    if (ims.length === 0) continue;
    if (ims.length === 1) {
      const im = ims[0];
      const alt = altFor(im, pageOf.get(im)!);
      b.q.image = { key: b.q.id, ref: im.ref, page: pageOf.get(im)!, ...(alt ? { alt } : {}) };
      continue;
    }
    if (ims.length !== 4) {
      errors.push(`${b.q.id}: ${ims.length} images found, expected 1 (question image) or 4 (picture options)`);
      continue;
    }
    // Pair each picture with the "Bild n" label nearest below it.
    const paired = new Map<number, ImagePlacement>();
    let ok = true;
    for (const im of ims) {
      const page = pageOf.get(im)!;
      const label = labels
        .filter((l) => l.page === page && l.y < im.y && l.x >= im.x - 2 && l.x <= im.x + im.width)
        .sort((a, c) => im.y - a.y - (im.y - c.y))[0];
      if (!label || label.n < 1 || label.n > 4 || paired.has(label.n)) {
        ok = false;
        break;
      }
      paired.set(label.n, im);
    }
    if (!ok || paired.size !== 4) {
      errors.push(`${b.q.id}: the 4 pictures are not paired 1:1 with the labels Bild 1 to Bild 4`);
      continue;
    }
    if (b.q.options.length !== 4) continue; // already reported
    b.q.options.forEach((o, i) => {
      const im = paired.get(i + 1)!;
      const page = pageOf.get(im)!;
      const alt = altFor(im, page);
      o.image = { key: `${b.q.id}-${i + 1}`, ref: im.ref, page, ...(alt ? { alt } : {}) };
    });
  }

  return { questions: built.map((b) => b.q), errors };
}

/** Vertical gap between a line and the previous line above it, minus any image printed in between. */
function gapBelow(prevY: number, line: { y: number }, images: readonly ImagePlacement[]): number {
  const between = images.filter((im) => im.y + im.height <= prevY + LINE_TOLERANCE && im.y >= line.y - LINE_TOLERANCE);
  if (!between.length) return prevY - line.y;
  return Math.min(...between.map((im) => im.y)) - line.y;
}

function start(id: string, part: ParsedQuestion["part"], number: number, land: string | undefined, line: Line): Building {
  return {
    q: { id, part, number, ...(land ? { land } : {}), text: "", options: [] },
    page: line.page,
    y: line.y,
    textLines: [],
    optionLines: [],
    prev: { page: line.page, y: line.y },
  };
}

function nearestImageAbove(d: Description, doc: PdfDoc, page: number, logo: Set<string>): ImagePlacement | undefined {
  const p = doc.pages.find((x) => x.page === page);
  return p?.images
    .filter((im) => !logo.has(placementKey(im)) && im.y > d.y && d.x >= im.x - 2 && d.x <= im.x + im.width)
    .sort((a, b) => a.y - d.y - (b.y - d.y))[0];
}
