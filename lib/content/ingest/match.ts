// Answer matching (design D5 step 5): after normalisation the marked text of the answer PDF must
// equal exactly 1 of the 4 catalogue options. Zero or several matches, or no answer entry, leave the
// question unmatched for a hand resolution (FR-89). Pure.
import { normalizeText } from "../normalize.ts";

export interface MatchResult {
  matched: { id: string; correct: 0 | 1 | 2 | 3 }[];
  unmatched: string[];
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
    const want = normalizeText(marked[0]);
    const hits = q.options.map((o, i) => (normalizeText(o.text) === want ? i : -1)).filter((i) => i >= 0);
    if (hits.length === 1 && hits[0] <= 3) matched.push({ id: q.id, correct: hits[0] as 0 | 1 | 2 | 3 });
    else unmatched.push(q.id);
  }
  return { matched, unmatched };
}
