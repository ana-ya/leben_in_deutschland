// `npm run content:check` (NFR-32, NFR-34, FR-7, FR-82): the structural checks, the topic review
// checks and — for a generated dataset, locally only — the word-for-word comparison with the
// catalogue PDF. Writes the counts-only report (default docs/qa/content-check-report.md): check
// names, counts, pass/fail and IDs, never content text. Never reports "pass" over a missing dataset.
//
//   node scripts/content/check.ts [--report <path>]        dataset: CONTENT_DIR (default content/generated)
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { compareWithCatalogue } from "../../lib/content/ingest/compare.ts";
import { SOURCES_README } from "../../lib/content/ingest/messages.ts";
import type { PdfDoc } from "../../lib/content/ingest/pdf-types.ts";
import { SOURCES_DIR, parseSourcesReadme } from "../../lib/content/ingest/sources.ts";
import { ROOT_TOPIC_MAPPING, ROOT_TOPIC_REVIEW, readDatasetFiles, resolveContentDir } from "../../lib/content/loader.ts";
import { checkTopicReview, parseTopicReview } from "../../lib/content/topic-review.ts";
import type { CheckResult } from "../../lib/content/types.ts";
import { validateDataset } from "../../lib/content/validate.ts";

export type Extract = (file: string, kind: "catalogue" | "answers") => Promise<PdfDoc>;

export interface CheckOptions {
  root: string;
  contentDir: string;
  reportPath: string;
  sourcesDir?: string;
  readmePath?: string;
  extract?: Extract;
}

type WordForWord =
  | { status: "not applicable"; detail: string }
  | { status: "not run"; detail: string }
  | { status: "pass" | "fail"; detail: string; mismatches: string[] };

const MAX_IDS = 60;
const idsCell = (ids: string[]) => (ids.length > MAX_IDS ? `${ids.slice(0, MAX_IDS).join(", ")} (+${ids.length - MAX_IDS} more)` : ids.join(", "));
const cell = (s: string) => s.replace(/\|/g, "\\|");
const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e)).split("\n")[0];

function berlinNow(): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short" }).format(new Date());
}

async function wordForWord(opts: CheckOptions, questions: unknown): Promise<WordForWord> {
  const root = resolve(opts.root);
  const sourcesDir = resolve(opts.sourcesDir ?? join(root, SOURCES_DIR));
  const readmePath = resolve(opts.readmePath ?? join(sourcesDir, "README.md"));
  const pointer = `see the download step in ${SOURCES_README} and the README content setup`;
  let catalogueFile: string;
  let expectedSha: string;
  try {
    const spec = parseSourcesReadme(readFileSync(readmePath, "utf8"));
    catalogueFile = spec.catalogue.file;
    expectedSha = spec.catalogue.sha256;
  } catch (e) {
    return { status: "not run", detail: `the source record could not be read (${errorText(e)}); ${pointer}` };
  }
  const pdfPath = join(sourcesDir, catalogueFile);
  if (!existsSync(pdfPath)) return { status: "not run", detail: `catalogue PDF ${SOURCES_DIR}/${catalogueFile} is missing; ${pointer}` };
  const actual = createHash("sha256").update(readFileSync(pdfPath)).digest("hex");
  if (actual !== expectedSha) return { status: "not run", detail: `catalogue PDF ${catalogueFile} differs from the recorded SHA-256 (expected ${expectedSha}, actual ${actual}); ${pointer}` };
  if (!Array.isArray(questions)) return { status: "not run", detail: "questions.json is not readable" };
  let doc: PdfDoc;
  try {
    const extract: Extract = opts.extract ?? (async (file) => (await import("./pdf.ts")).extractPdf(file));
    doc = await extract(pdfPath, "catalogue");
  } catch (e) {
    return { status: "not run", detail: `the catalogue PDF could not be read (${errorText(e)})` };
  }
  const stream = doc.pages.map((p) => p.items.map((i) => i.str).join("\n")).join("\n");
  const qs = (questions as { id?: unknown; text?: unknown; options?: unknown }[]).map((q) => ({
    id: String(q.id),
    text: typeof q.text === "string" ? q.text : "",
    options: Array.isArray(q.options) ? q.options.map((o: { text?: unknown }) => ({ text: typeof o?.text === "string" ? o.text : "" })) : [],
  }));
  const r = compareWithCatalogue(qs, stream);
  const mismatches = r.mismatches.map((m) => `${m.id} ${m.position}`);
  const ok = r.questionsCompared > 0 && r.mismatches.length === 0;
  return {
    status: ok ? "pass" : "fail",
    detail: `${r.questionsCompared} questions and ${r.optionsCompared} options compared against the page text stream of ${catalogueFile}, ${r.mismatches.length} mismatches`,
    mismatches,
  };
}

export async function runCheck(opts: CheckOptions): Promise<{ exitCode: number; output: string }> {
  const root = resolve(opts.root);
  const dir = resolve(root, opts.contentDir);
  const show = (p: string) => {
    const r = relative(root, p);
    return r && !r.startsWith("..") ? r : `…/${basename(dirname(p))}/${basename(p)}`;
  };
  const reportPath = resolve(root, opts.reportPath);
  const writeReport = (md: string) => {
    mkdirSync(dirname(reportPath), { recursive: true });
    writeFileSync(reportPath, md);
  };
  const header = ["# Content check report", "", `Generated by \`npm run content:check\` on ${berlinNow()} (Europe/Berlin). Counts, IDs and results only; no content text (NFR-32).`, ""];

  const files = readDatasetFiles({ dir, root });
  if (!files.exists) {
    const msg = `Dataset missing: ${show(dir)} does not exist. Nothing was checked. Run \`npm run content:ingest\` first (see README.md, content setup).`;
    writeReport([...header, `- Dataset: ${show(dir)} — **missing**`, "", `Result: **FAILED** — the dataset is missing; 0 questions were checked.`, ""].join("\n"));
    return { exitCode: 1, output: msg };
  }

  const kind = (files.manifest as { kind?: unknown } | undefined)?.kind;
  const checks: CheckResult[] = [];
  if (files.unreadable.length) {
    checks.push({ name: "dataset files", expected: "manifest.json, questions.json, answers.json readable as JSON", actual: `${files.unreadable.length} missing or not JSON`, status: "fail", ids: files.unreadable });
  }
  const mappingName = files.mappingSource === "dataset" ? "topic-mapping.json (dataset)" : ROOT_TOPIC_MAPPING;
  const reviewName = files.mappingSource === "dataset" ? "topic-review.md (dataset)" : ROOT_TOPIC_REVIEW;
  if (files.mapping === undefined) {
    checks.push({ name: "topic mapping file", expected: `${ROOT_TOPIC_MAPPING} present (FR-7)`, actual: "missing", status: "fail", ids: [ROOT_TOPIC_MAPPING] });
  }
  const v = validateDataset(
    { manifest: files.manifest, questions: files.questions, answers: files.answers, mapping: files.mapping ?? null },
    { imageExists: (f) => existsSync(join(dir, f)) },
  );
  checks.push(...v.checks);
  if (files.review === undefined) {
    checks.push({ name: "topic review file", expected: `${reviewName} present (FR-82)`, actual: "missing", status: "fail", ids: [files.mappingSource === "dataset" ? "topic-review.md" : ROOT_TOPIC_REVIEW] });
  } else {
    const parsed = parseTopicReview(files.review);
    checks.push({ name: "topic review format", expected: "| ID | Proposed topic | Owner decision | rows only", actual: `${parsed.rows.length} rows, ${parsed.errors.length} format problems`, status: parsed.errors.length ? "fail" : "pass", ids: parsed.errors.length ? [reviewName] : [] });
    checks.push(...checkTopicReview(files.mapping ?? null, parsed.rows));
  }

  let wfw: WordForWord;
  if (kind === "fixture") wfw = { status: "not applicable", detail: "not applicable (fixture): the synthetic fixture has no catalogue to compare against" };
  else wfw = await wordForWord(opts, files.questions);

  const failed = checks.filter((c) => c.status === "fail");
  const wfwOk = wfw.status === "pass" || wfw.status === "not applicable";
  const exitCode = failed.length === 0 && wfwOk ? 0 : 1;

  const table = [
    "| Check | Expected | Actual | Result | IDs |",
    "|---|---|---|---|---|",
    ...checks.map((c) => `| ${cell(c.name)} | ${cell(c.expected)} | ${cell(c.actual)} | ${c.status} | ${cell(idsCell(c.ids))} |`),
  ];
  const wfwLine =
    wfw.status === "pass" || wfw.status === "fail"
      ? `| word-for-word (NFR-34) | every question and option text verbatim in the catalogue | ${cell(wfw.detail)} | ${wfw.status} | ${cell(idsCell(wfw.mismatches))} |`
      : `| word-for-word (NFR-34) | every question and option text verbatim in the catalogue | ${cell(wfw.detail)} | ${wfw.status} | |`;
  const summary =
    exitCode === 0
      ? `Result: all ${checks.length} structural and topic checks pass; word-for-word: ${wfw.status === "not applicable" ? "not applicable (fixture)" : "pass"}.`
      : `Result: **FAILED** — ${failed.length} of ${checks.length} checks fail${wfwOk ? "" : `; word-for-word: ${wfw.status}`}.`;
  writeReport(
    [
      ...header,
      `- Dataset: ${show(dir)} (kind: ${typeof kind === "string" ? kind : "unknown"})`,
      `- Topic files: ${mappingName}, ${reviewName}`,
      "",
      ...table,
      wfwLine,
      "",
      summary,
      "",
    ].join("\n"),
  );
  const output = [
    `content:check on ${show(dir)}: ${checks.length - failed.length} of ${checks.length} checks without problems${failed.length ? `, ${failed.length} failing: ${failed.map((c) => c.name).join("; ")}` : ""}.`,
    `word-for-word: ${wfw.status === "not applicable" ? wfw.detail : `${wfw.status} — ${wfw.detail}`}`,
    `Report: ${show(reportPath)}`,
  ].join("\n");
  return { exitCode, output };
}

function argValue(argv: string[], name: string): string | undefined {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(import.meta.dirname, "..", "..");
  const argv = process.argv.slice(2);
  const r = await runCheck({
    root,
    contentDir: resolveContentDir(),
    reportPath: argValue(argv, "--report") ?? "docs/qa/content-check-report.md",
  });
  (r.exitCode ? console.error : console.log)(r.output);
  process.exitCode = r.exitCode;
}
