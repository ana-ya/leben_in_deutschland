// Test-only builders for the commit-guard tests of review round 1 (FR-87; design D3, S1-12, S1-13).
// Everything here is SYNTHETIC (T-2 pattern): a tiny "generated dataset", synthetic "source PDF" bytes
// whose SHA-256 goes into a synthetic copy of the sources README (hash override), and temporary git
// repositories. The real PDFs and the real content/generated/ are never read.
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { REPO_ROOT } from "./content-fixture.ts";
import { sha256, syntheticSourcesReadme } from "./synthetic-pdf.ts";

export const GUARD = join(REPO_ROOT, "scripts", "content", "guard.mjs");
const LETTERS = ["A", "B", "C", "D"] as const;

/** A question text of 11 words (guard word tokenisation; "G-042" is not part of it). */
export const LONG_QUESTION = "Synthetische Frage zur „Verteilung“ der Aufgaben im großen Testkatalog Nummer zweiundvierzig";
/** 5 words, >= 20 normalised characters: a short key, matched only whole. */
export const SHORT_OPTION = "Synthetische Antwort mit genug Zeichen";
/** < 20 normalised characters: never scanned (OD-3). */
export const TINY_OPTION = "Kurze Antwort";
/** One word of >= 20 characters: never a key. */
export const ONE_WORD_OPTION = "Synthetischeeinwortantwortlangform";
export const IMAGE_ALT = "Synthetische Bildbeschreibung für das Testbild Nummer fünfundfünfzig";

export const GUARD_QUESTIONS = [
  {
    id: "G-042",
    part: "general",
    number: 42,
    text: LONG_QUESTION,
    options: [{ text: SHORT_OPTION }, { text: TINY_OPTION }, { text: ONE_WORD_OPTION }, { text: "Synthetische Antwort Delta G-042" }],
  },
  {
    id: "G-055",
    part: "general",
    number: 55,
    text: "Synthetische Frage G-055",
    options: LETTERS.map((l) => ({ text: `Synthetische Antwort G-055 ${l}` })),
    image: { file: "images/G-055.png", alt: IMAGE_ALT },
  },
];

const pad3 = (n: number) => String(n).padStart(3, "0");
/** The synthetic answer key: G-001..G-060, correct = (n * 3) % 4. */
export const GUARD_ANSWERS = Array.from({ length: 60 }, (_, i) => ({ id: `G-${pad3(i + 1)}`, correct: ((i + 1) * 3) % 4 }));

/** Synthetic image bytes (PNG signature + a NUL, so it is binary). */
export const IMAGE_BYTES = Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), Buffer.from("synthetic guard image G-055\0end")]);
/** Synthetic "source PDF" bytes: their hash is recorded in the synthetic sources README. */
export const SOURCE_PDF_BYTES = Buffer.from("%PDF-1.7\n\0synthetic catalogue bytes for the guard test, not a PDF\n");
export const ANSWER_PDF_BYTES = Buffer.from("%PDF-1.7\n\0synthetic answer bytes for the guard test, not a PDF\n");

export const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))) as NodeJS.ProcessEnv;

export function git(cwd: string, ...args: string[]) {
  return spawnSync("git", ["-c", "user.name=guard-test", "-c", "user.email=guard-test@example.invalid", "-c", "commit.gpgsign=false", ...args], {
    cwd,
    encoding: "utf8",
    env: cleanEnv,
  });
}

export function write(root: string, rel: string, content: string | Buffer) {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), content);
}

/** The committed sources README format with the synthetic file names and hashes. */
export function sourcesReadme(): string {
  const real = readFileSync(join(REPO_ROOT, "docs", "input", "sources", "README.md"), "utf8");
  return syntheticSourcesReadme(real, {
    catalogueFile: "katalog.pdf",
    catalogueSha256: sha256(SOURCE_PDF_BYTES),
    answersFile: "antworten.pdf",
    answersSha256: sha256(ANSWER_PDF_BYTES),
  });
}

/**
 * A temporary git repository with a committed .gitignore, README.md and the synthetic sources README.
 * With `hook`, its pre-commit hook execs the guard (as the real hook's step 0 does).
 */
export function initRepo(dir: string, opts: { hook?: boolean } = {}): string {
  mkdirSync(dir, { recursive: true });
  if (git(dir, "init", "-q").status !== 0) throw new Error("git init failed");
  if (opts.hook) {
    const hooks = join(dir, ".git", "hooks");
    mkdirSync(hooks, { recursive: true });
    writeFileSync(join(hooks, "pre-commit"), `#!/bin/sh\nexec "${process.execPath}" "${GUARD}"\n`);
    chmodSync(join(hooks, "pre-commit"), 0o755);
    git(dir, "config", "core.hooksPath", ".git/hooks");
  } else {
    git(dir, "config", "core.hooksPath", "/dev/null");
  }
  write(dir, ".gitignore", "docs/input/sources/*.pdf\ncontent/generated/\ncontent/local/\n");
  write(dir, "README.md", "# guard test\n");
  write(dir, "docs/input/sources/README.md", sourcesReadme());
  git(dir, "add", ".gitignore", "README.md", "docs/input/sources/README.md");
  const r = git(dir, "commit", "-q", "--no-verify", "-m", "initial clean commit");
  if (r.status !== 0) throw new Error(`initial commit failed: ${r.stdout}${r.stderr}`);
  return dir;
}

export type DatasetDefect =
  | "none"
  | "questions-missing"
  | "answers-missing"
  | "questions-invalid"
  | "answers-invalid"
  | "images-not-a-directory"
  | "questions-unreadable";

/** Writes the synthetic dataset to <root>/content/generated/, optionally with one defect (S1-13). */
export function writeDataset(root: string, defect: DatasetDefect = "none"): void {
  const dir = join(root, "content", "generated");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;
  writeFileSync(join(dir, "manifest.json"), json({ schemaVersion: 1, kind: "generated", catalogueStand: "07.05.2025", counts: {} }));
  if (defect !== "questions-missing") writeFileSync(join(dir, "questions.json"), defect === "questions-invalid" ? "[{ not json" : json(GUARD_QUESTIONS));
  if (defect !== "answers-missing") writeFileSync(join(dir, "answers.json"), defect === "answers-invalid" ? "{ broken" : json(GUARD_ANSWERS));
  if (defect === "images-not-a-directory") writeFileSync(join(dir, "images"), "not a directory");
  else {
    mkdirSync(join(dir, "images"), { recursive: true });
    writeFileSync(join(dir, "images", "G-055.png"), IMAGE_BYTES);
  }
  if (defect === "questions-unreadable") chmodSync(join(dir, "questions.json"), 0o000);
}

export function removeDataset(root: string): void {
  const p = join(root, "content", "generated", "questions.json");
  try {
    chmodSync(p, 0o644);
  } catch {
    /* absent */
  }
  rmSync(join(root, "content", "generated"), { recursive: true, force: true });
}

/**
 * `count` lines pairing question IDs G-001.. with answers; the first `agree` equal the key, the rest are
 * wrong. style "letter" = "G-001 C", "index" = "G-001: 2".
 */
export function keyDump(count: number, agree: number, style: "letter" | "index" = "letter"): string {
  return (
    GUARD_ANSWERS.slice(0, count)
      .map((a, i) => {
        const v = i < agree ? a.correct : (a.correct + 1) % 4;
        return style === "letter" ? `${a.id} ${LETTERS[v]}` : `${a.id}: ${v}`;
      })
      .join("\n") + "\n"
  );
}

export const isRoot = typeof process.getuid === "function" && process.getuid() === 0;
