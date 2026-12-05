import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";

const repo = process.cwd();

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

test("trajectory freshness ignores an unreachable historical trailer ref", () => {
  const dir = mkdtempSync(join(tmpdir(), "pd18-trajectory-"));
  try {
    mkdirSync(join(dir, "scripts"), { recursive: true });
    mkdirSync(join(dir, "openspec/changes/archive/2026-12-03-add-content-foundation"), { recursive: true });
    mkdirSync(join(dir, "docs/qa"), { recursive: true });
    mkdirSync(join(dir, "app"), { recursive: true });
    cpSync(join(repo, "scripts/check-trajectory.mjs"), join(dir, "scripts/check-trajectory.mjs"));
    writeFileSync(join(dir, "openspec/changes/archive/2026-12-03-add-content-foundation/design.md"), "design\n");
    writeFileSync(join(dir, "openspec/changes/archive/2026-12-03-add-content-foundation/tasks.md"), "tasks\n");
    writeFileSync(join(dir, "openspec/changes/archive/2026-12-03-add-content-foundation/review-findings.json"), '{"clean":true}\n');
    writeFileSync(join(dir, "docs/current-state.md"), "Current phase: 4\n");
    writeFileSync(join(dir, "app/page.tsx"), "export default function Page(){return null}\n");

    git(dir, "init", "-q");
    git(dir, "config", "user.name", "PD-18 test");
    git(dir, "config", "user.email", "pd18@example.invalid");
    git(dir, "add", ".");
    git(dir, "commit", "-qm", "feat: archived content foundation\n\nSlice: add-content-foundation");

    writeFileSync(join(dir, "extra.txt"), "historical ref only\n");
    git(dir, "add", "extra.txt");
    git(dir, "commit", "-qm", "docs: historical handoff\n\nSlice: add-content-foundation");
    const extra = git(dir, "rev-parse", "HEAD");
    const base = git(dir, "rev-parse", "HEAD^");
    git(dir, "reset", "-q", "--hard", base);
    git(dir, "update-ref", "refs/heads/historical-slice-ref", extra);

    execFileSync(process.execPath, ["scripts/check-trajectory.mjs"], { cwd: dir, stdio: "ignore" });
    git(dir, "update-ref", "-d", "refs/heads/historical-slice-ref");

    const result = spawnSync(process.execPath, ["scripts/check-trajectory.mjs", "--check-fresh"], {
      cwd: dir,
      encoding: "utf8",
    });
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
    assert.match(readFileSync(join(dir, "docs/qa/trajectory-report.md"), "utf8"), /\| clean \| 1 \| yes \|/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
