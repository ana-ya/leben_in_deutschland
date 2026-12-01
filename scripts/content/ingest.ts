// `npm run content:ingest` (local only, FR-83, FR-84, FR-89; design D5). In order:
//   verify sources (hash + Stand) → extract (unpdf) → parse → match → hand resolutions →
//   assemble + validate → atomic write through content/local/.staging/ → print counts only.
// Every failure happens before the rename, so content/generated/ is never half-written and a
// previous dataset stays intact. Output: counts, IDs, paths and hashes — never content text.
//
//   node scripts/content/ingest.ts [--sources <dir>] [--readme <path>]
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { EXPECTED_COUNTS, imageFile } from "../../lib/content/images.ts";
import {
  RESOLUTIONS_PATH,
  datasetInvalidMessage,
  extractionFailedMessage,
  parseErrorsMessage,
  resolutionErrorsMessage,
  sourcesReadmeMessage,
  standMismatchMessage,
  unresolvedAnswersMessage,
  unresolvedImagesMessage,
  writeFailedMessage,
} from "../../lib/content/ingest/messages.ts";
import { matchAnswers } from "../../lib/content/ingest/match.ts";
import { parseAnswers } from "../../lib/content/ingest/parse-answers.ts";
import { parseCatalogue } from "../../lib/content/ingest/parse-catalogue.ts";
import type { ParsedImage } from "../../lib/content/ingest/parse-catalogue.ts";
import type { ImagePlacement, PdfDoc } from "../../lib/content/ingest/pdf-types.ts";
import { applyResolutions } from "../../lib/content/ingest/resolutions.ts";
import { SOURCES_DIR, checkStand, parseSourcesReadme, verifySources } from "../../lib/content/ingest/sources.ts";
import type { SourceSpec } from "../../lib/content/ingest/sources.ts";
import type { Answer, Manifest, Question } from "../../lib/content/types.ts";
import { validateDataset } from "../../lib/content/validate.ts";
import { encodePng } from "./png.ts";

export type Extract = (file: string, kind: "catalogue" | "answers") => Promise<PdfDoc>;

export interface IngestOptions {
  /** Repo root: writes <root>/content/generated (via <root>/content/local/.staging), reads the resolutions. */
  root: string;
  /** Default <root>/docs/input/sources. */
  sourcesDir?: string;
  /** Default <sourcesDir>/README.md. */
  readmePath?: string;
  extract: Extract;
}

export interface CliResult {
  exitCode: number;
  output: string;
}

const sha256File = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");
const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e)).split("\n")[0];

export async function runIngest(opts: IngestOptions): Promise<CliResult> {
  const root = resolve(opts.root);
  const sourcesDir = resolve(opts.sourcesDir ?? join(root, SOURCES_DIR));
  const readmePath = resolve(opts.readmePath ?? join(sourcesDir, "README.md"));
  const out: string[] = [];
  const fail = (...lines: string[]): CliResult => ({ exitCode: 1, output: [...out, ...lines].join("\n") });
  const rel = (p: string) => (relative(root, p).startsWith("..") ? p : relative(root, p) || ".");

  // 1. Sources: README record, existence, SHA-256 (FR-84). Nothing is extracted before this passes.
  let spec: SourceSpec;
  try {
    spec = parseSourcesReadme(readFileSync(readmePath, "utf8"));
  } catch (e) {
    return fail(sourcesReadmeMessage({ readmePath: rel(readmePath), reason: errorText(e) }));
  }
  const verified = verifySources(spec, (file) => {
    const p = join(sourcesDir, file);
    return existsSync(p) ? { sha256: sha256File(p) } : null;
  });
  if (!verified.ok) return fail(...verified.messages);
  out.push(`Sources verified: ${spec.catalogue.file}, ${spec.answers.file} (SHA-256 match).`);

  // 2. Extraction (unpdf, ADR-0004).
  const cataloguePath = join(sourcesDir, spec.catalogue.file);
  const answersPath = join(sourcesDir, spec.answers.file);
  let catalogue: PdfDoc;
  let answersDoc: PdfDoc;
  try {
    catalogue = await opts.extract(cataloguePath, "catalogue");
  } catch (e) {
    return fail(extractionFailedMessage({ file: spec.catalogue.file, cause: errorText(e) }));
  }
  const catalogueText = catalogue.pages.map((p) => p.items.map((i) => i.str).join(" ")).join("\n");
  if (!checkStand(catalogueText)) {
    return fail(standMismatchMessage({ file: spec.catalogue.file, targetPath: `${SOURCES_DIR}/${spec.catalogue.file}`, obtainFrom: spec.catalogue.url }));
  }
  try {
    answersDoc = await opts.extract(answersPath, "answers");
  } catch (e) {
    return fail(extractionFailedMessage({ file: spec.answers.file, cause: errorText(e) }));
  }

  // 3. Parse.
  const parsed = parseCatalogue(catalogue);
  if (parsed.errors.length) return fail(parseErrorsMessage({ file: spec.catalogue.file, errors: parsed.errors }));
  const answerEntries = parseAnswers(answersDoc);
  if (answerEntries.errors.length) return fail(parseErrorsMessage({ file: spec.answers.file, errors: answerEntries.errors }));

  // 4. Match.
  const match = matchAnswers(parsed.questions, answerEntries.entries);

  // 5. Hand resolutions (FR-89).
  const resolutionsFile = join(root, RESOLUTIONS_PATH);
  let file: unknown | null = null;
  if (existsSync(resolutionsFile)) {
    try {
      file = JSON.parse(readFileSync(resolutionsFile, "utf8"));
    } catch (e) {
      return fail(resolutionErrorsMessage({ errors: [`not valid JSON (${errorText(e)})`], resolutionsPath: RESOLUTIONS_PATH }));
    }
  }
  const parsedImages: ParsedImage[] = parsed.questions.flatMap((q) => [...(q.image ? [q.image] : []), ...q.options.flatMap((o) => (o.image ? [o.image] : []))]);
  const resolved = applyResolutions(
    { automatic: match.matched, unmatched: match.unmatched, images: parsedImages.map((i) => ({ key: i.key, alt: i.alt })) },
    file,
  );
  if (resolved.errors.length) return fail(resolutionErrorsMessage({ errors: resolved.errors, resolutionsPath: RESOLUTIONS_PATH }));
  const blockers: string[] = [];
  if (resolved.unresolvedAnswers.length) blockers.push(unresolvedAnswersMessage({ ids: resolved.unresolvedAnswers, resolutionsPath: RESOLUTIONS_PATH }));
  if (resolved.unresolvedImages.length) blockers.push(unresolvedImagesMessage({ keys: resolved.unresolvedImages, resolutionsPath: RESOLUTIONS_PATH }));
  if (blockers.length) return fail(...blockers);
  for (const n of resolved.notices) out.push(`notice: ${n}`);

  // 6. Assemble.
  const altOf = new Map(resolved.images.map((i) => [i.key, i.alt]));
  const questions: Question[] = parsed.questions.map((q) => ({
    id: q.id,
    part: q.part,
    number: q.number,
    ...(q.land ? { land: q.land } : {}),
    text: q.text,
    options: q.options.map((o) => (o.image ? { text: o.text, image: { file: imageFile(o.image.key), alt: altOf.get(o.image.key)! } } : { text: o.text })),
    ...(q.image ? { image: { file: imageFile(q.image.key), alt: altOf.get(q.image.key)! } } : {}),
  }));
  const correctOf = new Map(resolved.answers.map((a) => [a.id, a.correct]));
  const answers: Answer[] = parsed.questions.map((q) => ({ id: q.id, correct: correctOf.get(q.id)! }));
  const manifest: Manifest = { schemaVersion: 1, kind: "generated", catalogueStand: "07.05.2025", counts: { ...EXPECTED_COUNTS } };

  // 7. Stage, validate (dataset-intrinsic checks), then swap atomically.
  const staging = join(root, "content", "local", ".staging");
  const target = join(root, "content", "generated");
  const previous = join(root, "content", "local", ".previous");
  try {
    rmSync(staging, { recursive: true, force: true });
    mkdirSync(join(staging, "images"), { recursive: true });
    const placementOf = (img: ParsedImage): ImagePlacement | undefined =>
      catalogue.pages.find((p) => p.page === img.page)?.images.find((im) => im.ref === img.ref);
    for (const img of parsedImages) {
      const placement = placementOf(img);
      if (!placement) throw new Error(`image ${img.key}: its placement was not found in the extracted catalogue`);
      writeFileSync(join(staging, imageFile(img.key)), encodePng(placement.pixels));
    }
    const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;
    writeFileSync(join(staging, "manifest.json"), json(manifest));
    writeFileSync(join(staging, "questions.json"), json(questions));
    writeFileSync(join(staging, "answers.json"), json(answers));
  } catch (e) {
    rmSync(staging, { recursive: true, force: true });
    return fail(writeFailedMessage({ target: rel(staging), cause: errorText(e) }));
  }
  const v = validateDataset({ manifest, questions, answers }, { imageExists: (f) => existsSync(join(staging, f)) });
  if (!v.ok) {
    rmSync(staging, { recursive: true, force: true });
    return fail(datasetInvalidMessage({ failures: v.checks.filter((c) => c.status === "fail") }));
  }
  try {
    rmSync(previous, { recursive: true, force: true });
    mkdirSync(dirname(target), { recursive: true });
    if (existsSync(target)) renameSync(target, previous);
    try {
      renameSync(staging, target);
    } catch (e) {
      if (existsSync(previous) && !existsSync(target)) renameSync(previous, target); // restore the old dataset
      throw e;
    }
    rmSync(previous, { recursive: true, force: true });
  } catch (e) {
    rmSync(staging, { recursive: true, force: true });
    return fail(writeFailedMessage({ target: rel(target), cause: errorText(e) }));
  }

  // 8. Counts only.
  const questionImages = questions.filter((q) => q.image).length;
  const pictureQuestions = questions.filter((q) => q.options.some((o) => o.image)).length;
  const fromCatalogue = resolved.images.length - resolved.handDescriptions;
  out.push(
    `Dataset written to ${rel(target)}:`,
    `  questions: ${questions.length} (general ${questions.filter((q) => q.part === "general").length}, Bundesland 16 × 10 = ${questions.filter((q) => q.part === "bundesland").length})`,
    `  image questions: ${questionImages + pictureQuestions} (question images ${questionImages}, picture-option questions ${pictureQuestions})`,
    `  image files: ${parsedImages.length}`,
    `  image descriptions: ${fromCatalogue} from the catalogue + ${resolved.handDescriptions} by hand = ${resolved.images.length}`,
    `  answers: ${match.matched.length} matched automatically + ${resolved.handAnswers} by hand = ${answers.length}`,
  );
  return { exitCode: 0, output: out.join("\n") };
}

function argValue(argv: string[], name: string): string | undefined {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(import.meta.dirname, "..", "..");
  const argv = process.argv.slice(2);
  const sources = argValue(argv, "--sources");
  const readme = argValue(argv, "--readme");
  const { extractPdf } = await import("./pdf.ts");
  const r = await runIngest({
    root,
    sourcesDir: sources ? resolve(sources) : undefined,
    // With --sources and no --readme, the committed record stays the single record of truth.
    readmePath: readme ? resolve(readme) : join(root, SOURCES_DIR, "README.md"),
    extract: (file) => extractPdf(file),
  });
  (r.exitCode ? console.error : console.log)(r.output);
  process.exitCode = r.exitCode;
}
