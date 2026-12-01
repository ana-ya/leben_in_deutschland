// NFR-34 word-for-word comparison (local only). Every question and option text of the dataset must
// occur verbatim (after normalisation) in the catalogue's page text stream, inside the window that
// starts at its question text — independent of the parser's segmentation. Output: counts, IDs and
// positions only, never the dataset or catalogue text.
import { OPTION_LETTERS } from "../images.ts";
import { normalizeText } from "../normalize.ts";

export type Position = "question" | (typeof OPTION_LETTERS)[number];

export interface ComparisonResult {
  questionsCompared: number;
  optionsCompared: number;
  mismatches: { id: string; position: Position }[];
}

export function compareWithCatalogue(
  questions: readonly { id: string; text: string; options: readonly { text: string }[] }[],
  catalogueText: string,
): ComparisonResult {
  const stream = normalizeText(catalogueText);
  const mismatches: ComparisonResult["mismatches"] = [];
  let cursor = 0;
  let optionsCompared = 0;
  const texts = questions.map((q) => normalizeText(q.text));
  questions.forEach((q, qi) => {
    const at = stream.indexOf(texts[qi], cursor);
    let start = cursor;
    if (at < 0 || !texts[qi]) mismatches.push({ id: q.id, position: "question" });
    else start = at + texts[qi].length;
    // The window ends where the next question's text starts (if found), else at the end of the stream.
    let end = stream.length;
    for (let k = qi + 1; k < questions.length; k++) {
      const next = texts[k] ? stream.indexOf(texts[k], start) : -1;
      if (next >= 0) {
        end = next;
        break;
      }
    }
    const window = stream.slice(start, end);
    q.options.forEach((o, i) => {
      optionsCompared++;
      const t = normalizeText(o.text);
      if (!t || !window.includes(t)) mismatches.push({ id: q.id, position: OPTION_LETTERS[i] ?? "D" });
    });
    if (at >= 0) cursor = start;
  });
  return { questionsCompared: questions.length, optionsCompared, mismatches };
}

/** Counts, IDs and positions only. Never says "pass" over 0 questions. */
export function formatComparison(r: ComparisonResult): string {
  const head = `word-for-word: ${r.questionsCompared} questions and ${r.optionsCompared} options compared, ${r.mismatches.length} mismatch${r.mismatches.length === 1 ? "" : "es"}`;
  if (r.questionsCompared === 0) return `${head} — nothing was compared (no questions); this is not a result`;
  if (!r.mismatches.length) return head;
  return [head, ...r.mismatches.map((m) => `  ${m.id} ${m.position === "question" ? "question text" : `option ${m.position}`}`)].join("\n");
}
