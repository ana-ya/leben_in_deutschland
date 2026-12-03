// Hand resolutions (FR-89, OD-5): content/local/answer-resolutions.json resolves the answer-key
// entries that did not match automatically (letters A–D) and the image text alternatives the parser
// could not take from the catalogue. Pure. Messages name IDs and image keys only, never text.
import { OPTION_LETTERS } from "../images.ts";
import { answerResolutionsSchema } from "../schema.ts";

export interface ResolutionInput {
  automatic: readonly { id: string; correct: number }[];
  unmatched: readonly string[];
  images: readonly { key: string; alt?: string }[];
}

export interface ResolutionResult {
  answers: { id: string; correct: number }[];
  images: { key: string; alt: string }[];
  unresolvedAnswers: string[];
  unresolvedImages: string[];
  errors: string[];
  notices: string[];
  /** How many answers and descriptions came from the file (for the counts-only summary). */
  handAnswers: number;
  handDescriptions: number;
}

function issuePath(path: readonly PropertyKey[]): string {
  return path.reduce<string>((acc, p) => (typeof p === "number" ? `${acc}[${p}]` : acc ? `${acc}.${String(p)}` : String(p)), "") || "(file)";
}

export function applyResolutions(input: ResolutionInput, file: unknown | null): ResolutionResult {
  const errors: string[] = [];
  const notices: string[] = [];
  let resolutions: { id: string; correct: string }[] = [];
  let descriptions: { image: string; alt: string }[] = [];

  if (file !== null) {
    const parsed = answerResolutionsSchema.safeParse(file);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const where = issuePath(issue.path);
        const hint = where.endsWith(".correct") ? " (must be one of A, B, C, D)" : "";
        // Zod's unrecognized_keys message embeds arbitrary input property names (possibly content).
        const message = issue.code === "unrecognized_keys" ? "unexpected field(s); use only the documented fields"
          : issue.code === "invalid_value" || issue.code === "invalid_format" ? "invalid value" : issue.message;
        errors.push(`${where}: ${message}${hint}`);
      }
    } else {
      resolutions = parsed.data.resolutions;
      descriptions = parsed.data.imageDescriptions;
    }
  }

  // ── answers ──
  const automatic = new Map(input.automatic.map((a) => [a.id, a.correct]));
  const unmatched = new Set(input.unmatched);
  const resolved = new Map<string, number>();
  for (const r of resolutions) {
    const index = OPTION_LETTERS.indexOf(r.correct as (typeof OPTION_LETTERS)[number]);
    if (resolved.has(r.id)) {
      errors.push(`${r.id}: resolved more than once`);
      continue;
    }
    if (unmatched.has(r.id)) resolved.set(r.id, index);
    else if (automatic.has(r.id)) {
      if (automatic.get(r.id) === index) notices.push(`${r.id}: the resolution agrees with the automatic match (it can be removed)`);
      else errors.push(`${r.id}: the resolution (${r.correct}) contradicts the automatic match (${OPTION_LETTERS[automatic.get(r.id)!]}); check it in the BAMF Online-Testcenter`);
    } else errors.push(`${r.id}: unknown question ID`);
  }
  const answers = [...input.automatic.map((a) => ({ id: a.id, correct: a.correct })), ...[...resolved].map(([id, correct]) => ({ id, correct }))];
  const unresolvedAnswers = input.unmatched.filter((id) => !resolved.has(id));

  // ── image descriptions ──
  const known = new Map(input.images.map((i) => [i.key, i.alt]));
  const hand = new Map<string, string>();
  for (const d of descriptions) {
    if (!known.has(d.image)) {
      errors.push(`imageDescriptions: ${d.image} is not an image of the catalogue`);
      continue;
    }
    if (hand.has(d.image)) {
      errors.push(`imageDescriptions: ${d.image} is described more than once`);
      continue;
    }
    if (d.alt.trim() === "") {
      errors.push(`imageDescriptions: ${d.image} has an empty description`);
      continue;
    }
    if (known.get(d.image)?.trim()) {
      // CF-06: the hand file never silently overrides the catalogue (consistent with OD-5).
      errors.push(`imageDescriptions: ${d.image} already has a description from the catalogue; remove the hand description`);
      continue;
    }
    hand.set(d.image, d.alt.trim());
  }
  const images: { key: string; alt: string }[] = [];
  const unresolvedImages: string[] = [];
  let handDescriptions = 0;
  for (const img of input.images) {
    const h = hand.get(img.key);
    const extracted = img.alt?.trim();
    if (h) {
      images.push({ key: img.key, alt: h });
      handDescriptions++;
    } else if (extracted) images.push({ key: img.key, alt: extracted });
    else unresolvedImages.push(img.key);
  }

  return { answers, images, unresolvedAnswers, unresolvedImages, errors, notices, handAnswers: resolved.size, handDescriptions };
}
