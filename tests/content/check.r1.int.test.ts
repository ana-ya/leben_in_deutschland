// Task 7.1 (review round 1) — `content:check` end to end (runCheck of scripts/content/check.ts with an
// injected fake extractor; CF-03, F5, SEC-9; design § Error handling "Terminal and report carry the same
// facts" and "Labels only when they are IDs"; spec content-ingestion "A mismatch is reported by ID and
// position only" and "Check output prints only labels that match the ID schema").
// No PDF is opened: the "catalogue PDF" is a synthetic byte string whose hash goes into a synthetic copy of
// the sources README (hash override), and the extractor returns a synthetic document built from the
// dataset copy's own (synthetic) texts. The real PDFs are never read.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runCheck } from "../../scripts/content/check.ts";
import { REPO_ROOT, copyFixtureTo, makeTempDir, writeJson, type JsonQuestion } from "../helpers/content-fixture.ts";
import { buildCatalogueDoc, sha256, syntheticSourcesReadme, type PdfDoc, type SynthQuestion } from "../helpers/synthetic-pdf.ts";

const CAT = "test-katalog.pdf";
const CAT_BYTES = "synthetic catalogue bytes for content:check, not a PDF";
const ALTERED = "Veränderte Antwort G-002 C";

let tmp: ReturnType<typeof makeTempDir>;
let root: string;
let sources: string;
beforeEach(() => {
  tmp = makeTempDir("lid-check-r1-");
  root = tmp.dir;
  sources = join(root, "docs", "input", "sources");
  mkdirSync(sources, { recursive: true });
  mkdirSync(join(root, "docs", "qa"), { recursive: true });
  writeFileSync(join(sources, CAT), CAT_BYTES);
  const real = readFileSync(join(REPO_ROOT, "docs", "input", "sources", "README.md"), "utf8");
  writeFileSync(
    join(sources, "README.md"),
    syntheticSourcesReadme(real, { catalogueFile: CAT, catalogueSha256: sha256(CAT_BYTES), answersFile: "test-antworten.pdf", answersSha256: "0".repeat(64) }),
  );
});
afterEach(() => tmp.cleanup());

const readQuestions = (dir: string) => JSON.parse(readFileSync(join(dir, "questions.json"), "utf8")) as JsonQuestion[];

/** A generated-kind copy of the fixture with its topic files at <root>/content/ (as for the real dataset). */
function generatedCopy(): string {
  const dir = copyFixtureTo(join(root, "content", "generated"));
  const m = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  m.kind = "generated";
  writeJson(join(dir, "manifest.json"), m);
  renameSync(join(dir, "topic-mapping.json"), join(root, "content", "topic-mapping.json"));
  renameSync(join(dir, "topic-review.md"), join(root, "content", "topic-review.md"));
  return dir;
}

/** A synthetic catalogue document printing exactly the given questions' texts. */
function catalogueOf(questions: JsonQuestion[]): PdfDoc {
  const synth: SynthQuestion[] = questions.map((q) => ({
    id: q.id,
    part: q.part,
    number: q.number,
    land: q.land,
    lines: [q.text],
    options: q.options.map((o) => [o.text]),
    correct: 0,
  }));
  return buildCatalogueDoc(synth);
}

async function check(contentDir: string, catalogue: PdfDoc) {
  const reportPath = join(root, "docs", "qa", "content-check-report.md");
  const r = await runCheck({ root, contentDir, reportPath, sourcesDir: sources, readmePath: join(sources, "README.md"), extract: async () => catalogue });
  let report = "";
  try {
    report = readFileSync(reportPath, "utf8");
  } catch {
    /* asserted per test */
  }
  return { ...r, report };
}

describe("CF-03: a word-for-word mismatch is printed by ID and position on the terminal AND in the report", () => {
  for (const altered of [false, true]) {
    it(`F9: same-line split-word stream ${altered ? "still rejects an altered option" : "matches the joined dataset word"}`, async () => {
      const dir = generatedCopy();
      const qs = readQuestions(dir);
      const catalogue = catalogueOf(qs);
      const target = "Synthetische Antwort G-002 B";
      const page = catalogue.pages.find((p) => p.items.some((i) => i.str === target))!;
      const index = page.items.findIndex((i) => i.str === target);
      const original = page.items[index];
      page.items.splice(index, 1,
        { ...original, str: "Synthe", width: 30, fontSize: 10 },
        { ...original, str: "tische Antwort G-002 B", x: original.x + 30.02, width: 100, fontSize: 10 },
      );
      if (altered) {
        qs.find((q) => q.id === "G-002")!.options[1].text = "Veränderte Antwort G-002 B";
        writeJson(join(dir, "questions.json"), qs);
      }
      const r = await check(dir, catalogue);
      expect(r.exitCode, r.output).toBe(altered ? 1 : 0);
      expect(r.report).toContain(altered ? "1 mismatches" : "0 mismatches");
      if (altered) expect(r.output).toMatch(/G-002\W+B/);
    });
  }

  it("round 2: generated-kind comparison never prints a malformed ID as content", async () => {
    const dir = generatedCopy();
    const qs = readQuestions(dir);
    const catalogue = catalogueOf(qs);
    const invalidId = "SYNTHETIC CONTENT LEAK PROBE";
    qs[16].id = invalidId;
    qs[16].text = "Veränderte Frage ohne Katalogtreffer";
    writeJson(join(dir, "questions.json"), qs);
    const r = await check(dir, catalogue);
    expect(r.exitCode).toBe(1);
    expect(r.output).toContain("question 17");
    expect(r.report).toContain("question 17");
    expect(r.output).not.toContain(invalidId);
    expect(r.report).not.toContain(invalidId);
  });

  it("round 2: a null question reports incomplete content without throwing", async () => {
    const dir = generatedCopy();
    const qs = readQuestions(dir);
    const catalogue = catalogueOf(qs);
    const malformed: unknown[] = [...qs];
    malformed[16] = null;
    writeJson(join(dir, "questions.json"), malformed);
    const r = await check(dir, catalogue);
    expect(r.exitCode).toBe(1);
    expect(r.report).toContain("question 17");
    expect(r.output).toContain("question 17");
    expect(r.output).not.toContain("TypeError");
  });

  it("control: the unaltered generated copy compares with 0 mismatches and exits 0", async () => {
    const dir = generatedCopy();
    const r = await check(dir, catalogueOf(readQuestions(dir)));
    expect(r.exitCode, `${r.output}\n${r.report}`).toBe(0);
  });

  it("option C of G-002 altered → exit non-zero; terminal and report both name G-002 and 'C'; neither text appears", async () => {
    const dir = generatedCopy();
    const qs = readQuestions(dir);
    const original = qs.find((q) => q.id === "G-002")!.options[2].text;
    const catalogue = catalogueOf(qs);
    qs.find((q) => q.id === "G-002")!.options[2].text = ALTERED;
    writeJson(join(dir, "questions.json"), qs);

    const r = await check(dir, catalogue);
    expect(r.exitCode).not.toBe(0);
    expect(r.output, "terminal names ID and position").toMatch(/G-002\W+(option\s+)?C\b/);
    expect(r.report, "report names ID and position").toMatch(/G-002\W+(option\s+)?C\b/);
    for (const [where, s] of [["terminal", r.output], ["report", r.report]] as const) {
      expect(s, `${where} without the dataset text`).not.toContain(ALTERED);
      expect(s, `${where} without the catalogue text`).not.toContain(original);
      expect(s, `${where} without any synthetic content string`).not.toContain("Synthetische");
      expect(s).not.toContain("Veränderte");
    }
  });
});

describe("F5 / SEC-9: a malformed id is referred to by position, never printed", () => {
  const SENTENCE = "Zebrafant Quokkawort Lemurtext anstelle einer Kennung";

  it("the 17th question's id holds a sentence → exit non-zero; terminal and report say 'question 17' and contain no part of the id", async () => {
    const dir = copyFixtureTo(join(root, "malformed"));
    const qs = readQuestions(dir);
    qs[16].id = SENTENCE;
    writeJson(join(dir, "questions.json"), qs);
    const r = await check(dir, { pages: [] });
    expect(r.exitCode).not.toBe(0);
    expect(r.output, "terminal refers to the entry by position").toMatch(/question 17\b/i);
    expect(r.report, "report refers to the entry by position").toMatch(/question 17\b/i);
    for (const word of SENTENCE.split(" ").filter((w) => w.length >= 5)) {
      expect(r.output, `terminal leaks '${word}'`).not.toContain(word);
      expect(r.report, `report leaks '${word}'`).not.toContain(word);
    }
  });

  it("an id that looks like a path or markup is not printed either (position only)", async () => {
    const dir = copyFixtureTo(join(root, "malformed-2"));
    const qs = readQuestions(dir);
    qs[16].id = "../../etc/passwd|<b>Kennung</b>";
    writeJson(join(dir, "questions.json"), qs);
    const r = await check(dir, { pages: [] });
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toMatch(/question 17\b/i);
    for (const s of [r.output, r.report]) {
      expect(s).not.toContain("passwd");
      expect(s).not.toContain("Kennung");
    }
  });

  it("control: well-formed IDs are still printed as IDs (G-007 with 3 options is named)", async () => {
    const dir = copyFixtureTo(join(root, "wellformed"));
    const qs = readQuestions(dir);
    qs.find((q) => q.id === "G-007")!.options.pop();
    writeJson(join(dir, "questions.json"), qs);
    const r = await check(dir, { pages: [] });
    expect(r.exitCode).not.toBe(0);
    expect(r.report).toContain("G-007");
    expect(r.output, "the terminal names failing IDs too (CF-03: same facts)").toContain("G-007");
  });
});

// @trace NFR-34, NFR-32
