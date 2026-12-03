// Task 2.3 — the loader (FR-1..FR-4, FR-8, NFR-37 at loader level).
// Contract for lib/content/loader.ts (the ONLY reader of CONTENT_DIR):
//   resolveContentDir(env?: Record<string, string | undefined>): string
//     default "content/generated" (relative to cwd), CONTENT_DIR overrides.
//   loadContent(opts?: { dir?: string; root?: string }): Promise<LoadResult> (or sync; awaited here)
//     dir overrides CONTENT_DIR; root (default cwd) locates the fallback content/topic-mapping.json.
//     Uses <dir>/topic-mapping.json when present (the fixture, OD-2).
//   LoadResult =
//     | { status: "ok"; dataset: { manifest; questions: LoadedQuestion[]; answers: {id, correct}[] } }
//     | { status: "missing"; dir: string }
//     | { status: "incomplete"; dir: string; failures: CheckResult[] }   (failures carry ids)
//   LoadedQuestion = Question & { topic: "politik" | "geschichte" | "gesellschaft" | "Bundesland" }
//   relevantQuestions(questions: LoadedQuestion[], land: string /* German name */): LoadedQuestion[]
// It never throws on content problems.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { loadContent, relevantQuestions, resolveContentDir } from "./loader.ts";
import {
  FIXTURE_DIR,
  LAND_CODES,
  LAND_NAMES,
  SPEC_PICTURE_OPTION_IDS,
  SPEC_QUESTION_IMAGE_IDS,
  copyFixtureTo,
  makeTempDir,
} from "../../tests/helpers/content-fixture.ts";

interface Img { file: string; alt: string }
interface Q {
  id: string;
  part: string;
  number: number;
  land?: string;
  text: string;
  options: { text: string; image?: Img }[];
  image?: Img;
  topic: string;
}

async function loadOk(dir: string) {
  const r = await loadContent({ dir });
  if (r.status !== "ok") throw new Error(`expected ok, got ${r.status}: ${JSON.stringify(r).slice(0, 400)}`);
  return r.dataset as unknown as { questions: Q[]; answers: { id: string; correct: number }[] };
}

describe("loader on the committed fixture", () => {
  // Lazy, per test (not beforeAll), so each scenario reports its own result.
  let cached: Promise<{ questions: Q[]; answers: { id: string; correct: number }[] }> | undefined;
  const fixture = () => (cached ??= loadOk(FIXTURE_DIR));

  it("FR-1: 300 general questions numbered 1–300, each once, with non-empty text and 4 non-empty options", async () => {
    const { questions } = await fixture();
    const general = questions.filter((q) => q.part === "general");
    expect(general).toHaveLength(300);
    expect(general.map((q) => q.number).sort((a, b) => a - b)).toEqual(Array.from({ length: 300 }, (_, i) => i + 1));
    for (const q of general) {
      expect(q.text.trim(), q.id).not.toBe("");
      expect(q.options, q.id).toHaveLength(4);
      for (const o of q.options) expect(o.text.trim(), q.id).not.toBe("");
    }
  });

  it("FR-2: 160 Bundesland questions, 10 per Land numbered 1–10; Bayern has none numbered 301–310", async () => {
    const { questions } = await fixture();
    const land = questions.filter((q) => q.part === "bundesland");
    expect(land).toHaveLength(160);
    for (const name of LAND_NAMES) {
      const own = land.filter((q) => q.land === name);
      expect(own.map((q) => q.number).sort((a, b) => a - b), name).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      for (const q of own) {
        expect(q.options, q.id).toHaveLength(4);
        for (const o of q.options) expect(o.text.trim(), q.id).not.toBe("");
      }
    }
    const bayern = land.filter((q) => q.land === "Bayern");
    expect(bayern.some((q) => q.number >= 301 && q.number <= 310)).toBe(false);
  });

  it("FR-3: every question has exactly one correct option index in 0–3", async () => {
    const { questions, answers } = await fixture();
    expect(questions).toHaveLength(460);
    for (const q of questions) {
      const own = answers.filter((a) => a.id === q.id);
      expect(own, q.id).toHaveLength(1);
      expect(own[0].correct).toBeGreaterThanOrEqual(0);
      expect(own[0].correct).toBeLessThanOrEqual(3);
    }
  });

  it("FR-4: question images exactly on the 24 FR-4 IDs, picture options exactly on the 19 FR-4 IDs, never both or mixed", async () => {
    const { questions } = await fixture();
    const withImage = questions.filter((q) => q.image).map((q) => q.id).sort();
    const picture = questions.filter((q) => q.options.some((o) => o.image)).map((q) => q.id).sort();
    expect(withImage).toEqual([...SPEC_QUESTION_IMAGE_IDS].sort());
    expect(picture).toEqual([...SPEC_PICTURE_OPTION_IDS].sort());
    for (const q of questions) {
      const n = q.options.filter((o) => o.image).length;
      expect([0, 4], `${q.id} mixes picture and plain options`).toContain(n);
      expect(Boolean(q.image) && n > 0, `${q.id} has both kinds`).toBe(false);
    }
  });

  it("FR-4: the 100 image references resolve to 100 distinct existing files, each with non-empty alt text", async () => {
    const { questions } = await fixture();
    const refs = questions.flatMap((q) => [...(q.image ? [q.image] : []), ...q.options.flatMap((o) => (o.image ? [o.image] : []))]);
    expect(refs).toHaveLength(100);
    expect(new Set(refs.map((r) => r.file)).size).toBe(100);
    for (const r of refs) {
      expect(existsSync(join(FIXTURE_DIR, r.file)), r.file).toBe(true);
      expect(r.alt.trim(), r.file).not.toBe("");
    }
  });

  it("FR-4: each picture-option question's correct index points to an option that carries an image", async () => {
    const { questions, answers } = await fixture();
    const picture = questions.filter((q) => SPEC_PICTURE_OPTION_IDS.includes(q.id));
    expect(picture).toHaveLength(19);
    for (const q of picture) {
      const a = answers.find((x) => x.id === q.id)!;
      expect(a.correct).toBeGreaterThanOrEqual(0);
      expect(a.correct).toBeLessThanOrEqual(3);
      expect(q.options[a.correct].image, q.id).toBeDefined();
    }
  });

  it("FR-8: Land questions have topic 'Bundesland' and the Land whose set contains them; general ones a topic key", async () => {
    const { questions } = await fixture();
    for (const q of questions) {
      if (q.part === "bundesland") {
        expect(q.topic, q.id).toBe("Bundesland");
        const code = q.id.split("-")[0];
        expect(q.land, q.id).toBe(LAND_NAMES[LAND_CODES.indexOf(code as (typeof LAND_CODES)[number])]);
      } else {
        expect(["politik", "geschichte", "gesellschaft"], q.id).toContain(q.topic);
      }
    }
  });

  it("FR-2: choosing Bayern gives 310 relevant questions — the 300 general plus the 10 Bayern ones", async () => {
    const { questions } = await fixture();
    const rel = relevantQuestions(questions as never, "Bayern") as unknown as Q[];
    expect(rel).toHaveLength(310);
    expect(rel.filter((q) => q.part === "general")).toHaveLength(300);
    expect(rel.filter((q) => q.part === "bundesland").every((q) => q.land === "Bayern")).toBe(true);
  });
});

describe("CONTENT_DIR resolution (NFR-37)", () => {
  it("defaults to content/generated", () => {
    expect(resolve(resolveContentDir({}))).toBe(resolve("content/generated"));
  });

  it("is overridden by CONTENT_DIR", () => {
    expect(resolve(resolveContentDir({ CONTENT_DIR: "content/fixture" }))).toBe(resolve("content/fixture"));
    expect(resolve(resolveContentDir({ CONTENT_DIR: "/tmp/elsewhere" }))).toBe("/tmp/elsewhere");
  });
});

describe("missing and incomplete datasets never throw (FR-86 precondition)", () => {
  const tmp = makeTempDir();
  afterAll(() => tmp.cleanup());

  it("a missing directory gives status 'missing'", async () => {
    const r = await loadContent({ dir: join(tmp.dir, "does-not-exist") });
    expect(r.status).toBe("missing");
  });

  it("a deleted answers file gives 'incomplete' with question IDs", async () => {
    const dir = copyFixtureTo(join(tmp.dir, "no-answers"));
    rmSync(join(dir, "answers.json"));
    const r = await loadContent({ dir });
    expect(r.status).toBe("incomplete");
    if (r.status !== "incomplete") return;
    const ids = r.failures.flatMap((f: { ids: string[] }) => f.ids);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids).toContain("G-001");
  });

  it("a removed question gives 'incomplete' naming that question's ID", async () => {
    const dir = copyFixtureTo(join(tmp.dir, "no-g007"));
    const qs = JSON.parse(readFileSync(join(dir, "questions.json"), "utf8")) as Q[];
    writeFileSync(join(dir, "questions.json"), JSON.stringify(qs.filter((q) => q.id !== "G-007")));
    const r = await loadContent({ dir });
    expect(r.status).toBe("incomplete");
    if (r.status !== "incomplete") return;
    expect(r.failures.flatMap((f: { ids: string[] }) => f.ids)).toContain("G-007");
  });

  it("malformed JSON gives 'incomplete', not an exception", async () => {
    const dir = copyFixtureTo(join(tmp.dir, "bad-json"));
    writeFileSync(join(dir, "questions.json"), "{ not json");
    const r = await loadContent({ dir });
    expect(r.status).toBe("incomplete");
  });

  it("NFR-37: a second synthetic dataset with different texts gives different text for the same ID", async () => {
    const dir = copyFixtureTo(join(tmp.dir, "second"));
    const qs = JSON.parse(readFileSync(join(dir, "questions.json"), "utf8")) as Q[];
    for (const q of qs) q.text = q.text.replace("Synthetische Frage", "Andere synthetische Frage");
    writeFileSync(join(dir, "questions.json"), JSON.stringify(qs));
    const a = await loadOk(FIXTURE_DIR);
    const b = await loadOk(dir);
    const qa = a.questions.find((q) => q.id === "G-001")!;
    const qb = b.questions.find((q) => q.id === "G-001")!;
    expect(qa.text).toBe("Synthetische Frage G-001");
    expect(qb.text).toBe("Andere synthetische Frage G-001");
  });
});

// @trace FR-1, FR-2, FR-3, FR-4, FR-8, NFR-37
