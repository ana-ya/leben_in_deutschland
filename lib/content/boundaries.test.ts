// Task 2.15 — static boundary checks (NFR-37, NFR-34).
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { REPO_ROOT } from "../../tests/helpers/content-fixture.ts";

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const rel = (p: string) => relative(REPO_ROOT, p).split("\\").join("/");
const isTest = (p: string) => /\.(test|int\.test|spec)\.(ts|tsx|mjs|js)$/.test(p);

describe("NFR-37: only the loader reads the data directory", () => {
  it("app/, components/ and lib/ reference CONTENT_DIR, content/generated or content/fixture only in lib/content/loader.ts and tests", () => {
    const loader = join(REPO_ROOT, "lib", "content", "loader.ts");
    expect(existsSync(loader), "lib/content/loader.ts exists").toBe(true);
    expect(readFileSync(loader, "utf8"), "the loader is the reader of CONTENT_DIR").toContain("CONTENT_DIR");

    const files = ["app", "components", "lib"].flatMap((d) => walk(join(REPO_ROOT, d))).filter((p) => /\.(ts|tsx|js|mjs|cjs|jsx)$/.test(p));
    const offenders = files
      .filter((p) => rel(p) !== "lib/content/loader.ts" && !isTest(p))
      .filter((p) => /CONTENT_DIR|content\/generated|content\/fixture/.test(readFileSync(p, "utf8")))
      .map(rel);
    expect(offenders).toEqual([]);
  });
});

describe("NFR-37: only project-owned data is tracked", () => {
  it("git ls-files content docs/qa/content-check-report.md lists only the allowed paths, and the fixture and schema are tracked", () => {
    const r = spawnSync("git", ["ls-files", "content", "docs/qa/content-check-report.md"], { cwd: REPO_ROOT, encoding: "utf8" });
    expect(r.status).toBe(0);
    const tracked = r.stdout.split("\n").filter(Boolean);
    const allowed = [/^content\/schema\//, /^content\/fixture\//, /^content\/topic-mapping\.json$/, /^content\/topic-review\.md$/, /^docs\/qa\/content-check-report\.md$/];
    expect(tracked.filter((p) => !allowed.some((re) => re.test(p)))).toEqual([]);
    expect(tracked.filter((p) => /^content\/(generated|local)\//.test(p))).toEqual([]);
    // Non-vacuous: the committed fixture and schema are actually listed.
    expect(tracked).toContain("content/fixture/questions.json");
    expect(tracked.some((p) => p.startsWith("content/schema/"))).toBe(true);
  });
});

describe("NFR-34: the word-for-word comparison never runs in CI", () => {
  it("no workflow references docs/input/sources/ or runs content:check / the comparison", () => {
    const wf = walk(join(REPO_ROOT, ".github", "workflows")).filter((p) => /\.ya?ml$/.test(p));
    expect(wf.length, "workflows inspected").toBeGreaterThan(0);
    for (const p of wf) {
      const text = readFileSync(p, "utf8");
      expect(text, rel(p)).not.toContain("docs/input/sources");
      expect(text, rel(p)).not.toMatch(/content:check|scripts\/content\/check|content:ingest|word-for-word/);
    }
  });
});

// @trace NFR-37, NFR-34
