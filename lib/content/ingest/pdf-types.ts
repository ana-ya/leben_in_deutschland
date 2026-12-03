// The extracted-document contract between scripts/content/pdf.ts (unpdf, local only) and the pure
// parsers in this folder (ADR-0004 as amended). Coordinates are PDF user space: origin bottom-left,
// y grows upward; a text item's y is its baseline; an image's (x, y) is its bottom-left corner.

export interface TextItem {
  str: string;
  x: number;
  y: number;
  /** Advance width in PDF user-space points; optional for legacy synthetic inputs. */
  width?: number;
  /** Font size in PDF user-space points, derived from the text transform. */
  fontSize?: number;
  /** true/false from the font's PostScript name; null when the name is unresolvable. */
  bold: boolean | null;
}

export interface Pixels {
  width: number;
  height: number;
  /** 1 = grey, 3 = RGB, 4 = RGBA. */
  channels: 1 | 3 | 4;
  data: Uint8Array;
}

export interface ImagePlacement {
  /** The pdf.js object ID of the image XObject. */
  ref: string;
  x: number;
  y: number;
  width: number;
  height: number;
  pixels: Pixels;
  /** The /Alt text of the tagged-PDF Figure that paints this image, when the PDF carries one. */
  alt?: string;
}

export interface PdfPage {
  /** 1-based. */
  page: number;
  items: TextItem[];
  images: ImagePlacement[];
}

export interface PdfDoc {
  pages: PdfPage[];
}
