// Task 2.4 — the committed synthetic fixture (FR-88, T-2) and its topic files (FR-7, OD-2).
// Contract for scripts/content/generate.ts (pure function of constants, D4):
//   generateOutputs(): { path: string /* repo-relative, posix */; contents: string | Uint8Array }[]
//     covering every file under content/fixture/ and content/schema/; each content/schema/*.json
//     is the JSON Schema of one WHOLE dataset file and its name contains that file's stem
//     (questions, answers, manifest, topic-mapping);
//   CLI: `node scripts/content/generate.ts --check` exits 0 when the committed files equal the output.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { generateOutputs } from "../../scripts/content/generate.ts";
import { PICTURE_OPTION_IDS, QUESTION_IMAGE_IDS } from "./images.ts";
import { parseTopicReview } from "./topic-review.ts";
import { FIXTURE_DIR, REPO_ROOT, readFixture } from "../../tests/helpers/content-fixture.ts";

const T2 = /^Synthetische (Frage|Antwort|Bildbeschreibung) [A-Z0-9-]{1,12}( [A-D])?$/;

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe("fixture text (T-2)", () => {
  it("every question, option and alt-text string matches the synthetic pattern", () => {
    const { questions } = readFixture();
    const strings = questions.flatMap((q) => [
      q.text,
      ...q.options.map((o) => o.text),
      ...q.options.flatMap((o) => (o.image ? [o.image.alt] : [])),
      ...(q.image ? [q.image.alt] : []),
    ]);
    expect(strings.length).toBe(460 + 1840 + 100);
    const bad = strings.filter((s) => !T2.test(s));
    expect(bad).toEqual([]);
  });
});

describe("fixture topic mapping (FR-7, OD-2)", () => {
  it("the 300 general questions split into all 3 topics, each with at least 1", () => {
    const { mapping } = readFixture();
    const general = mapping.entries.filter((e) => e.id.startsWith("G-"));
    expect(general).toHaveLength(300);
    expect(new Set(general.map((e) => e.id)).size).toBe(300);
    for (const topic of ["politik", "geschichte", "gesellschaft"]) {
      expect(general.filter((e) => e.topic === topic).length, topic).toBeGreaterThanOrEqual(1);
    }
    expect(mapping.entries.every((e) => e.id.startsWith("G-")), "no Land ID in the mapping (FR-8)").toBe(true);
  });

  it("carries at least one flagged entry, so the review correspondence is exercised", () => {
    const { mapping } = readFixture();
    expect(mapping.entries.filter((e) => e.flag !== "none").length).toBeGreaterThanOrEqual(1);
    const review = parseTopicReview(readFileSync(join(FIXTURE_DIR, "topic-review.md"), "utf8"));
    expect(review.rows.some((r: { proposed: string; decision: string }) => r.decision !== r.proposed), "an overriding decision (D4)").toBe(true);
  });
});

describe("fixture images (FR-4, FR-88)", () => {
  const imagesDir = join(FIXTURE_DIR, "images");

  it("exactly 100 PNG files: 24 named <id>.png and 76 named <id>-<n>.png, and nothing else in the folder", () => {
    const files = walk(imagesDir).map((p) => relative(imagesDir, p));
    expect(files).toHaveLength(100);
    const single = files.filter((f) => /^[A-Z]{1,2}-\d{2,3}\.png$/.test(f));
    const option = files.filter((f) => /^[A-Z]{1,2}-\d{2,3}-[1-4]\.png$/.test(f));
    expect(single).toHaveLength(24);
    expect(option).toHaveLength(76);
  });

  it("the files are pairwise distinct by SHA-256 and are real 64×48 PNGs", () => {
    const files = walk(imagesDir);
    expect(files).toHaveLength(100);
    const hashes = new Set<string>();
    for (const f of files) {
      const buf = readFileSync(f);
      expect(buf.subarray(0, 8).toString("hex"), f).toBe("89504e470d0a1a0a");
      expect(buf.subarray(12, 16).toString("latin1"), f).toBe("IHDR");
      expect([buf.readUInt32BE(16), buf.readUInt32BE(20)], f).toEqual([64, 48]);
      hashes.add(createHash("sha256").update(buf).digest("hex"));
    }
    expect(hashes.size).toBe(100);
  });

  it("the fixture's image IDs equal those in lib/content/images.ts", () => {
    const files = walk(imagesDir).map((p) => relative(imagesDir, p));
    const single = files.filter((f) => /^[A-Z]{1,2}-\d{2,3}\.png$/.test(f)).map((f) => f.replace(/\.png$/, ""));
    const option = [...new Set(files.filter((f) => /-[1-4]\.png$/.test(f)).map((f) => f.replace(/-[1-4]\.png$/, "")))];
    expect(single.sort()).toEqual([...QUESTION_IMAGE_IDS].sort());
    expect(option.sort()).toEqual([...PICTURE_OPTION_IDS].sort());
    for (const id of PICTURE_OPTION_IDS) {
      for (const n of [1, 2, 3, 4]) expect(files, `${id}-${n}.png`).toContain(`${id}-${n}.png`);
    }
    const { questions } = readFixture();
    expect(questions.filter((q) => q.image).map((q) => q.id).sort()).toEqual([...QUESTION_IMAGE_IDS].sort());
    expect(questions.filter((q) => q.options.some((o) => o.image)).map((q) => q.id).sort()).toEqual([...PICTURE_OPTION_IDS].sort());
  });
});

describe("generator drift (D4)", () => {
  it("the generator output equals the committed content/fixture/ and content/schema/ files, with no extra committed file", () => {
    const outputs = generateOutputs();
    const fixtureOut = outputs.filter((o: { path: string }) => o.path.startsWith("content/fixture/"));
    const schemaOut = outputs.filter((o: { path: string }) => o.path.startsWith("content/schema/"));
    expect(fixtureOut.length).toBeGreaterThanOrEqual(105); // 5 data files + 100 images
    expect(schemaOut.length).toBeGreaterThanOrEqual(1);
    for (const o of outputs) {
      const onDisk = join(REPO_ROOT, o.path);
      expect(existsSync(onDisk), `${o.path} committed`).toBe(true);
      const want = typeof o.contents === "string" ? Buffer.from(o.contents, "utf8") : Buffer.from(o.contents);
      expect(readFileSync(onDisk).equals(want), `${o.path} drifted from the generator`).toBe(true);
    }
    const produced = new Set(outputs.map((o: { path: string }) => o.path));
    const committed = [...walk(join(REPO_ROOT, "content", "fixture")), ...walk(join(REPO_ROOT, "content", "schema"))].map((p) =>
      relative(REPO_ROOT, p).split("\\").join("/"),
    );
    expect(committed.filter((p) => !produced.has(p)), "files not produced by the generator").toEqual([]);
  });

  it("the generated JSON Schema files equal content/schema/* and cover questions, answers, manifest and the topic mapping", () => {
    const schemaOut = generateOutputs().filter((o: { path: string }) => o.path.startsWith("content/schema/"));
    const names = schemaOut.map((o: { path: string }) => o.path).join(" ");
    for (const part of ["questions", "answers", "manifest", "topic-mapping"]) expect(names).toContain(part);
    for (const o of schemaOut) {
      const committed = readFileSync(join(REPO_ROOT, o.path), "utf8");
      expect(committed).toBe(typeof o.contents === "string" ? o.contents : Buffer.from(o.contents).toString("utf8"));
    }
  });

  it("the committed fixture validates against the committed JSON Schemas in content/schema/ (FR-88)", () => {
    const schemaDir = join(REPO_ROOT, "content", "schema");
    const files = walk(schemaDir).filter((f) => f.endsWith(".json"));
    expect(files.length).toBeGreaterThanOrEqual(4);
    const pick = (part: string) => files.find((f) => relative(schemaDir, f).includes(part));
    const pairs: [string, string][] = [
      ["questions", "questions.json"],
      ["answers", "answers.json"],
      ["manifest", "manifest.json"],
      ["topic-mapping", "topic-mapping.json"],
    ];
    for (const [part, data] of pairs) {
      const schemaFile = pick(part);
      expect(schemaFile, `schema for ${part}`).toBeDefined();
      const schema = z.fromJSONSchema(JSON.parse(readFileSync(schemaFile!, "utf8")));
      const r = schema.safeParse(JSON.parse(readFileSync(join(FIXTURE_DIR, data), "utf8")));
      expect(r.success, `${data} vs ${relative(REPO_ROOT, schemaFile!)}`).toBe(true);
    }
  });

  it("`node scripts/content/generate.ts --check` exits 0 on the committed tree (CLI drift mode)", () => {
    const r = spawnSync(process.execPath, ["scripts/content/generate.ts", "--check"], { cwd: REPO_ROOT, encoding: "utf8" });
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
  });
});

// @trace FR-88, FR-7
