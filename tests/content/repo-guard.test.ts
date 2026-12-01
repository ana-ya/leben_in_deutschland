// Task 2.13 — the CI repository check (FR-87, design D3). This test IS the "content check job":
// it runs in CI through the Vitest unit layer, because workflows are integrity-locked.
// Contract for scripts/content/guard.mjs (in addition to guard.test.ts):
//   formatPathViolations(v: { path; rule }[]): string            names each offending path
//   runRepoCheck(opts: { cwd: string; log: (line: string) => void }):
//     { violations: { path; rule }[]; textViolations: { path; questionId }[]; textScan: "run" | "skipped" | "not-run" }
//     (sync or async). Uses `git ls-files`. Without <cwd>/content/generated/questions.json it logs
//     "text scan skipped: no local dataset"; with one, it also text-scans the tracked files.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { findPathViolations, formatPathViolations, runRepoCheck } from "../../scripts/content/guard.mjs";
import { REPO_ROOT, makeTempDir } from "../helpers/content-fixture.ts";

const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))) as NodeJS.ProcessEnv;
const git = (cwd: string, ...args: string[]) => spawnSync("git", args, { cwd, encoding: "utf8", env: cleanEnv });

describe("repository check on this repository", () => {
  it("git ls-files tracks no source PDF, generated content or local file", () => {
    const r = git(REPO_ROOT, "ls-files");
    expect(r.status).toBe(0);
    const tracked = r.stdout.split("\n").filter(Boolean);
    expect(tracked.length).toBeGreaterThan(10);
    const v = findPathViolations(tracked);
    expect(v, formatPathViolations(v)).toEqual([]);
  });

  it("runRepoCheck reports no violation on this repository", async () => {
    const lines: string[] = [];
    const r = await runRepoCheck({ cwd: REPO_ROOT, log: (l: string) => lines.push(l) });
    expect(r.violations).toEqual([]);
    expect(r.textViolations).toEqual([]);
    expect(["run", "skipped"]).toContain(r.textScan);
  });
});

describe("messages and the no-dataset path (CI)", () => {
  const tmp = makeTempDir("lid-repo-guard-");
  afterAll(() => tmp.cleanup());

  it("the failure message names each offending path", () => {
    const msg = formatPathViolations([
      { path: "docs/input/sources/a.pdf", rule: "docs/input/sources/*.pdf" },
      { path: "content/generated/questions.json", rule: "content/generated/**" },
      { path: "content/local/answer-resolutions.json", rule: "content/local/**" },
    ]);
    expect(msg).toContain("docs/input/sources/a.pdf");
    expect(msg).toContain("content/generated/questions.json");
    expect(msg).toContain("content/local/answer-resolutions.json");
  });

  it("without a dataset it logs 'text scan skipped: no local dataset' and passes a clean tree", async () => {
    const dir = join(tmp.dir, "clean");
    mkdirSync(dir, { recursive: true });
    expect(git(dir, "init", "-q").status).toBe(0);
    writeFileSync(join(dir, "README.md"), "# clean\n");
    expect(git(dir, "add", "README.md").status).toBe(0);
    const lines: string[] = [];
    const r = await runRepoCheck({ cwd: dir, log: (l: string) => lines.push(l) });
    expect(r.violations).toEqual([]);
    expect(r.textScan).toBe("skipped");
    expect(lines.join("\n")).toContain("text scan skipped: no local dataset");
  });

  it("a tree that tracks a generated file and a source PDF fails and names both paths", async () => {
    const dir = join(tmp.dir, "dirty");
    mkdirSync(join(dir, "content", "generated"), { recursive: true });
    mkdirSync(join(dir, "docs", "input", "sources"), { recursive: true });
    expect(git(dir, "init", "-q").status).toBe(0);
    writeFileSync(join(dir, "content", "generated", "answers.json"), "[]");
    writeFileSync(join(dir, "docs", "input", "sources", "k.pdf"), "%PDF-synthetic");
    expect(git(dir, "add", "-f", "content/generated/answers.json", "docs/input/sources/k.pdf").status).toBe(0);
    const r = await runRepoCheck({ cwd: dir, log: () => {} });
    expect(r.violations.map((v: { path: string }) => v.path).sort()).toEqual(["content/generated/answers.json", "docs/input/sources/k.pdf"]);
  });
});

// @trace FR-87
