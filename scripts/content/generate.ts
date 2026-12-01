// `npm run content:generate` — writes the JSON Schema copies (content/schema/) and the synthetic
// fixture (content/fixture/, FR-88, T-2) as a pure function of constants (design D4): no randomness,
// no clock, no comparator shuffles. `--check` compares instead of writing and exits 1 on drift.
//
//   node scripts/content/generate.ts            write (and remove files the generator no longer makes)
//   node scripts/content/generate.ts --check    drift check, writes nothing
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { EXPECTED_COUNTS, OPTION_LETTERS, PICTURE_OPTION_IDS, QUESTION_IMAGE_IDS, imageFile, optionImageKey, questionImageKey } from "../../lib/content/images.ts";
import { GENERAL_COUNT, LANDS, QUESTIONS_PER_LAND, generalId, landQuestionId } from "../../lib/content/lands.ts";
import { answersSchema, manifestSchema, questionsSchema, topicMappingSchema } from "../../lib/content/schema.ts";
import { TOPIC_KEYS } from "../../lib/content/topics.ts";
import type { TopicKey } from "../../lib/content/topics.ts";
import type { Answer, Manifest, Question, TopicMapping } from "../../lib/content/types.ts";
import { encodePng } from "./png.ts";

export interface Output {
  /** Repo-relative, posix separators. */
  path: string;
  contents: string | Uint8Array;
}

const REPO_ROOT = resolve(import.meta.dirname, "..", "..");
const FIXTURE = "content/fixture";
const SCHEMA = "content/schema";

const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;

// ── JSON Schema copies ──
function schemaOutputs(): Output[] {
  const make = (name: string, title: string, schema: z.ZodType): Output => {
    const js = z.toJSONSchema(schema, { target: "draft-2020-12", unrepresentable: "any" }) as Record<string, unknown>;
    return { path: `${SCHEMA}/${name}.schema.json`, contents: json({ title, ...js }) };
  };
  return [
    make("answers", "answers.json: the answer key (correct option index 0–3 per question ID)", answersSchema),
    make("manifest", "manifest.json: dataset kind, catalogue version and declared counts", manifestSchema),
    make("questions", "questions.json: 460 questions with 4 options; images on the question or on every option", questionsSchema),
    make("topic-mapping", "topic-mapping.json: question ID → topic key and confidence flag (IDs only)", topicMappingSchema),
  ];
}

// ── synthetic fixture ──
const qText = (id: string) => `Synthetische Frage ${id}`;
const oText = (id: string, letter: string) => `Synthetische Antwort ${id} ${letter}`;
const altText = (id: string, letter?: string) => `Synthetische Bildbeschreibung ${id}${letter ? ` ${letter}` : ""}`;

function fixtureQuestion(id: string, part: Question["part"], number: number, land?: string): Question {
  const picture = PICTURE_OPTION_IDS.includes(id);
  const q: Question = {
    id,
    part,
    number,
    ...(land ? { land } : {}),
    text: qText(id),
    options: OPTION_LETTERS.map((letter, i) =>
      picture
        ? { text: oText(id, letter), image: { file: imageFile(optionImageKey(id, i)), alt: altText(id, letter) } }
        : { text: oText(id, letter) },
    ),
  };
  if (QUESTION_IMAGE_IDS.includes(id)) q.image = { file: imageFile(questionImageKey(id)), alt: altText(id) };
  return q;
}

export function fixtureQuestions(): { questions: Question[]; answers: Answer[] } {
  const questions: Question[] = [];
  const answers: Answer[] = [];
  for (let n = 1; n <= GENERAL_COUNT; n++) {
    const id = generalId(n);
    questions.push(fixtureQuestion(id, "general", n));
    answers.push({ id, correct: (n * 7) % 4 });
  }
  LANDS.forEach((land, i) => {
    for (let n = 1; n <= QUESTIONS_PER_LAND; n++) {
      const id = landQuestionId(land.code, n);
      questions.push(fixtureQuestion(id, "bundesland", n, land.name));
      answers.push({ id, correct: (n * 7 + i + 1) % 4 });
    }
  });
  return { questions, answers };
}

/** Synthetic topics (OD-2): n % 3; every 50th entry flagged; the G-050 review overrides its proposal. */
export function fixtureTopics(): { mapping: TopicMapping; review: string } {
  const rows: string[] = [];
  const entries: TopicMapping["entries"] = [];
  for (let n = 1; n <= GENERAL_COUNT; n++) {
    const id = generalId(n);
    const proposed: TopicKey = TOPIC_KEYS[n % 3];
    if (n % 50 !== 0) {
      entries.push({ id, topic: proposed, flag: "none" });
      continue;
    }
    const flag = (n / 50) % 2 === 1 ? "low-confidence" : "ambiguous";
    // Deterministic overrides: every other flagged entry is decided differently from its proposal.
    const decision: TopicKey = (n / 50) % 2 === 1 ? TOPIC_KEYS[(n + 1) % 3] : proposed;
    entries.push({ id, topic: decision, flag });
    rows.push(`| ${id} | ${proposed} | ${decision} |`);
  }
  const review = [
    "# Topic review (synthetic fixture)",
    "",
    "Flagged topic assignments of the synthetic fixture, by question ID only (FR-82, OD-2). Generated by",
    "`npm run content:generate`; the real review file is `content/topic-review.md`.",
    "",
    "| ID | Proposed topic | Owner decision |",
    "|---|---|---|",
    ...rows,
    "",
  ].join("\n");
  return { mapping: { schemaVersion: 1, entries }, review };
}

/** 64 × 48 RGB pattern for image index i (0–99): a unique background, a band and a square. */
export function fixturePixels(i: number): Uint8Array {
  const W = 64;
  const H = 48;
  const data = new Uint8Array(W * H * 3);
  const bg = [30 + 2 * i, 220 - ((i * 37) % 180), 40 + ((i * 53) % 180)];
  const fg = [255 - bg[0], 255 - bg[1], 255 - bg[2]];
  const band = 4 + (i % 7) * 5;
  const sq = { x: 6 + ((i * 11) % 40), y: 4 + ((i * 7) % 28), s: 8 + (i % 5) * 2 };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const inBand = (i % 2 === 0 ? x : y) >= band && (i % 2 === 0 ? x : y) < band + 6;
      const inSq = x >= sq.x && x < sq.x + sq.s && y >= sq.y && y < sq.y + sq.s;
      const c = inSq ? fg : inBand ? [fg[1], fg[2], fg[0]] : bg;
      data.set(c, (y * W + x) * 3);
    }
  }
  return data;
}

function fixtureOutputs(): Output[] {
  const { questions, answers } = fixtureQuestions();
  const { mapping, review } = fixtureTopics();
  const manifest: Manifest = { schemaVersion: 1, kind: "fixture", catalogueStand: "07.05.2025", counts: { ...EXPECTED_COUNTS } };
  const files = questions.flatMap((q) => [...(q.image ? [q.image.file] : []), ...q.options.flatMap((o) => (o.image ? [o.image.file] : []))]);
  const images: Output[] = files
    .map((file, i) => ({ path: `${FIXTURE}/${file}`, contents: encodePng({ width: 64, height: 48, channels: 3, data: fixturePixels(i) }, { level: 0 }) }))
    .sort((a, b) => (a.path < b.path ? -1 : 1));
  return [
    { path: `${FIXTURE}/manifest.json`, contents: json(manifest) },
    { path: `${FIXTURE}/questions.json`, contents: json(questions) },
    { path: `${FIXTURE}/answers.json`, contents: json(answers) },
    { path: `${FIXTURE}/topic-mapping.json`, contents: json(mapping) },
    { path: `${FIXTURE}/topic-review.md`, contents: review },
    ...images,
  ];
}

export function generateOutputs(): Output[] {
  return [...schemaOutputs(), ...fixtureOutputs()];
}

// ── CLI ──
/** Files under `dir`. Dotfiles (.DS_Store, editor swap files) are ignored: never reported or removed (F13). */
function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    if (name.startsWith(".")) return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const toBuffer = (c: string | Uint8Array) => (typeof c === "string" ? Buffer.from(c, "utf8") : Buffer.from(c));

export function runGenerate(opts: { root?: string; check?: boolean } = {}): { exitCode: number; output: string } {
  const root = opts.root ?? REPO_ROOT;
  const outputs = generateOutputs();
  const produced = new Set(outputs.map((o) => o.path));
  const existing = [...walk(join(root, FIXTURE)), ...walk(join(root, SCHEMA))].map((p) => relative(root, p).split("\\").join("/"));
  const extra = existing.filter((p) => !produced.has(p));
  if (opts.check) {
    const drifted = outputs.filter((o) => {
      const p = join(root, o.path);
      return !existsSync(p) || !readFileSync(p).equals(toBuffer(o.contents));
    });
    if (drifted.length || extra.length) {
      const lines = [
        `content:generate --check: ${drifted.length} file(s) differ from the generator and ${extra.length} file(s) are not produced by it.`,
        ...drifted.map((o) => `  drifted: ${o.path}`),
        ...extra.map((p) => `  extra:   ${p}`),
        "Run `npm run content:generate` and commit the result.",
      ];
      return { exitCode: 1, output: lines.join("\n") };
    }
    return { exitCode: 0, output: `content:generate --check: ${outputs.length} files match the generator.` };
  }
  for (const o of outputs) {
    const p = join(root, o.path);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, toBuffer(o.contents));
  }
  for (const p of extra) rmSync(join(root, p));
  return { exitCode: 0, output: `content:generate: wrote ${outputs.length} files (${outputs.filter((o) => o.path.startsWith(SCHEMA)).length} schemas, ${outputs.filter((o) => o.path.startsWith(FIXTURE)).length} fixture files); removed ${extra.length}.` };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const r = runGenerate({ check: process.argv.includes("--check") });
  console.log(r.output);
  process.exitCode = r.exitCode;
}
