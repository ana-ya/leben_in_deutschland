// Task 7.1 (review round 1) — commit guard rules (FR-87; design D3 rules 1–5, "Dataset states", S1-12,
// S1-13; findings SEC-1 to SEC-6, CF-04, CF-05, F6). Unit layer, so it runs in CI. Synthetic data only
// (tests/helpers/guard-dataset.ts).
// Contract for scripts/content/guard.mjs (round 1 additions; existing exports keep their signatures):
//   findPathViolations(paths)                  case-insensitive rules (SEC-6)
//   normalize(s)                               equals lib/content/normalize.ts matchingKey(s) (parity, F6)
//   findTextViolations(files, catalogue)       D3 "Text matching rule": NFC, case-fold, quotes/dashes, escapes
//                                              (\n \t \" \' \uXXXX &quot; &amp; &nbsp;) decoded, non-letter/digit →
//                                              space; 8-word shingles of strings with >= 8 words; whole 2–7-word
//                                              strings of >= 20 normalised characters; word-aligned; single words
//                                              never. Returns { path, questionId }[], never text.
//   findAnswerKeyLeaks(files, answers)         NEW (SEC-3): { path, pairs, agreeing }[] for flagged files only;
//                                              pair = ID token then, within 40 chars and before the next ID, a
//                                              standalone A–D or 0–3; per distinct ID; flagged when pairs >= 20
//                                              and agreeing / pairs >= 0.9.
//   runRepoCheck({ cwd, log })                 + hashViolations: { path, kind: "source-pdf" | "generated-image",
//                                              key?: string }[] (SEC-1, CF-04); logs the dataset-dependent checks
//                                              as skipped when no dataset is present, and that the path rules and
//                                              the source PDF hash check ran.
//   runPreCommitGuard({ cwd, log, error })     exit codes per dataset state (S1-13): absent → 0 on a clean tree,
//                                              corrupt/unreadable → non-zero, "content scan NOT RUN" + the path.
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import * as guardModule from "../../scripts/content/guard.mjs";
import { findPathViolations, findTextViolations, runPreCommitGuard, runRepoCheck } from "../../scripts/content/guard.mjs";
import * as normalizeModule from "../../lib/content/normalize.ts";
import { REPO_ROOT, makeTempDir } from "../helpers/content-fixture.ts";
import {
  GUARD_ANSWERS,
  GUARD_QUESTIONS,
  IMAGE_ALT,
  LONG_QUESTION,
  ONE_WORD_OPTION,
  SHORT_OPTION,
  SOURCE_PDF_BYTES,
  TINY_OPTION,
  git,
  initRepo,
  isRoot,
  keyDump,
  removeDataset,
  write,
  writeDataset,
  type DatasetDefect,
} from "../helpers/guard-dataset.ts";

/** Round-1 exports, accessed dynamically so tsc stays green before they exist; fail at runtime if missing. */
function need<T>(mod: object, name: string, where: string): T {
  const v = (mod as Record<string, unknown>)[name];
  if (typeof v !== "function") throw new Error(`${where} does not export ${name} (review round 1, not implemented)`);
  return v as T;
}
type Leak = { path: string; pairs: number; agreeing: number };
const findAnswerKeyLeaks = (files: { path: string; content: string }[], answers: { id: string; correct: number }[]) =>
  need<(f: typeof files, a: typeof answers) => Leak[]>(guardModule, "findAnswerKeyLeaks", "scripts/content/guard.mjs")(files, answers);
const matchingKey = (s: string) => need<(s: string) => string>(normalizeModule, "matchingKey", "lib/content/normalize.ts")(s);
const guardNormalize = (s: string) => need<(s: string) => string>(guardModule, "normalize", "scripts/content/guard.mjs")(s);

const scan = (content: string, path = "notes/copy.ts") => findTextViolations([{ path, content }], GUARD_QUESTIONS);

describe("rule 1: path rules are case-insensitive (SEC-6)", () => {
  it("spec scenario: DOCS/Input/Sources/Katalog.PDF, Content/Generated/questions.json, content/LOCAL/answer-resolutions.json → 3 violations, each with its rule", () => {
    const paths = ["DOCS/Input/Sources/Katalog.PDF", "Content/Generated/questions.json", "content/LOCAL/answer-resolutions.json"];
    const v = findPathViolations(paths) as { path: string; rule: string }[];
    expect(v.map((x) => x.path).sort()).toEqual([...paths].sort());
    for (const x of v) expect(x.rule).toMatch(/\S/);
    expect(new Set(v.map((x) => x.rule)).size).toBe(3);
  });

  it("false-positive control: look-alike paths are not protected", () => {
    const v = findPathViolations(["content/generated.md", "content/localisation.json", "docs/input/sources/README.md", "docs/input/sources-old/x.pdf", "lib/content/generated-types.ts"]);
    expect(v).toEqual([]);
  });

  it("Windows separators are normalised before matching (content\\Generated\\x.json)", () => {
    expect(findPathViolations(["content\\Generated\\x.json"])).toHaveLength(1);
  });
});

describe("F6: guard normalisation equals lib/content/normalize.ts matchingKey (parity on a shared sample set)", () => {
  const samples = [
    "Synthetische Frage G-001",
    "  Synthetische \n\t Frage  ",
    "Synthe­tische Frage",
    "a b c d",
    "Synthetische „Antwort“ und “Frage”",
    "Synthetische ‚Antwort‘ und ’s",
    "Synthetische «Antwort»",
    "Synthetisch – Antwort — Frage ‑ Ende",
    "Synthetische Änderung",
    "Synthetische Änderung",
    "",
  ];
  it.each(samples)("guard normalize(%j) === matchingKey(...)", (s) => {
    expect(guardNormalize(s)).toBe(matchingKey(s));
  });

  it("non-vacuous: the shared function really folds quotes, dashes and NFC", () => {
    expect(guardNormalize("„x“ – Ä")).toBe('"x" - Ä');
  });
});

describe("rule 4: text scan — flags (SEC-2, CF-05)", () => {
  it("8 consecutive words of a longer question, re-cased, straight quotes, escaped and wrapped in a string literal → path and G-042, no text", () => {
    const content = 'const s = "FRAGE zur \\"Verteilung\\" der Aufgaben\\n" +\n  "im Gro\\u00dfen TESTKATALOG";\n';
    const v = scan(content);
    expect(v).toEqual([{ path: "notes/copy.ts", questionId: "G-042" }]);
    expect(JSON.stringify(v)).not.toMatch(/Verteilung|Synthetische|Aufgaben/);
  });

  it("an 8-word run with HTML entities (&quot; &amp; &nbsp;) is flagged", () => {
    const v = scan("<p>&quot;Verteilung&quot; der&nbsp;Aufgaben im großen Testkatalog Nummer zweiundvierzig</p>", "docs/page.html");
    expect(v).toEqual([{ path: "docs/page.html", questionId: "G-042" }]);
  });

  it("an 8-word run with \\t and \\' escapes is flagged", () => {
    const v = scan("x = 'Synthetische\\tFrage zur \\'Verteilung\\' der Aufgaben im großen'", "a.py");
    expect(v).toEqual([{ path: "a.py", questionId: "G-042" }]);
  });

  it("a whole 2–7-word option of >= 20 normalised characters, bounded by non-word characters → flagged", () => {
    expect(scan(`label: "${SHORT_OPTION}".`)).toEqual([{ path: "notes/copy.ts", questionId: "G-042" }]);
  });

  it("the whole short option re-cased and with an NBSP is still flagged", () => {
    const recased = SHORT_OPTION.replace(" mit ", " mit ").toUpperCase();
    expect(recased, "test setup: re-cased with NBSPs").toContain(" MIT ");
    expect(scan(recased)).toEqual([{ path: "notes/copy.ts", questionId: "G-042" }]);
  });

  it("an image description (6 words, >= 20 characters) copied whole names its question G-055", () => {
    expect(scan(`alt="${IMAGE_ALT}"`)).toEqual([{ path: "notes/copy.ts", questionId: "G-055" }]);
  });

  it("several hits in one file name the path once per question ID", () => {
    const v = scan(`${SHORT_OPTION}\n${IMAGE_ALT}\n${SHORT_OPTION}`);
    expect([...v].sort((a, b) => a.questionId.localeCompare(b.questionId))).toEqual([
      { path: "notes/copy.ts", questionId: "G-042" },
      { path: "notes/copy.ts", questionId: "G-055" },
    ]);
  });
});

describe("rule 4: text scan — does not flag (false-positive control, S1-12)", () => {
  it("7 consecutive words of a question with >= 8 words", () => {
    expect(scan("zur Verteilung der Aufgaben im großen Testkatalog")).toEqual([]);
  });

  it("a whole option of fewer than 20 normalised characters", () => {
    expect(scan(`const s = "${TINY_OPTION}";`)).toEqual([]);
  });

  it("a whole one-word option of 20 or more characters", () => {
    expect(scan(`const s = "${ONE_WORD_OPTION}";`)).toEqual([]);
  });

  it("a short option embedded in longer words is not a word-aligned match", () => {
    expect(scan(`X${SHORT_OPTION}kette`)).toEqual([]);
  });

  it("the 8 words in a different order are not a run", () => {
    expect(scan("Testkatalog großen im Aufgaben der Verteilung zur Frage")).toEqual([]);
  });

  it("8 words with one word changed are not a run", () => {
    expect(scan("Frage zur Verteilung der Aufgaben im kleinen Testkatalog")).toEqual([]);
  });

  it("an empty catalogue never flags", () => {
    expect(findTextViolations([{ path: "a.md", content: LONG_QUESTION }], [])).toEqual([]);
  });
});

describe("rule 5: answer-key leak (SEC-3)", () => {
  const files = (content: string, path = "notes/key.txt") => [{ path, content }];

  it("20 'ID letter' lines, all equal to the key → flagged with path and counts only", () => {
    expect(findAnswerKeyLeaks(files(keyDump(20, 20)), GUARD_ANSWERS)).toEqual([{ path: "notes/key.txt", pairs: 20, agreeing: 20 }]);
  });

  it("20 'ID: index' lines (0–3), all equal → flagged", () => {
    expect(findAnswerKeyLeaks(files(keyDump(20, 20, "index")), GUARD_ANSWERS)).toEqual([{ path: "notes/key.txt", pairs: 20, agreeing: 20 }]);
  });

  it("boundary: 20 pairs with 18 agreeing (90 %) → flagged", () => {
    expect(findAnswerKeyLeaks(files(keyDump(20, 18)), GUARD_ANSWERS)).toEqual([{ path: "notes/key.txt", pairs: 20, agreeing: 18 }]);
  });

  it("boundary: 20 pairs with 17 agreeing (85 %) → not flagged", () => {
    expect(findAnswerKeyLeaks(files(keyDump(20, 17)), GUARD_ANSWERS)).toEqual([]);
  });

  it("boundary: 19 pairs, all agreeing → not flagged (fewer than 20)", () => {
    expect(findAnswerKeyLeaks(files(keyDump(19, 19)), GUARD_ANSWERS)).toEqual([]);
  });

  it("spec: 5 agreeing pairs → not flagged", () => {
    expect(findAnswerKeyLeaks(files(keyDump(5, 5), "lib/x.test.ts"), GUARD_ANSWERS)).toEqual([]);
  });

  it("spec: 40 pairs of which 50 % agree → not flagged", () => {
    expect(findAnswerKeyLeaks(files(keyDump(40, 20)), GUARD_ANSWERS)).toEqual([]);
  });

  it("pairs are counted per distinct ID: 25 lines that all repeat 'G-001 <correct>' are 1 pair → not flagged", () => {
    const line = `G-001 ${["A", "B", "C", "D"][GUARD_ANSWERS[0].correct]}\n`;
    expect(findAnswerKeyLeaks(files(line.repeat(25)), GUARD_ANSWERS)).toEqual([]);
  });

  it("the answer token must be standalone: 'G-001 Antwort' is no pair", () => {
    const content = GUARD_ANSWERS.slice(0, 25).map((a) => `${a.id} Antwort`).join("\n");
    expect(findAnswerKeyLeaks(files(content), GUARD_ANSWERS)).toEqual([]);
  });

  it("the answer token must come within 40 characters of the ID", () => {
    const content = GUARD_ANSWERS.slice(0, 25).map((a) => `${a.id} ${"x".repeat(45)} ${["A", "B", "C", "D"][a.correct]}`).join("\n");
    expect(findAnswerKeyLeaks(files(content), GUARD_ANSWERS)).toEqual([]);
  });

  it("a JSON dump of the key ({\"id\":\"G-001\",\"correct\":2}) is flagged", () => {
    const content = JSON.stringify(GUARD_ANSWERS.slice(0, 30));
    expect(findAnswerKeyLeaks(files(content, "notes/key.json"), GUARD_ANSWERS)).toEqual([{ path: "notes/key.json", pairs: 30, agreeing: 30 }]);
  });
});

describe("CI repository check without a dataset (fresh clone / CI, SEC-1, SEC-4, CF-04)", () => {
  const tmp = makeTempDir("lid-guard-r1-");
  afterAll(() => tmp.cleanup());

  it("spec: a tracked file whose SHA-256 equals a README-pinned source PDF hash fails, naming the path as a source PDF copy", async () => {
    const dir = initRepo(join(tmp.dir, "renamed-pdf"));
    write(dir, "tests/data/sample.bin", SOURCE_PDF_BYTES);
    git(dir, "add", "tests/data/sample.bin");
    const lines: string[] = [];
    const r = (await runRepoCheck({ cwd: dir, log: (l: string) => lines.push(l) })) as Record<string, unknown>;
    expect(r.hashViolations).toEqual([{ path: "tests/data/sample.bin", kind: "source-pdf" }]);
    expect(lines.join("\n")).toContain("tests/data/sample.bin");
    expect(lines.join("\n")).toMatch(/source PDF/i);
  });

  it("spec: a clean tree passes; the log says the text scan, the answer-key check and the image-hash check were skipped (no local dataset)", async () => {
    const dir = initRepo(join(tmp.dir, "clean"));
    const lines: string[] = [];
    const r = (await runRepoCheck({ cwd: dir, log: (l: string) => lines.push(l) })) as Record<string, unknown>;
    expect(r.violations).toEqual([]);
    expect(r.hashViolations).toEqual([]);
    const log = lines.join("\n");
    for (const check of [/text scan/i, /answer-key/i, /image-hash|image hash/i]) {
      expect(lines.some((l) => check.test(l) && /skipped/i.test(l) && /no local dataset/i.test(l)), `${check} skipped line in:\n${log}`).toBe(true);
    }
  });

  it("spec: the path rules and the source PDF hash check still ran, and say so", async () => {
    const dir = initRepo(join(tmp.dir, "clean-ran"));
    const lines: string[] = [];
    await runRepoCheck({ cwd: dir, log: (l: string) => lines.push(l) });
    const log = lines.join("\n");
    expect(log).toMatch(/path rules?[^\n]*(ran|run|checked)/i);
    expect(log).toMatch(/source PDF hash[^\n]*(ran|run|checked)/i);
  });

  it("false-positive control: a tracked binary that is not a source PDF copy is not flagged", async () => {
    const dir = initRepo(join(tmp.dir, "other-bin"));
    write(dir, "tests/data/other.bin", Buffer.concat([SOURCE_PDF_BYTES, Buffer.from("x")]));
    git(dir, "add", "tests/data/other.bin");
    const r = (await runRepoCheck({ cwd: dir, log: () => {} })) as Record<string, unknown>;
    expect(r.hashViolations).toEqual([]);
  });

  it("this repository tracks no blob with a README-pinned source PDF hash", async () => {
    const r = (await runRepoCheck({ cwd: REPO_ROOT, log: () => {} })) as Record<string, unknown>;
    expect(r.hashViolations).toEqual([]);
  });
});

describe("pre-commit dataset states (S1-13, SEC-4)", () => {
  const tmp = makeTempDir("lid-guard-states-");
  afterAll(() => tmp.cleanup());

  function guardIn(name: string, defect?: DatasetDefect) {
    const dir = initRepo(join(tmp.dir, name));
    write(dir, "lib/harmless.ts", "export const harmless = 1;\n");
    git(dir, "add", "lib/harmless.ts");
    if (defect) writeDataset(dir, defect);
    const lines: string[] = [];
    const code = runPreCommitGuard({ cwd: dir, log: (l: string) => lines.push(l), error: (l: string) => lines.push(l) });
    return { dir, code, out: lines.join("\n") };
  }

  it("absent dataset: exit 0 on a clean tree, with a visible skip of the dataset-dependent checks", () => {
    const r = guardIn("absent");
    expect(r.code, r.out).toBe(0);
    expect(r.out).toMatch(/skipped[^\n]*no local dataset/i);
    expect(r.out).toMatch(/answer-key/i);
    expect(r.out).toMatch(/image-hash|image hash/i);
  });

  it("control: a complete dataset and a harmless staged file → exit 0, the scan ran", () => {
    const r = guardIn("complete", "none");
    expect(r.code, r.out).toBe(0);
    expect(r.out).not.toMatch(/NOT RUN/);
  });

  it.each([
    ["questions-missing", "content/generated/questions.json"],
    ["answers-missing", "content/generated/answers.json"],
    ["questions-invalid", "content/generated/questions.json"],
    ["answers-invalid", "content/generated/answers.json"],
    ["images-not-a-directory", "content/generated/images"],
  ] as const)("corrupt dataset (%s) fails closed: non-zero, 'content scan NOT RUN', names %s", (defect, path) => {
    const r = guardIn(defect, defect);
    expect(r.code, r.out).not.toBe(0);
    expect(r.out).toMatch(/content scan NOT RUN/);
    expect(r.out).toMatch(/unreadable/i);
    expect(r.out).toContain(path);
  });

  it.skipIf(isRoot)("unreadable questions.json (no read permission) fails closed and names the path", () => {
    const r = guardIn("unreadable", "questions-unreadable");
    removeDataset(r.dir);
    expect(r.code, r.out).not.toBe(0);
    expect(r.out).toMatch(/content scan NOT RUN/);
    expect(r.out).toContain("content/generated/questions.json");
  });
});

// @trace FR-87
