import { normalizeText } from "../normalize.ts";
import type { TextItem } from "./pdf-types.ts";

/** Join x-ordered items on one printed line without inserting spaces inside split words (F9). */
export function joinTextItems(items: readonly TextItem[]): string {
  let text = "";
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const prev = items[i - 1];
    // Missing or invalid geometry keeps the legacy space join. Explicit whitespace in either
    // item already defines a word boundary, regardless of the geometric gap.
    const contiguous = prev && Number.isFinite(prev.width) && prev.width! > 0 &&
      Number.isFinite(prev.fontSize) && prev.fontSize! > 0 &&
      // Real catalogue measurements: inside-word 0.002 em, normal word gaps 0.227 em.
      // A conservative 0.1-em cutoff separates these without erasing real word boundaries.
      item.x - (prev.x + prev.width!) < prev.fontSize! * 0.1;
    text += (i > 0 && !contiguous ? " " : "") + item.str;
  }
  return normalizeText(text);
}
