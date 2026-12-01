// Text normalisation shared by the parser, the matcher, the word-for-word comparison and the
// tests (design D1). Pure.

/** NBSP (and other no-break spaces) → space, soft hyphens removed, whitespace collapsed, trimmed. */
export function normalizeText(s: string): string {
  return s
    .replace(/­/g, "")
    .replace(/[   ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Joins printed lines into one string. Line-break hyphenation is undone: "Synthe-" + "tische" →
 * "Synthetische"; a hyphen before a capitalised continuation is a real hyphen and is kept:
 * "Baden-" + "Württemberg" → "Baden-Württemberg". Other lines are joined with a space.
 */
export function joinLines(lines: readonly string[]): string {
  let out = "";
  for (const raw of lines) {
    const line = normalizeText(raw);
    if (!line) continue;
    if (!out) {
      out = line;
      continue;
    }
    if (/\p{L}-$/u.test(out)) {
      out = /^\p{Ll}/u.test(line) ? out.slice(0, -1) + line : out + line;
    } else {
      out = `${out} ${line}`;
    }
  }
  return out;
}
