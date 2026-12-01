// Task 7.1 (review round 1) — the pre-commit guard end to end in temporary git repositories: every
// staged file goes through a real `git commit` whose pre-commit hook execs scripts/content/guard.mjs
// (FR-87; design D3 rules 1–5, "Dataset states"; SEC-1 to SEC-5, CF-04, CF-05; S1-12, S1-13).
// Each refusal asserts: non-zero exit, no commit created, the path named, no matched text printed.
// Each "not flagged" case asserts the commit IS created (false-positive control). Synthetic data only.
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { makeTempDir } from "../helpers/content-fixture.ts";
import {
  IMAGE_ALT,
  IMAGE_BYTES,
  LONG_QUESTION,
  ONE_WORD_OPTION,
  SHORT_OPTION,
  SOURCE_PDF_BYTES,
  TINY_OPTION,
  git,
  initRepo,
  keyDump,
  write,
  writeDataset,
} from "../helpers/guard-dataset.ts";

const tmp = makeTempDir("lid-guard-r1-int-");
afterAll(() => tmp.cleanup());

const head = (dir: string) => git(dir, "rev-parse", "HEAD").stdout.trim();

function commit(dir: string, files: Record<string, string | Buffer>, opts: { force?: boolean } = {}) {
  for (const [rel, content] of Object.entries(files)) write(dir, rel, content);
  const add = git(dir, "add", ...(opts.force ? ["-f"] : []), ...Object.keys(files));
  if (add.status !== 0) throw new Error(`git add failed: ${add.stderr}`);
  const before = head(dir);
  const r = git(dir, "commit", "-m", "guard round 1 case");
  const out = `${r.stdout}\n${r.stderr}`;
  const created = head(dir) !== before;
  if (!created) git(dir, "reset", "-q");
  return { status: r.status, out, created };
}

function expectRefused(r: ReturnType<typeof commit>, path: string) {
  expect(r.status, r.out).not.toBe(0);
  expect(r.created, "no commit created").toBe(false);
  expect(r.out).toContain(path);
}

describe("no local dataset (fresh clone)", () => {
  let dir: string;
  const repo = () => (dir ??= initRepo(join(tmp.dir, "no-dataset"), { hook: true }));

  it("spec: a staged file with a README-pinned source PDF hash, under any name, is refused as a source PDF copy", () => {
    const r = commit(repo(), { "tests/data/sample.bin": SOURCE_PDF_BYTES });
    expectRefused(r, "tests/data/sample.bin");
    expect(r.out).toMatch(/source PDF/i);
  });

  it("spec: a clean commit succeeds and prints the visible skip of the dataset-dependent checks", () => {
    const r = commit(repo(), { "lib/clean.ts": "export const clean = true;\n" });
    expect(r.created, r.out).toBe(true);
    expect(r.out).toMatch(/text scan[^\n]*skipped[^\n]*no local dataset|skipped[^\n]*text scan[^\n]*no local dataset/i);
    expect(r.out).toMatch(/answer-key/i);
    expect(r.out).toMatch(/image-hash|image hash/i);
  });
});

describe("complete local dataset", () => {
  let dir: string;
  const repo = () => {
    if (!dir) {
      dir = initRepo(join(tmp.dir, "dataset"), { hook: true });
      writeDataset(dir, "none");
    }
    return dir;
  };

  it("spec: a copy of a generated image under another name is refused, naming the path and the image key G-055", () => {
    const r = commit(repo(), { "public/picture.png": IMAGE_BYTES });
    expectRefused(r, "public/picture.png");
    expect(r.out).toContain("G-055");
  });

  it("spec: 8 consecutive words of a question, re-cased, straight quotes, wrapped in an escaped string literal → refused, path and G-042, no text", () => {
    const r = commit(repo(), { "src/copy.ts": 'export const s = "FRAGE zur \\"Verteilung\\" der Aufgaben\\n" +\n  "im Gro\\u00dfen TESTKATALOG";\n' });
    expectRefused(r, "src/copy.ts");
    expect(r.out).toContain("G-042");
    expect(r.out).not.toMatch(/Verteilung|Aufgaben|Testkatalog/i);
  });

  it("spec: a whole short option (2–7 words, >= 20 characters) is refused, naming the path and G-042, without the text", () => {
    const r = commit(repo(), { "lib/labels.ts": `export const label = "${SHORT_OPTION}";\n` });
    expectRefused(r, "lib/labels.ts");
    expect(r.out).toContain("G-042");
    expect(r.out).not.toContain(SHORT_OPTION);
  });

  it("spec: below the floor, a single long word and a 7-word run are not flagged — the commit is created", () => {
    const content = [`a: "${TINY_OPTION}"`, `b: "${ONE_WORD_OPTION}"`, "c: zur Verteilung der Aufgaben im großen Testkatalog", ""].join("\n");
    const r = commit(repo(), { "docs/notes.md": content });
    expect(r.status, r.out).toBe(0);
    expect(r.created).toBe(true);
  });

  it("spec: a file under a protected path is still blocked by the path rules whatever its content", () => {
    const r = commit(repo(), { "content/local/notes.txt": "x\n" }, { force: true });
    expectRefused(r, "content/local/notes.txt");
  });

  it("spec: an answer-key dump (20 pairs, all equal to the key) is refused with the path and the pair count only", () => {
    const r = commit(repo(), { "notes/key.txt": keyDump(20, 20) });
    expectRefused(r, "notes/key.txt");
    expect(r.out).toMatch(/\b20\b/);
    expect(r.out, "no question ID in the output").not.toMatch(/\bG-\d{3}\b/);
  });

  it("spec: 5 agreeing pairs in a test file and 40 pairs at 50 % in another are not a leak — the commit is created", () => {
    const r = commit(repo(), { "lib/a.test.ts": keyDump(5, 5), "notes/b.txt": keyDump(40, 20) });
    expect(r.status, r.out).toBe(0);
    expect(r.created).toBe(true);
  });

  it("spec: a staged binary and a > 5 MiB text file are listed with their skip reason and a separate skipped count", () => {
    const big = `${"synthetische zeile ohne katalogtext\n".repeat(Math.ceil((5 * 1024 * 1024 + 1) / 36))}`;
    const r = commit(repo(), { "docs/diagram.png": Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x01, 0x02]), "notes/big.txt": big });
    const lines = r.out.split("\n");
    expect(lines.some((l) => l.includes("docs/diagram.png") && /binary/i.test(l)), r.out).toBe(true);
    expect(lines.some((l) => l.includes("notes/big.txt") && /too large/i.test(l)), r.out).toBe(true);
    expect(r.out).toMatch(/skipped[^\n]*\b2\b|\b2\b[^\n]*skipped/i);
    expect(r.out).toMatch(/scanned/i);
    expect(r.created, "neither file is a violation").toBe(true);
  });

  it("the image description copied whole into a doc is refused, naming G-055 without the text", () => {
    const r = commit(repo(), { "docs/alt.md": `Bild: ${IMAGE_ALT}\n` });
    expectRefused(r, "docs/alt.md");
    expect(r.out).toContain("G-055");
    expect(r.out).not.toContain(IMAGE_ALT);
  });

  it("control: the whole long question copied verbatim is refused too (G-042)", () => {
    const r = commit(repo(), { "docs/q.md": `${LONG_QUESTION}\n` });
    expectRefused(r, "docs/q.md");
    expect(r.out).toContain("G-042");
  });
});

describe("corrupt local dataset (S1-13)", () => {
  it("spec: answers.json missing → the commit is refused, 'content scan NOT RUN', naming the affected path", () => {
    const dir = initRepo(join(tmp.dir, "corrupt"), { hook: true });
    writeDataset(dir, "answers-missing");
    const r = commit(dir, { "lib/harmless.ts": "export const harmless = 1;\n" });
    expect(r.status, r.out).not.toBe(0);
    expect(r.created).toBe(false);
    expect(r.out).toMatch(/content scan NOT RUN/);
    expect(r.out).toContain("content/generated/answers.json");
  });

  it("spec: questions.json not valid JSON → refused, naming content/generated/questions.json", () => {
    const dir = initRepo(join(tmp.dir, "corrupt-q"), { hook: true });
    writeDataset(dir, "questions-invalid");
    const r = commit(dir, { "lib/harmless.ts": "export const harmless = 1;\n" });
    expect(r.created, r.out).toBe(false);
    expect(r.out).toMatch(/content scan NOT RUN/);
    expect(r.out).toContain("content/generated/questions.json");
  });
});

// @trace FR-87
