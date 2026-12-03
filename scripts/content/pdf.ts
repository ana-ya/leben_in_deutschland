// The unpdf wrapper (ADR-0004 as amended, S1-7) — the ONLY module that imports unpdf. Local only;
// CI never runs it. Every document is opened with { isEvalSupported: false, fontExtraProperties:
// true }: without fontExtraProperties the font objects carry no PostScript name and bold cannot be
// detected. It returns the extracted-document contract (lib/content/ingest/pdf-types.ts): text items
// with position and a bold flag, and one entry per image-XObject placement with its page, position,
// pixels and, for a tagged PDF, the /Alt of the Figure that paints it. The header-logo exclusion and
// the image assignment live in the pure parser, where they are unit-tested.
import { readFile } from "node:fs/promises";
import { extractImages, getDocumentProxy, getResolvedPDFJS } from "unpdf";
import type { ImagePlacement, PdfDoc, PdfPage, Pixels, TextItem } from "../../lib/content/ingest/pdf-types.ts";

export const OPEN_OPTIONS = { isEvalSupported: false, fontExtraProperties: true } as const;

type Matrix = [number, number, number, number, number, number];
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];
const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

function unitSquareBounds(m: Matrix) {
  const xs = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]];
  const ys = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]];
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

interface StructNode {
  role?: string;
  alt?: string;
  type?: string;
  id?: string;
  children?: StructNode[];
}

/** mcid → /Alt of the Figure whose marked content it is. */
function figureAlts(tree: StructNode | null | undefined): Map<number, string> {
  const out = new Map<number, string>();
  const walk = (n: StructNode | undefined, alt: string | undefined) => {
    if (!n) return;
    const own = n.role === "Figure" && typeof n.alt === "string" ? n.alt : alt;
    if (n.type === "content" && typeof n.id === "string" && own !== undefined) {
      const m = /_mc(\d+)$/.exec(n.id);
      if (m) out.set(Number(m[1]), own);
    }
    for (const c of n.children ?? []) walk(c, own);
  };
  walk(tree ?? undefined, undefined);
  return out;
}

function toPixels(rgba: Uint8Array, width: number, height: number): Pixels {
  let opaque = true;
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] !== 255) {
      opaque = false;
      break;
    }
  }
  if (!opaque) return { width, height, channels: 4, data: rgba };
  const rgb = new Uint8Array(width * height * 3);
  for (let p = 0, q = 0; p < rgba.length; p += 4, q += 3) {
    rgb[q] = rgba[p];
    rgb[q + 1] = rgba[p + 1];
    rgb[q + 2] = rgba[p + 2];
  }
  return { width, height, channels: 3, data: rgb };
}

const near = (a: number, b: number) => Math.abs(a - b) < 1;

/** Extracts the text items and image placements of a PDF (counts and IDs only are ever logged). */
export async function extractPdf(file: string): Promise<PdfDoc> {
  const data = new Uint8Array(await readFile(file));
  const pdf = await getDocumentProxy(data, { ...OPEN_OPTIONS });
  const { OPS } = await getResolvedPDFJS();
  const pages: PdfPage[] = [];
  try {
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const ops = await page.getOperatorList(); // resolves the fonts into page.commonObjs

      // ── text ──
      const tc = await page.getTextContent();
      const items: TextItem[] = [];
      for (const raw of tc.items) {
        if (!("str" in raw)) continue;
        let bold: boolean | null = null;
        try {
          const font = page.commonObjs.get(raw.fontName) as { name?: unknown } | undefined;
          if (typeof font?.name === "string") bold = /bold/i.test(font.name);
        } catch {
          bold = null; // font object not resolved: reported by the answer parser, never read as "not bold"
        }
        items.push({
          str: raw.str,
          x: raw.transform[4],
          y: raw.transform[5],
          width: raw.width,
          fontSize: Math.hypot(raw.transform[2], raw.transform[3]),
          bold,
        });
      }

      // ── image placements from the operator list (CTM and marked-content tracking) ──
      let alts = new Map<number, string>();
      try {
        alts = figureAlts((await page.getStructTree()) as StructNode);
      } catch {
        alts = new Map(); // an untagged page has no structure tree
      }
      const placed: { key: string | null; x: number; y: number; width: number; height: number; alt?: string }[] = [];
      let ctm: Matrix = IDENTITY;
      const stack: Matrix[] = [];
      const marked: (number | null)[] = [];
      ops.fnArray.forEach((fn, i) => {
        const args = ops.argsArray[i] as unknown[];
        if (fn === OPS.save) stack.push(ctm);
        else if (fn === OPS.restore) ctm = stack.pop() ?? ctm;
        else if (fn === OPS.transform) ctm = multiply(ctm, args as Matrix);
        else if (fn === OPS.beginMarkedContentProps) marked.push(typeof args?.[1] === "number" ? (args[1] as number) : null);
        else if (fn === OPS.beginMarkedContent) marked.push(null);
        else if (fn === OPS.endMarkedContent) marked.pop();
        else if (fn === OPS.paintImageXObject || fn === OPS.paintInlineImageXObject || fn === OPS.paintImageMaskXObject) {
          const mcid = [...marked].reverse().find((m) => m !== null && alts.has(m));
          placed.push({
            key: fn === OPS.paintImageXObject && typeof args?.[0] === "string" ? (args[0] as string) : null,
            ...unitSquareBounds(ctm),
            ...(mcid !== undefined && mcid !== null ? { alt: alts.get(mcid) } : {}),
          });
        }
      });

      // ── pixels (unpdf decodes every image kind to RGBA) ──
      const images: ImagePlacement[] = [];
      const extracted = await extractImages(pdf, p);
      extracted.forEach((im, k) => {
        const match = placed.find((pl) => pl.key === im.key && near(pl.x, im.bounds.x) && near(pl.y, im.bounds.y) && near(pl.width, im.bounds.width) && near(pl.height, im.bounds.height));
        images.push({
          ref: im.key ?? `inline-${p}-${k}`,
          x: im.bounds.x,
          y: im.bounds.y,
          width: im.bounds.width,
          height: im.bounds.height,
          pixels: toPixels(im.data, im.width, im.height),
          ...(match?.alt !== undefined ? { alt: match.alt } : {}),
        });
      });
      pages.push({ page: p, items, images });
      page.cleanup();
    }
  } finally {
    await pdf.loadingTask.destroy();
  }
  return { pages };
}
