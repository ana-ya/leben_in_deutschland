// Task 2.14 — commit guard red/green fixtures in a temporary git repository (FR-87, design D3 DoD).
// The temporary repo's pre-commit hook execs `node <repo>/scripts/content/guard.mjs`, which runs
// runPreCommitGuard() in the hook's cwd: path rules on `git diff --cached --name-only --diff-filter=ACMR`,
// plus the text scan when content/generated/questions.json is readable.
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { REPO_ROOT, makeTempDir } from "../helpers/content-fixture.ts";

const GUARD = join(REPO_ROOT, "scripts", "content", "guard.mjs");
const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))) as NodeJS.ProcessEnv;

const tmp = makeTempDir("lid-guard-int-");
const repo = join(tmp.dir, "repo");
const git = (...args: string[]) =>
  spawnSync("git", ["-c", "user.name=guard-test", "-c", "user.email=guard-test@example.invalid", ...args], {
    cwd: repo,
    encoding: "utf8",
    env: cleanEnv,
  });
const head = () => git("rev-parse", "HEAD").stdout.trim();
const write = (rel: string, content: string) => {
  mkdirSync(join(repo, rel, ".."), { recursive: true });
  writeFileSync(join(repo, rel), content);
};

// Lazy setup, run by each test (not beforeAll), so each scenario reports its own result.
let ready = false;
function setup() {
  expect(existsSync(GUARD), "scripts/content/guard.mjs exists").toBe(true);
  if (ready) return;
  mkdirSync(repo, { recursive: true });
  expect(git("init", "-q").status).toBe(0);
  const hooks = join(repo, ".git", "hooks");
  mkdirSync(hooks, { recursive: true });
  writeFileSync(join(hooks, "pre-commit"), `#!/bin/sh\nexec "${process.execPath}" "${GUARD}"\n`);
  chmodSync(join(hooks, "pre-commit"), 0o755);
  expect(git("config", "core.hooksPath", ".git/hooks").status).toBe(0);
  write(".gitignore", "docs/input/sources/*.pdf\ncontent/generated/\ncontent/local/\n");
  write("README.md", "# guard test\n");
  git("add", ".gitignore", "README.md");
  const first = git("commit", "-q", "-m", "initial clean commit");
  expect(first.status, `initial clean commit: ${first.stdout}${first.stderr}`).toBe(0);
  ready = true;
}
afterAll(() => tmp.cleanup());

function expectRefused(path: string, opts: { force?: boolean } = {}) {
  setup();
  const before = head();
  const add = git("add", ...(opts.force ? ["-f"] : []), path);
  expect(add.status, add.stderr).toBe(0);
  const r = git("commit", "-m", "should be refused");
  const out = `${r.stdout}\n${r.stderr}`;
  git("reset", "-q");
  expect(r.status, out).not.toBe(0);
  expect(head(), "no commit created").toBe(before);
  expect(out).toContain(path);
  return out;
}

describe("pre-commit guard in a temporary repository", () => {
  it("a clean commit succeeds", () => {
    setup();
    const before = head();
    write("lib/clean.ts", "export const ok = true;\n");
    git("add", "lib/clean.ts");
    const r = git("commit", "-m", "clean change");
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
    expect(head()).not.toBe(before);
  });

  it("refuses a force-added source PDF and names the path", () => {
    write("docs/input/sources/katalog.pdf", "%PDF-synthetic");
    expectRefused("docs/input/sources/katalog.pdf", { force: true });
  });

  it("refuses a file in content/generated/ and names the path", () => {
    write("content/generated/questions.json", "[]");
    expectRefused("content/generated/questions.json", { force: true });
  });

  it("refuses content/local/answer-resolutions.json and names the path", () => {
    write("content/local/answer-resolutions.json", '{"schemaVersion":1,"resolutions":[]}');
    expectRefused("content/local/answer-resolutions.json", { force: true });
  });

  it("with a local dataset present, refuses a staged file containing a catalogue string: names path and ID, not the text", () => {
    const question = "Synthetische Frage G-042 aus dem Testkatalog";
    write(
      "content/generated/questions.json",
      JSON.stringify([
        {
          id: "G-042",
          part: "general",
          number: 42,
          text: question,
          options: ["A", "B", "C", "D"].map((l) => ({ text: `Synthetische Antwort G-042 ${l}` })),
        },
      ]),
    );
    // Round 1 (S1-13, deliberate edit): a dataset is "present" only when questions.json and answers.json parse
    // and images/ is readable; a questions.json alone is now a corrupt dataset that fails closed without a
    // text scan. Complete the synthetic dataset so this case still exercises the text scan.
    write("content/generated/answers.json", JSON.stringify([{ id: "G-042", correct: 0 }]));
    write("content/generated/images/G-042.png", "synthetic image bytes G-042\0");
    write("notes/guard-smoke.txt", `copied by accident:\n${question}\n`);
    const out = expectRefused("notes/guard-smoke.txt");
    expect(out).toContain("G-042");
    expect(out).not.toContain(question);
  });
});

// @trace FR-87
