// Answer matching (design D5 step 5 and "Parser and matching rules (review round 1)"). After the
// matching normalisation (F8) the marked text of the answer PDF must equal exactly 1 of the 4
// catalogue options. Only when no option equals it, the numeric-answer rule (S1-14) may select one.
// Zero or several matches, or no answer entry, leave the question unmatched for a hand resolution
// (FR-89). Pure.
import { matchingKey } from "../normalize.ts";

export interface MatchResult {
  matched: { id: string; correct: 0 | 1 | 2 | 3 }[];
  unmatched: string[];
}

/**
 * The numeric-answer rule (S1-14, CF-02): selects option k when every option is exactly one ASCII digit,
 * the marked text (trailing whitespace removed) ends in a digit run of length exactly 1, and that digit
 * equals exactly one option. Anything else → -1 (no tie-break, no guessing).
 */
export function numericAnswerIndex(optionKeys: readonly string[], markedKey: string): number {
  if (optionKeys.length !== 4 || !optionKeys.every((o) => /^[0-9]$/.test(o))) return -1;
  const run = /(?:^|[^0-9])([0-9]+)$/.exec(markedKey.trimEnd())?.[1];
  if (!run || run.length !== 1) return -1;
  const hits = optionKeys.map((o, i) => (o === run ? i : -1)).filter((i) => i >= 0);
  return hits.length === 1 ? hits[0] : -1;
}

export function matchAnswers(
  questions: readonly { id: string; options: readonly { text: string }[] }[],
  answers: readonly { id: string; marked: readonly string[] }[],
): MatchResult {
  const byId = new Map<string, readonly string[]>();
  for (const a of answers) byId.set(a.id, a.marked);
  const matched: MatchResult["matched"] = [];
  const unmatched: string[] = [];
  for (const q of questions) {
    const marked = byId.get(q.id);
    if (!marked || marked.length !== 1) {
      unmatched.push(q.id);
      continue;
    }
    const want = matchingKey(marked[0]);
    const keys = q.options.map((o) => matchingKey(o.text));
    const hits = keys.map((k, i) => (k === want ? i : -1)).filter((i) => i >= 0);
    let index = -1;
    if (hits.length === 1) index = hits[0];
    else if (hits.length === 0) index = numericAnswerIndex(keys, want);
    if (index >= 0 && index <= 3) matched.push({ id: q.id, correct: index as 0 | 1 | 2 | 3 });
    else unmatched.push(q.id);
  }
  return { matched, unmatched };
}
