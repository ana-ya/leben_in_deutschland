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
 * The matching key (F8): normalizeText plus Unicode NFC, typographic quotes folded to ASCII quotes and
 * typographic dashes folded to "-". For answer matching and the NFR-34 comparison ONLY: stored
 * dataset text is never folded. scripts/content/guard.mjs carries an identical copy (parity test, F6).
 */
export function matchingKey(s: string): string {
  return normalizeText(
    s
      .normalize("NFC")
      .replace(/[„“”«»]/g, '"')
      .replace(/[‚‘’‹›]/g, "'")
      .replace(/[‐‑–—]/g, "-"),
  );
}

const CONJUNCTION = /^(?:und|oder|bzw\.|sowie)(?=\s|$)/;

/** F2: how a line ending in letter or digit + "-" joins the next line. */
function joinHyphenated(out: string, line: string): string {
  if (CONJUNCTION.test(line)) return `${out} ${line}`; // elliptical compound: "Bundes- und Landes…"
  if (/^[\p{Lu}\p{N}]/u.test(line)) return out + line; // hyphenated compound: "Baden-Württemberg"
  const word = /([\p{L}\p{N}]+)-$/u.exec(out)?.[1] ?? "";
  if (/^\p{N}+$/u.test(word) || /^\p{Lu}{2,}$/u.test(word)) return out + line; // "3-fache", "EU-weite"
  return out.slice(0, -1) + line; // line-break hyphen: "Synthe-" + "tische"
}

/**
 * Joins printed lines into one string. A line ending in letter or digit + "-" is joined per the F2 rule
 * (design D5): the hyphen and a space are kept before "und", "oder", "bzw.", "sowie"; the hyphen is kept
 * without a space before an upper-case letter or a digit, or after an all-caps abbreviation or a digit;
 * otherwise it is a line-break hyphen and is removed. Other lines are joined with a space.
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
    out = /[\p{L}\p{N}]-$/u.test(out) ? joinHyphenated(out, line) : `${out} ${line}`;
  }
  return out;
}
