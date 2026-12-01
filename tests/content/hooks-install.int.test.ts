// Task 7.1 (review round 1) — SEC-7: installing dependencies activates the pre-commit hook (design D3
// "Hook activation"; spec content-ingestion "Installing dependencies activates the hook").
// A temporary clone-like work tree gets this repository's package.json (dependencies stripped, so `npm ci`
// installs nothing and needs no network), its scripts/ folder (the `prepare` helper lives there by contract)
// and .githooks/. Then the real npm lifecycle runs: `npm ci` executes the root `prepare` script.
// The real repository's git config is never touched.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { REPO_ROOT, makeTempDir } from "../helpers/content-fixture.ts";

const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_") && !k.startsWith("npm_"))) as NodeJS.ProcessEnv;
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const tmp = makeTempDir("lid-hooks-install-");
afterAll(() => tmp.cleanup());

function workTree(dir: string, opts: { git: boolean }) {
  mkdirSync(dir, { recursive: true });
  const pkg = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8"));
  delete pkg.dependencies;
  delete pkg.devDependencies;
  delete pkg.optionalDependencies;
  writeFileSync(join(dir, "package.json"), `${JSON.stringify(pkg, null, 2)}\n`);
  cpSync(join(REPO_ROOT, "scripts"), join(dir, "scripts"), { recursive: true });
  if (existsSync(join(REPO_ROOT, ".githooks"))) cpSync(join(REPO_ROOT, ".githooks"), join(dir, ".githooks"), { recursive: true });
  if (opts.git) expect(spawnSync("git", ["init", "-q"], { cwd: dir, env }).status).toBe(0);
  const lock = spawnSync(npm, ["install", "--package-lock-only", "--ignore-scripts", "--no-audit", "--no-fund", "--offline"], { cwd: dir, env, encoding: "utf8" });
  expect(lock.status, `${lock.stdout}${lock.stderr}`).toBe(0);
  return dir;
}

describe("npm ci activates the hook (SEC-7)", () => {
  it("package.json declares a prepare script", () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8"));
    expect(typeof pkg.scripts?.prepare, "scripts.prepare").toBe("string");
  });

  it("spec: after `npm ci` in a fresh git work tree, `git config core.hooksPath` prints .githooks", () => {
    const dir = workTree(join(tmp.dir, "clone"), { git: true });
    const before = spawnSync("git", ["config", "--local", "core.hooksPath"], { cwd: dir, env, encoding: "utf8" });
    expect(before.stdout.trim(), "test setup: not set before npm ci").toBe("");
    const ci = spawnSync(npm, ["ci", "--no-audit", "--no-fund", "--offline"], { cwd: dir, env, encoding: "utf8" });
    expect(ci.status, `${ci.stdout}${ci.stderr}`).toBe(0);
    const r = spawnSync("git", ["config", "core.hooksPath"], { cwd: dir, env, encoding: "utf8" });
    expect(r.stdout.trim()).toBe(".githooks");
  });

  it("outside a git work tree, `npm ci` still succeeds (the helper prints a notice, it does not fail)", () => {
    const dir = workTree(join(tmp.dir, "tarball"), { git: false });
    const ci = spawnSync(npm, ["ci", "--no-audit", "--no-fund", "--offline"], { cwd: dir, env: { ...env, GIT_CEILING_DIRECTORIES: tmp.dir }, encoding: "utf8" });
    expect(ci.status, `${ci.stdout}${ci.stderr}`).toBe(0);
  });
});

// @trace FR-87
