// NFR-34 word-for-word comparison (local only). Every question and option text of the dataset must
// occur verbatim (after the matching normalisation, F8) in the catalogue's page text stream, inside the
// window that starts at its question text — independent of the parser's segmentation. Output: counts,
// IDs and positions only, never the dataset or catalogue text.
//
// F1: a hyphen at a line end of the catalogue stream is optional on both sides — the dataset may hold
// the word joined ("Antwort"), with the hyphen ("Ant-wort", "Baden-Württemberg") or, before a
// conjunction, with hyphen and space ("Bundes- und"). Any other difference still mismatches; a hyphen
// inside a printed line is never optional.
// CF-09: a text shorter than 3 characters (an option such as "7") matches only as a whole token, so
// "7" never matches inside "17".
import { OPTION_LETTERS } from "../images.ts";
import { matchingKey } from "../normalize.ts";

export type Position = "question" | (typeof OPTION_LETTERS)[number];

export interface ComparisonResult {
  questionsCompared: number;
  optionsCompared: number;
  mismatches: { id: string; position: Position }[];
}

/** Stands for "hyphen + line break" in the stream: matches a dataset hyphen, a hyphen + space, or nothing. */
const SOFT = "\u0001";
const LINE_END_HYPHEN = /([\p{L}\p{N}])[-\u2010\u2011][ \t]*\r?\n\s*/gu;
const escape = (c: string) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SHORT_TOKEN = 3;

/** The catalogue stream with every line-end hyphen replaced by the SOFT marker, then the matching key. */
export function comparisonStream(catalogueText: string): string {
  return matchingKey(catalogueText.replace(LINE_END_HYPHEN, `$1${SOFT}`));
}

/** A global pattern that finds `text` in a comparison stream under the F1 and CF-09 rules. */
function pattern(text: string): RegExp {
  const chars = [...text];
  let src = "";
  chars.forEach((c, i) => {
    if (i > 0) src += `${SOFT}?`;
    if (c === "-") src += chars[i + 1] === " " ? `(?:-|${SOFT}(?=\\S))` : `(?:-|${SOFT})`;
    else if (c === " " && chars[i - 1] === "-") src += " ?";
    else src += escape(c);
  });
  if (chars.length < SHORT_TOKEN) src = `(?<![\\p{L}\\p{N}])${src}(?![\\p{L}\\p{N}])`;
  return new RegExp(src, "gu");
}

function find(stream: string, text: string, from: number, to = stream.length): { at: number; end: number } | null {
  if (!text) return null;
  const re = pattern(text);
  re.lastIndex = from;
  const m = re.exec(stream);
  if (!m || m.index + m[0].length > to) return null;
  return { at: m.index, end: m.index + m[0].length };
}

export function compareWithCatalogue(
  questions: readonly { id: string; text: string; options: readonly { text: string }[] }[],
  catalogueText: string,
): ComparisonResult {
  const stream = comparisonStream(catalogueText);
  const mismatches: ComparisonResult["mismatches"] = [];
  let cursor = 0;
  let optionsCompared = 0;
  const texts = questions.map((q) => matchingKey(q.text));
  questions.forEach((q, qi) => {
    const hit = find(stream, texts[qi], cursor);
    let start = cursor;
    if (!hit) mismatches.push({ id: q.id, position: "question" });
    else start = hit.end;
    // The window ends where the next question's text starts (if found), else at the end of the stream.
    let end = stream.length;
    for (let k = qi + 1; k < questions.length; k++) {
      const next = find(stream, texts[k], start);
      if (next) {
        end = next.at;
        break;
      }
    }
    q.options.forEach((o, i) => {
      optionsCompared++;
      if (!find(stream, matchingKey(o.text), start, end)) mismatches.push({ id: q.id, position: OPTION_LETTERS[i] ?? "D" });
    });
    if (hit) cursor = start;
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
