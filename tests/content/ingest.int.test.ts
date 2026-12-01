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
      return kind === "catalogue"
        ? buildCatalogueDoc(e.questions, { stand: e.stand })
        : // G-010: no bold option; BY-05: two bold options → 2 unmatched entries.
          buildAnswerDoc(e.questions, { marked: { "G-010": [], "BY-05": [0, 1] } });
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
  it("unresolved answers exit non-zero, list exactly the unresolved ID and write nothing", async () => {
    writeJson(join(env.local, "answer-resolutions.json"), resolutionFile({ skipAnswers: ["BY-05"] }));
    const r = await ingest();
    expect(r.exitCode).not.toBe(0);
    expect(r.output).toContain("BY-05");
    expect(r.output).not.toContain("G-010");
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

// @trace FR-83, FR-84, FR-89, FR-4
