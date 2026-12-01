// Test-only helpers for the committed synthetic fixture (FR-88).
//
// Lives outside app/, components/ and lib/ on purpose: the NFR-37 boundary test
// allows references to the fixture directory only in lib/content/loader.ts and
// in test files.
//
// Expected fixture layout (design § D5 "Output layout", shared with the
// generated dataset):
//   content/fixture/manifest.json
//   content/fixture/questions.json
//   content/fixture/answers.json
//   content/fixture/topic-mapping.json   (OD-2, the fixture's own mapping)
//   content/fixture/topic-review.md      (OD-2, the fixture's own review)
//   content/fixture/images/<id>.png | <id>-<n>.png
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

export const REPO_ROOT = resolve(import.meta.dirname, "..", "..");
export const FIXTURE_DIR = join(REPO_ROOT, "content", "fixture");

export const LETTERS = ["A", "B", "C", "D"] as const;

/** Test-owned copy of the FR-4 image IDs (spec text), independent of lib/content/images.ts. */
export const LAND_CODES = [
  "BW", "BY", "BE", "BB", "HB", "HH", "HE", "MV",
  "NI", "NW", "RP", "SL", "SN", "ST", "SH", "TH",
] as const;
export const LAND_NAMES = [
  "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hessen",
  "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen", "Rheinland-Pfalz", "Saarland",
  "Sachsen", "Sachsen-Anhalt", "Schleswig-Holstein", "Thüringen",
] as const;
export const SPEC_QUESTION_IMAGE_IDS = [
  "G-055", "G-070", "G-130", "G-176", "G-181", "G-187", "G-216", "G-235",
  ...LAND_CODES.map((c) => `${c}-08`),
];
export const SPEC_PICTURE_OPTION_IDS = ["G-021", "G-209", "G-226", ...LAND_CODES.map((c) => `${c}-01`)];

/** Loose JSON shapes used to mutate in-memory copies (the schema is the module under test). */
export interface JsonImage { file: string; alt: string }
export interface JsonOption { text: string; image?: JsonImage }
export interface JsonQuestion {
  id: string;
  part: "general" | "bundesland";
  number: number;
  land?: string;
  text: string;
  options: JsonOption[];
  image?: JsonImage;
}
export interface JsonAnswer { id: string; correct: number }
export interface JsonMappingEntry { id: string; topic: string; flag: string }
export interface JsonMapping { schemaVersion: number; entries: JsonMappingEntry[] }
export interface JsonManifest {
  schemaVersion: number;
  kind: "generated" | "fixture";
  catalogueStand: string;
  counts: Record<string, number>;
}

export interface FixtureData {
  manifest: JsonManifest;
  questions: JsonQuestion[];
  answers: JsonAnswer[];
  mapping: JsonMapping;
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

/** Fresh deep copy of the committed fixture JSON files (throws if the fixture is absent). */
export function readFixture(dir: string = FIXTURE_DIR): FixtureData {
  return {
    manifest: readJson(join(dir, "manifest.json")),
    questions: readJson(join(dir, "questions.json")),
    answers: readJson(join(dir, "answers.json")),
    mapping: readJson(join(dir, "topic-mapping.json")),
  };
}

/** I/O port for validate.ts: does `<dir>/<file>` exist? */
export function imageExistsIn(dir: string = FIXTURE_DIR): (file: string) => boolean {
  return (file: string) => existsSync(join(dir, file));
}

export function findQuestion(questions: JsonQuestion[], id: string): JsonQuestion {
  const q = questions.find((x) => x.id === id);
  if (!q) throw new Error(`test setup: question ${id} not in fixture`);
  return q;
}

/** Creates an empty temporary directory and returns it with a cleanup function. */
export function makeTempDir(prefix = "lid-content-"): { dir: string; cleanup: () => void } {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

/** Copies the committed fixture directory to `<target>` (created). */
export function copyFixtureTo(target: string): string {
  mkdirSync(dirname(target), { recursive: true });
  cpSync(FIXTURE_DIR, target, { recursive: true });
  return target;
}

export function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

/** A failed check from validate.ts' result shape {name, expected, actual, status, ids}. */
export interface CheckLike {
  name: string;
  expected: unknown;
  actual: unknown;
  status: "pass" | "fail";
  ids: string[];
}

export function failing(checks: CheckLike[]): CheckLike[] {
  return checks.filter((c) => c.status === "fail");
}

export function failingIds(checks: CheckLike[]): string[] {
  return failing(checks).flatMap((c) => c.ids);
}

/** Option-level IDs name the question ID and the option letter, e.g. "BY-01 C". */
export function namesOption(ids: string[], id: string, letter: string): boolean {
  const re = new RegExp(`^${id.replace(/-/g, "\\-")}\\b.*\\b${letter}$`);
  return ids.some((x) => re.test(x));
}
