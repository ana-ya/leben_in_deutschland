// Answer PDF parser (FR-83, FR-3; ADR-0004 amendment item 1). The third-party answer PDF is two
// columns; each question starts with a bold number in the left margin of its column, each option
// with an empty marker item in the option column; the correct option is printed in bold. The
// questions follow catalogue order: Teil I numbered 1–300, then each Land (catalogue order)
// numbered 1–10 or 301–310, so the ID follows from the number sequence. Pure; errors carry IDs and pages only.
import { LANDS, generalId, landQuestionId } from "../lands.ts";
import { joinLines } from "../normalize.ts";
import type { PdfDoc, TextItem } from "./pdf-types.ts";

/** Column geometry (spike-evidence.txt): the right column is the left one shifted by 271 pt. */
export const ANSWER_GEOMETRY = {
  columnSplit: 290,
  columnShift: 271,
  numberMaxX: 45,
  optionMinX: 65,
  optionMaxX: 80,
} as const;

export interface AnswerEntry {
  id: string;
  /** The texts of the bold options (normally exactly 1). */
  marked: string[];
}

interface Opt {
  lines: string[];
  bold: boolean;
}

interface Line {
  col: number;
  y: number;
  items: (TextItem & { cx: number })[];
}

function linesOf(items: readonly TextItem[]): Line[] {
  const G = ANSWER_GEOMETRY;
  const lines: Line[] = [];
  for (const it of items) {
    const col = it.x >= G.columnSplit ? 1 : 0;
    const cx = col ? it.x - G.columnShift : it.x;
    const line = lines.find((l) => l.col === col && Math.abs(l.y - it.y) <= 1.5);
    if (line) line.items.push({ ...it, cx });
    else lines.push({ col, y: it.y, items: [{ ...it, cx }] });
  }
  for (const l of lines) l.items.sort((a, b) => a.cx - b.cx); // stable: empty markers keep their place
  return lines.sort((a, b) => a.col - b.col || b.y - a.y);
}

export function parseAnswers(doc: PdfDoc): { entries: AnswerEntry[]; errors: string[] } {
  const G = ANSWER_GEOMETRY;
  const nonEmpty = doc.pages.flatMap((p) => p.items).filter((i) => i.str.trim() !== "");
  if (nonEmpty.length === 0) return { entries: [], errors: ["the answer PDF has no text"] };
  if (nonEmpty.every((i) => i.bold === null)) {
    return {
      entries: [],
      errors: ["no font name is resolvable, so bold (the marked answer) cannot be detected: open the document with `fontExtraProperties: true` (ADR-0004 amendment)"],
    };
  }

  const errors: string[] = [];
  const entries: AnswerEntry[] = [];
  let landIndex = -1; // -1 = Teil I
  let expected = 1;
  let current: { id: string; options: Opt[] } | null = null;
  let option: Opt | null = null;
  let pendingOption = false;

  const finish = () => {
    if (!current) return;
    entries.push({ id: current.id, marked: current.options.filter((o) => o.bold).map((o) => joinLines(o.lines)) });
    current = null;
    option = null;
    pendingOption = false;
  };

  for (const page of doc.pages) {
    for (const line of linesOf(page.items)) {
      for (const it of line.items) {
        const s = it.str.trim();
        if (it.str === "") {
          if (it.cx >= G.optionMinX && it.cx <= G.optionMaxX) pendingOption = true;
          continue;
        }
        if (!s) continue;
        if (it.bold === null) {
          errors.push(`page ${page.page}: a text item has no resolvable font name; bold cannot be decided`);
          continue;
        }
        if (it.cx < G.numberMaxX && it.bold && /^\d{1,3}$/.test(s)) {
          // Land questions are printed either 1–10 or 301–310 (the real answer PDF continues the
          // general numbering); a number that falls back to 1 (or 301) starts the next Land section.
          const printed = Number(s);
          const n = printed > 300 ? printed - 300 : printed;
          finish();
          if (n === 1 && entries.length > 0) {
            landIndex++;
            expected = 1;
          }
          if (n !== expected) {
            errors.push(`page ${page.page}: question number ${printed} where ${landIndex < 0 ? expected : expected + 300} was expected`);
            expected = n;
          }
          if (landIndex >= LANDS.length) {
            errors.push(`page ${page.page}: more Land sections than the 16 Länder`);
            continue;
          }
          const id = landIndex < 0 ? generalId(n) : landQuestionId(LANDS[landIndex].code, n);
          current = { id, options: [] };
          expected = n + 1;
          continue;
        }
        if (!current) continue;
        const cq = current as { id: string; options: Opt[] };
        if (it.cx >= G.optionMinX && it.cx <= G.optionMaxX) {
          if (pendingOption) {
            option = { lines: [it.str], bold: it.bold === true };
            cq.options.push(option);
            pendingOption = false;
          } else if (option) option.lines.push(it.str);
          continue;
        }
        if (it.cx < G.numberMaxX) {
          // Left of the question text: a page header or footer; the question ends here.
          finish();
        }
      }
    }
  }
  finish();
  return { entries, errors };
}
