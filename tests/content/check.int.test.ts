// Task 2.11 — `content:check` (NFR-32, NFR-34, FR-7, FR-82) on temporary copies of the fixture.
// Contract for scripts/content/check.ts (in addition to the CLI, which must not run on import):
//   runCheck(opts: {
//     root: string;          // repo-like root: <root>/content/topic-mapping.json and topic-review.md are the
//                            // real topic files, used when the dataset dir has no topic-mapping.json
//     contentDir: string;    // the dataset (CLI: CONTENT_DIR, default content/generated)
//     reportPath: string;    // CLI: --report, default docs/qa/content-check-report.md
//     sourcesDir?: string;   // default <root>/docs/input/sources (the catalogue PDF for word-for-word)
//     readmePath?: string;   // default <sourcesDir>/README.md
//     extract?: (file: string, kind: "catalogue" | "answers") => Promise<PdfDoc>;
//   }): Promise<{ exitCode: number; output: string }>
// The report (Markdown) lists one line per check with its counts and "pass"/"fail" and, on failure, the
// IDs ("BY-01 C" for an option). It contains no content text. word-for-word: "not applicable (fixture)"
// for kind fixture; "not run" + README pointer (exit 1) when the catalogue PDF is absent.
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runCheck } from "../../scripts/content/check.ts";
import { FIXTURE_DIR, copyFixtureTo, makeTempDir, writeJson, type JsonMapping, type JsonQuestion } from "../helpers/content-fixture.ts";

let tmp: ReturnType<typeof makeTempDir>;
beforeEach(() => {
  tmp = makeTempDir("lid-check-");
  mkdirSync(join(tmp.dir, "docs", "input", "sources"), { recursive: true });
  writeFileSync(join(tmp.dir, "docs", "input", "sources", "README.md"), "# Content sources\n");
});
afterEach(() => tmp.cleanup());

const reportPath = () => join(tmp.dir, "docs", "qa", "content-check-report.md");
const check = async (contentDir: string) => {
  mkdirSync(join(tmp.dir, "docs", "qa"), { recursive: true });
  const r = await runCheck({ root: tmp.dir, contentDir, reportPath: reportPath() });
  let report = "";
  try {
    report = readFileSync(reportPath(), "utf8");
  } catch {
    /* asserted per test */
  }
  return { ...r, report };
};
const lines = (s: string) => s.split("\n");
const failLines = (report: string) => lines(report).filter((l) => /\bfail\b/i.test(l));
const passLines = (report: string) => lines(report).filter((l) => /\bpass\b/i.test(l));

function editJson<T>(path: string, edit: (v: T) => void) {
  const v = JSON.parse(readFileSync(path, "utf8")) as T;
  edit(v);
  writeJson(path, v);
}

/** A generated-kind dataset: a fixture copy with kind "generated" whose topic files sit at <root>/content/. */
function generatedCopy(): string {
  const dir = join(tmp.dir, "content", "generated");
  copyFixtureTo(dir);
  editJson<{ kind: string }>(join(dir, "manifest.json"), (m) => (m.kind = "generated"));
  renameSync(join(dir, "topic-mapping.json"), join(tmp.dir, "content", "topic-mapping.json"));
  renameSync(join(dir, "topic-review.md"), join(tmp.dir, "content", "topic-review.md"));
  return dir;
}

/** Review rows of a topic-review.md table: [id, proposed, decision]. */
function reviewRows(md: string): string[][] {
  return lines(md)
    .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
    .filter((cells) => cells.length === 3 && /^[A-Z]{1,2}-\d{2,3}$/.test(cells[0]));
}

describe("structural failures are reported by ID (NFR-32)", () => {
  it("3 options and an unmapped general question: exit non-zero, both checks 'fail' with the IDs", async () => {
    const dir = copyFixtureTo(join(tmp.dir, "broken"));
    editJson<JsonQuestion[]>(join(dir, "questions.json"), (qs) => qs.find((q) => q.id === "G-007")!.options.pop());
    editJson<JsonMapping>(join(dir, "topic-mapping.json"), (m) => (m.entries = m.entries.filter((e) => e.id !== "G-100")));
    const r = await check(dir);
    expect(r.exitCode).not.toBe(0);
    expect(failLines(r.report).some((l) => l.includes("G-007")), r.report).toBe(true);
    expect(failLines(r.report).some((l) => l.includes("G-100")), r.report).toBe(true);
  });

  it("option C of BY-01 without image and option A of G-021 with empty alt: exit non-zero, names BY-01/C and G-021/A", async () => {
    const dir = copyFixtureTo(join(tmp.dir, "broken-images"));
    editJson<JsonQuestion[]>(join(dir, "questions.json"), (qs) => {
      delete qs.find((q) => q.id === "BY-01")!.options[2].image;
      qs.find((q) => q.id === "G-021")!.options[0].image!.alt = "";
    });
    const r = await check(dir);
    expect(r.exitCode).not.toBe(0);
    expect(failLines(r.report).some((l) => /BY-01\W+C\b/.test(l)), r.report).toBe(true);
    expect(failLines(r.report).some((l) => /G-021\W+A\b/.test(l)), r.report).toBe(true);
  });
});

describe("on the committed fixture", () => {
  it("structural checks pass, the image checks show 24, 19 × 4 and 100, word-for-word is not applicable", async () => {
    const r = await check(FIXTURE_DIR);
    expect(r.exitCode, r.output).toBe(0);
    expect(failLines(r.report)).toEqual([]);
    const pass = passLines(r.report);
    expect(pass.length).toBeGreaterThanOrEqual(9);
    for (const n of ["460", "300", "24", "100"]) expect(pass.some((l) => l.includes(n)), `a passing line shows ${n}`).toBe(true);
    expect(pass.some((l) => /16\s*[×x]\s*10/.test(l)), "16 × 10").toBe(true);
    expect(pass.some((l) => /19\s*[×x]\s*4/.test(l)), "19 × 4").toBe(true);
    expect(r.report).toMatch(/not applicable \(fixture\)/i);
  });

  it("the report contains no fixture strings", async () => {
    const r = await check(FIXTURE_DIR);
    expect(r.report.length).toBeGreaterThan(0);
    expect(r.report).not.toContain("Synthetische");
    expect(r.output).not.toContain("Synthetische");
  });
});

describe("missing data is never a pass", () => {
  it("a missing dataset exits non-zero, says 'missing' and never 'pass'", async () => {
    const r = await check(join(tmp.dir, "content", "generated"));
    expect(r.exitCode).not.toBe(0);
    expect(`${r.output}\n${r.report}`).toMatch(/missing/i);
    expect(`${r.output}\n${r.report}`).not.toMatch(/\bpass\b/i);
  });

  it("a generated dataset without the catalogue PDF reports word-for-word as 'not run', exits non-zero, points to the README", async () => {
    const dir = generatedCopy();
    const r = await check(dir);
    expect(r.exitCode).not.toBe(0);
    const wfw = lines(r.report).filter((l) => /word.for.word/i.test(l));
    expect(wfw.length, r.report).toBeGreaterThan(0);
    expect(wfw.some((l) => /not run/i.test(l))).toBe(true);
    expect(wfw.some((l) => /\bpass\b/i.test(l))).toBe(false);
    expect(`${r.output}\n${r.report}`).toMatch(/docs\/input\/sources\/README\.md/);
  });
});

describe("generated-kind dataset: the root topic files are validated (FR-82, OD-2)", () => {
  it("an undecided review row exits non-zero and names the ID on a failing line", async () => {
    const dir = generatedCopy();
    const reviewFile = join(tmp.dir, "content", "topic-review.md");
    const md = readFileSync(reviewFile, "utf8");
    const [id] = reviewRows(md)[0];
    writeFileSync(
      reviewFile,
      lines(md)
        .map((l) => (l.split("|").map((c) => c.trim())[1] === id ? l.replace(/\|[^|]*\|\s*$/, "|  |") : l))
        .join("\n"),
    );
    expect(reviewRows(readFileSync(reviewFile, "utf8")).find((r) => r[0] === id)?.[2], "test setup: decision blanked").toBe("");
    const r = await check(dir);
    expect(r.exitCode).not.toBe(0);
    expect(failLines(r.report).some((l) => l.includes(id)), r.report).toBe(true);
  });

  it("a stale override (mapping still on the proposed topic) exits non-zero and names the ID", async () => {
    const dir = generatedCopy();
    const rows = reviewRows(readFileSync(join(tmp.dir, "content", "topic-review.md"), "utf8"));
    const override = rows.find(([, proposed, decision]) => decision !== proposed);
    expect(override, "test setup: the fixture review has an overriding decision (D4)").toBeDefined();
    const [id, proposed] = override!;
    editJson<JsonMapping>(join(tmp.dir, "content", "topic-mapping.json"), (m) => (m.entries.find((e) => e.id === id)!.topic = proposed));
    const r = await check(dir);
    expect(r.exitCode).not.toBe(0);
    expect(failLines(r.report).some((l) => l.includes(id)), r.report).toBe(true);
  });

  it("a missing root mapping for a generated dataset fails (never a silent pass) and names the file", async () => {
    const dir = generatedCopy();
    rmSync(join(tmp.dir, "content", "topic-mapping.json"));
    const r = await check(dir);
    expect(r.exitCode).not.toBe(0);
    expect(`${r.output}\n${r.report}`).toContain("content/topic-mapping.json");
  });
});

// @trace NFR-32, NFR-34, FR-7, FR-82
