// The ONLY reader of the content dataset (NFR-37): the directory set by CONTENT_DIR (default
// content/generated) and the topic mapping. If <dir>/topic-mapping.json exists it is used (the
// synthetic fixture carries its own, OD-2); otherwise the committed content/topic-mapping.json.
// Never throws on content problems: missing → "missing", anything invalid → "incomplete" with the
// failed checks and their IDs (FR-86 precondition). Programmer errors still throw.
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { answersSchema, manifestSchema, questionSchema, topicMappingSchema } from "./schema.ts";
import { BUNDESLAND_TOPIC } from "./topics.ts";
import type { TopicKey } from "./topics.ts";
import type { CheckResult, Dataset, LoadedQuestion } from "./types.ts";
import { validateDataset } from "./validate.ts";

export const DEFAULT_CONTENT_DIR = "content/generated";
export const ROOT_TOPIC_MAPPING = "content/topic-mapping.json";
export const ROOT_TOPIC_REVIEW = "content/topic-review.md";

/** The dataset directory: CONTENT_DIR when set, else content/generated (relative to the cwd). */
export function resolveContentDir(env: Record<string, string | undefined> = process.env): string {
  const v = env.CONTENT_DIR?.trim();
  return v ? v : DEFAULT_CONTENT_DIR;
}

export type LoadResult =
  | { status: "ok"; dir: string; dataset: Dataset }
  | { status: "missing"; dir: string }
  | { status: "incomplete"; dir: string; failures: CheckResult[] };

/** Raw dataset files, read without interpretation. A value is undefined when its file is absent or not JSON. */
export interface DatasetFiles {
  dir: string;
  exists: boolean;
  manifest: unknown;
  questions: unknown;
  answers: unknown;
  /** undefined when no mapping file exists at either location. */
  mapping: unknown;
  /** Where the mapping was looked up and found (or would be): the dataset's own or the root file. */
  mappingPath: string;
  mappingSource: "dataset" | "root";
  /** The review file that belongs to the mapping (same folder); undefined when absent. */
  review: string | undefined;
  reviewPath: string;
  /** Files that are missing or not valid JSON, by name. */
  unreadable: string[];
}

function readJson(path: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(readFileSync(path, "utf8")) };
  } catch {
    return { ok: false };
  }
}

function isDir(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

/** Reads the dataset files of `dir` (and the topic files) without validating them. Never throws on content. */
export function readDatasetFiles(opts: { dir?: string; root?: string } = {}): DatasetFiles {
  const root = resolve(opts.root ?? process.cwd());
  const dir = resolve(root, opts.dir ?? resolveContentDir());
  const unreadable: string[] = [];
  const exists = isDir(dir);
  const read = (name: string): unknown => {
    if (!exists) return undefined;
    const r = readJson(join(dir, name));
    if (!r.ok) {
      unreadable.push(name);
      return undefined;
    }
    return r.value;
  };
  const manifest = read("manifest.json");
  const questions = read("questions.json");
  const answers = read("answers.json");

  const own = join(dir, "topic-mapping.json");
  const mappingSource: DatasetFiles["mappingSource"] = exists && existsSync(own) ? "dataset" : "root";
  const mappingPath = mappingSource === "dataset" ? own : join(root, ROOT_TOPIC_MAPPING);
  const reviewPath = mappingSource === "dataset" ? join(dir, "topic-review.md") : join(root, ROOT_TOPIC_REVIEW);
  let mapping: unknown = undefined;
  if (existsSync(mappingPath)) {
    const r = readJson(mappingPath);
    if (r.ok) mapping = r.value;
    else {
      unreadable.push(mappingSource === "dataset" ? "topic-mapping.json" : ROOT_TOPIC_MAPPING);
      mapping = null; // present but not JSON: the topic checks fail instead of being skipped
    }
  }
  let review: string | undefined;
  try {
    review = readFileSync(reviewPath, "utf8");
  } catch {
    review = undefined;
  }
  return { dir, exists, manifest, questions, answers, mapping, mappingPath, mappingSource, review, reviewPath, unreadable };
}

/** Loads and validates the dataset. `dir` overrides CONTENT_DIR; `root` (default cwd) locates content/topic-mapping.json. */
export async function loadContent(opts: { dir?: string; root?: string } = {}): Promise<LoadResult> {
  const files = readDatasetFiles(opts);
  if (!files.exists) return { status: "missing", dir: files.dir };

  const checks: CheckResult[] = [];
  if (files.unreadable.length) {
    checks.push({ name: "dataset files", expected: "manifest.json, questions.json, answers.json and the topic mapping readable as JSON", actual: `${files.unreadable.length} missing or not JSON`, status: "fail", ids: files.unreadable });
  }
  if (files.mapping === undefined) {
    checks.push({ name: "topic mapping file", expected: `${ROOT_TOPIC_MAPPING} (or topic-mapping.json in the dataset)`, actual: "missing", status: "fail", ids: [ROOT_TOPIC_MAPPING] });
  }
  const v = validateDataset(
    { manifest: files.manifest, questions: files.questions, answers: files.answers, mapping: files.mapping ?? null },
    { imageExists: (file) => existsSync(join(files.dir, file)) },
  );
  const failures = [...checks, ...v.checks.filter((c) => c.status === "fail")];
  if (failures.length) return { status: "incomplete", dir: files.dir, failures };

  // Valid by every check: the schemas now only narrow the types.
  const manifest = manifestSchema.parse(files.manifest);
  const answers = answersSchema.parse(files.answers);
  const mapping = topicMappingSchema.parse(files.mapping);
  const topicOf = new Map<string, TopicKey>(mapping.entries.map((e) => [e.id, e.topic]));
  const questions: LoadedQuestion[] = (files.questions as unknown[]).map((raw) => {
    const q = questionSchema.parse(raw);
    return { ...q, topic: q.part === "bundesland" ? BUNDESLAND_TOPIC : (topicOf.get(q.id) as TopicKey) };
  });
  return { status: "ok", dir: files.dir, dataset: { manifest, questions, answers } };
}

/** The questions relevant for a learner in `land` (German name): 300 general + that Land's 10 (FR-24). */
export function relevantQuestions(questions: readonly LoadedQuestion[], land: string): LoadedQuestion[] {
  return questions.filter((q) => q.part === "general" || q.land === land);
}
