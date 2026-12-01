// Task 2.10 — ingestion service smoke flow: the whole pipeline with an injected fake extractor,
// in a temporary directory (FR-83, FR-84, FR-89, FR-4). No PDF is ever opened: the "PDFs" are
// synthetic byte strings whose hashes go into a synthetic copy of the sources README (the
// "hash override"), and the fake extractor returns synthetic documents (tests/helpers/synthetic-pdf.ts).
//
// Contract for scripts/content/ingest.ts (in addition to the CLI, which must not run on import):
//   runIngest(opts: {
//     root: string;          // writes <root>/content/generated (atomically via <root>/content/local/.staging),
//                            // reads <root>/content/local/answer-resolutions.json
//     sourcesDir?: string;   // default <root>/docs/input/sources       (CLI: --sources)
//     readmePath?: string;   // default <sourcesDir>/README.md          (CLI: --readme)
//     extract: (file: string, kind: "catalogue" | "answers") => Promise<PdfDoc>;
//   }): Promise<{ exitCode: number; output: string }>
// It never calls process.exit and prints counts and IDs only.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runIngest } from "../../scripts/content/ingest.ts";
import { validateDataset } from "../../lib/content/validate.ts";
import { REPO_ROOT, makeTempDir, writeJson } from "../helpers/content-fixture.ts";
import {
  buildAnswerDoc,
  buildCatalogueDoc,
  sha256,
  syntheticImageKeys,
  syntheticQuestions,
  syntheticSourcesReadme,
  type AnswerOptions,
  type PdfDoc,
  type SynthQuestion,
} from "../helpers/synthetic-pdf.ts";

const CAT = "test-katalog.pdf";
const ANS = "test-antworten.pdf";
const CAT_BYTES = "synthetic catalogue bytes, not a PDF";
const ANS_BYTES = "synthetic answer bytes, not a PDF";
const URL = "https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile";
const LETTER = ["A", "B", "C", "D"];
const REAL_README = readFileSync(join(REPO_ROOT, "docs", "input", "sources", "README.md"), "utf8");

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
function snapshot(dir: string): Record<string, string> {
  return Object.fromEntries(walk(dir).map((p) => [relative(dir, p), createHash("sha256").update(readFileSync(p)).digest("hex")]));
}

interface Env {
  root: string;
  sources: string;
  generated: string;
  local: string;
  questions: SynthQuestion[];
  calls: string[];
  stand?: string;
  /** Round 1: extra answer-document options (merged over the defaults) and a catalogue post-processor. */
  answerOptions?: AnswerOptions;
  editCatalogue?: (doc: PdfDoc) => void;
  extract: (file: string, kind: "catalogue" | "answers") => Promise<PdfDoc>;
}

let tmp: ReturnType<typeof makeTempDir>;
let env: Env;

/** Default resolution file: resolves the 2 unmatched answers and every image without a catalogue description. */
function resolutionFile(opts: { skipAnswers?: string[]; skipImages?: string[] } = {}) {
  const byId = new Map(env.questions.map((q) => [q.id, q]));
  const imageDescriptions = syntheticImageKeys(env.questions)
    .filter((k) => k === "G-055" || (/-\d$/.test(k) && k.split("-").length === 3))
    .filter((k) => !opts.skipImages?.includes(k))
    .map((image) => ({ image, alt: `Synthetische Bildbeschreibung ${image.replace(/-(\d)$/, (_, n) => ` ${LETTER[Number(n) - 1]}`)}` }));
  return {
    schemaVersion: 1,
    resolutions: ["G-010", "BY-05"]
      .filter((id) => !opts.skipAnswers?.includes(id))
      .map((id) => ({ id, correct: LETTER[byId.get(id)!.correct] })),
    imageDescriptions,
  };
}

beforeEach(() => {
  tmp = makeTempDir("lid-ingest-");
  const root = tmp.dir;
  const sources = join(root, "docs", "input", "sources");
  mkdirSync(sources, { recursive: true });
  mkdirSync(join(root, "content", "local"), { recursive: true });
  writeFileSync(join(sources, CAT), CAT_BYTES);
  writeFileSync(join(sources, ANS), ANS_BYTES);
  writeFileSync(
    join(sources, "README.md"),
    syntheticSourcesReadme(REAL_README, { catalogueFile: CAT, catalogueSha256: sha256(CAT_BYTES), answersFile: ANS, answersSha256: sha256(ANS_BYTES) }),
  );
  const questions = syntheticQuestions();
  // G-055: the catalogue yields no description; the hand-resolution file supplies it (FR-89 scenario).
  delete questions.find((q) => q.id === "G-055")!.questionImage!.description;
  const e: Env = {
    root,
    sources,
    generated: join(root, "content", "generated"),
    local: join(root, "content", "local"),
    questions,
    calls: [],
    extract: async (file, kind) => {
      e.calls.push(kind);
      if (kind === "catalogue") {
        const doc = buildCatalogueDoc(e.questions, { stand: e.stand });
        e.editCatalogue?.(doc);
        return doc;
      }
      // G-010: no bold option; BY-05: two bold options → 2 unmatched entries.
      const extra = e.answerOptions ?? {};
      return buildAnswerDoc(e.questions, { ...extra, marked: { "G-010": [], "BY-05": [0, 1], ...extra.marked } });
    },
  };
  env = e;
  writeJson(join(env.local, "answer-resolutions.json"), resolutionFile());
});

afterEach(() => tmp.cleanup());

const ingest = () => runIngest({ root: env.root, extract: env.extract });

describe("source verification failures write nothing (FR-84)", () => {
  it("a missing catalogue exits non-zero, names file, URL and target path, and creates no output", async () => {
    rmSync(join(env.sources, CAT));
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toContain(CAT);
    expect(r.output).toContain(URL);
    expect(r.output).toContain(`docs/input/sources/${CAT}`);
    expect(existsSync(env.generated)).toBe(false);
    expect(env.calls, "nothing is extracted before verification passes").toEqual([]);
  });

  it("a different answer hash leaves the existing output files byte-identical", async () => {
    mkdirSync(join(env.generated, "images"), { recursive: true });
    writeFileSync(join(env.generated, "questions.json"), "[\"previous dataset\"]");
    writeFileSync(join(env.generated, "images", "G-055.png"), "previous image");
    const before = snapshot(env.generated);
    writeFileSync(join(env.sources, ANS), `${ANS_BYTES} + one byte`);
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toContain(ANS);
    expect(r.output).toContain(sha256(ANS_BYTES));
    expect(r.output).toContain(sha256(`${ANS_BYTES} + one byte`));
    expect(snapshot(env.generated)).toEqual(before);
    expect(env.calls).toEqual([]);
  });

  it("a catalogue without 'Stand 07.05.2025' exits non-zero, names the file and the expected version, writes nothing", async () => {
    env.stand = "Stand: 01.01.2024";
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toContain(CAT);
    expect(r.output).toContain("Stand 07.05.2025");
    expect(existsSync(env.generated)).toBe(false);
  });
});

describe("hand resolutions (FR-89)", () => {
  // Round 1 (CF-10, deliberate edit): the spec scenario "Unresolved entries stop the ingestion" leaves exactly
  // 2 of the unmatched IDs unresolved and asserts that exactly those 2 are listed. A third unmatched ID (HE-05,
  // two bold options) is resolved, so the assertion distinguishes "the unresolved ones" from "all unmatched".
  it("unresolved answers exit non-zero, list exactly the 2 unresolved IDs and write nothing (CF-10)", async () => {
    env.answerOptions = { marked: { "HE-05": [0, 1] } };
    const file = resolutionFile({ skipAnswers: ["G-010", "BY-05"] });
    const he05 = env.questions.find((q) => q.id === "HE-05")!;
    file.resolutions.push({ id: "HE-05", correct: LETTER[he05.correct] });
    writeJson(join(env.local, "answer-resolutions.json"), file);
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    const listed = new Set(r.output.match(/\b(?:G-\d{3}|[A-Z]{2}-\d{2})\b/g) ?? []);
    expect([...listed].sort()).toEqual(["BY-05", "G-010"]);
    expect(existsSync(env.generated)).toBe(false);
  });

  it("a missing resolution file lists every unmatched ID and creates nothing", async () => {
    rmSync(join(env.local, "answer-resolutions.json"));
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toContain("G-010");
    expect(r.output).toContain("BY-05");
    expect(existsSync(env.generated)).toBe(false);
  });

  it("option image BY-01-2 without any description exits non-zero, lists BY-01-2 without text, writes nothing", async () => {
    writeJson(join(env.local, "answer-resolutions.json"), resolutionFile({ skipImages: ["BY-01-2"] }));
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toContain("BY-01-2");
    expect(r.output).not.toContain("Synthetische");
    expect(existsSync(env.generated)).toBe(false);
  });
});

describe("successful ingestion (FR-83, FR-4)", () => {
  it("writes a dataset that passes validate, with images/<id>.png and images/<id>-<n>.png, and touches neither sources nor local", async () => {
    const sourcesBefore = snapshot(env.sources);
    const localBefore = snapshot(env.local);
    const r = await ingest();
    expect(r.exitCode, r.output).toBe(0);
    expect(r.output).toContain("460");
    expect(r.output).toContain("100");
    expect(r.output, "counts only, never content text").not.toContain("Synthetische");

    const read = (f: string) => JSON.parse(readFileSync(join(env.generated, f), "utf8"));
    const manifest = read("manifest.json");
    const questions = read("questions.json") as { id: string; image?: { file: string; alt: string } }[];
    const answers = read("answers.json") as { id: string; correct: number }[];
    expect(manifest.kind).toBe("generated");
    const v = validateDataset({ manifest, questions, answers }, { imageExists: (f: string) => existsSync(join(env.generated, f)) });
    expect(v.checks.filter((c: { status: string }) => c.status === "fail")).toEqual([]);
    expect(v.ok).toBe(true);

    const images = readdirSync(join(env.generated, "images"));
    expect(images).toHaveLength(100);
    expect(images).toContain("G-055.png");
    expect(images).toContain("BY-01-3.png");
    expect(readFileSync(join(env.generated, "images", "G-055.png")).subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");

    // The hand description fills G-055 (FR-89 "Hand description fills a missing text alternative").
    expect(questions.find((q) => q.id === "G-055")!.image!.alt).toBe("Synthetische Bildbeschreibung G-055");
    // Automatic and hand-resolved answers both equal the synthetic key.
    for (const q of env.questions) expect(answers.find((a) => a.id === q.id)?.correct, q.id).toBe(q.correct);

    expect(snapshot(env.sources)).toEqual(sourcesBefore);
    expect(snapshot(env.local)).toEqual(localBefore);
    expect(existsSync(join(env.local, ".staging")), "staging directory removed").toBe(false);
  });

  it("a second successful run replaces the dataset atomically (no leftover files from the previous run)", async () => {
    mkdirSync(env.generated, { recursive: true });
    writeFileSync(join(env.generated, "stale.json"), "{}");
    const r = await ingest();
    expect(r.exitCode, r.output).toBe(0);
    expect(existsSync(join(env.generated, "stale.json"))).toBe(false);
  });
});

// ── Review round 1 (task 7.1): appended cases; the round-0 cases above are unchanged except CF-10 ──

describe("round 1: numeric-answer rule end to end (S1-14, CF-02)", () => {
  it("a question with options 1–4 whose marked answer text ends in its digit is matched automatically and counted", async () => {
    // G-012: correct index (12 * 7) % 4 = 0 → option "1"; the answer PDF prints a marked text ending in "1".
    const g012 = env.questions.find((q) => q.id === "G-012")!;
    expect(g012.correct, "test setup").toBe(0);
    g012.options = [["1"], ["2"], ["3"], ["4"]];
    env.answerOptions = { optionText: { "G-012": { 0: "Synthetische Antwort mit der Zahl 1" } } };
    const r = await ingest();
    expect(r.exitCode, r.output).toBe(0);
    expect(r.output).toMatch(/answers: 458 matched automatically \+ 2 by hand = 460/);
    const answers = JSON.parse(readFileSync(join(env.generated, "answers.json"), "utf8")) as { id: string; correct: number }[];
    expect(answers.find((a) => a.id === "G-012")?.correct).toBe(0);
  });
});

describe("round 1: hand description for an image the catalogue already describes (CF-06)", () => {
  it("spec: a hand description for G-070 exits non-zero, lists G-070 without either description and writes nothing", async () => {
    const file = resolutionFile();
    const HAND = "Synthetische Bildbeschreibung G-070 von Hand";
    file.imageDescriptions.push({ image: "G-070", alt: HAND });
    writeJson(join(env.local, "answer-resolutions.json"), file);
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toContain("G-070");
    expect(r.output).not.toContain(HAND);
    expect(r.output).not.toContain("Synthetische Bildbeschreibung G-070");
    expect(existsSync(env.generated)).toBe(false);
  });
});

describe("round 1: parser integrity stops the ingestion before anything is written (F3, F4)", () => {
  it("spec: a stray line below option B of G-010 → non-zero, names G-010, writes nothing", async () => {
    env.editCatalogue = (doc) => {
      const page = doc.pages.find((p) => p.items.some((i) => i.str === "Synthetische Antwort G-010 B"))!;
      const b = page.items.find((i) => i.str === "Synthetische Antwort G-010 B")!;
      for (const it of page.items) if (it.y < b.y - 1) it.y -= 60;
      for (const im of page.images) if (im.y + im.height < b.y - 1) im.y -= 60;
      page.items.push({ str: "Synthetische Streuzeile", x: 300, y: b.y - 30, bold: false });
    };
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toContain("G-010");
    expect(r.output).not.toContain("Streuzeile");
    expect(existsSync(env.generated)).toBe(false);
  });

  it("spec: an answer section with 459 entries (G-100 missing) → non-zero, names G-100, writes nothing", async () => {
    const all = env.questions;
    env.extract = async (_file, kind) => {
      env.calls.push(kind);
      return kind === "catalogue"
        ? buildCatalogueDoc(all, { stand: env.stand })
        : buildAnswerDoc(all.filter((q) => q.id !== "G-100"), { marked: { "G-010": [], "BY-05": [0, 1] } });
    };
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toMatch(/\bG-100\b/);
    expect(existsSync(env.generated)).toBe(false);
  });
});

describe("round 1: a matching hash without the Stand line is a layout change, not a wrong file (F10)", () => {
  it("the message says the extraction or layout changed, names the file and the expected version, and does not send the developer to download", async () => {
    env.stand = "Synthetischer Titel ohne Datum";
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toContain(CAT);
    expect(r.output).toContain("Stand 07.05.2025");
    expect(r.output).toMatch(/layout|extraction/i);
    expect(r.output, "the hash matched, so it is not the wrong file").not.toMatch(/download|differs from the recorded version|wrong catalogue version/i);
    expect(existsSync(env.generated)).toBe(false);
  });

  it("a Stand line with whitespace inside the date ('Stand: 07. 05. 2025') is accepted", async () => {
    env.stand = "Stand: 07. 05. 2025";
    const r = await ingest();
    expect(r.exitCode, r.output).toBe(0);
  });
});

// @trace FR-83, FR-84, FR-89, FR-4
