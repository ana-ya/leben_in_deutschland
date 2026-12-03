// Task 2.16 — README content setup (FR-85) and the documented classification procedure (FR-7).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REPO_ROOT } from "../helpers/content-fixture.ts";

const read = (rel: string) => {
  const p = join(REPO_ROOT, rel);
  expect(existsSync(p), `${rel} exists`).toBe(true);
  return readFileSync(p, "utf8");
};

/** The public BAMF URL recorded in docs/input/sources/README.md ("Public source" row). */
function bamfUrl(): string {
  const m = read("docs/input/sources/README.md").match(/\|\s*Public source\s*\|\s*(https:\/\/\S+?)\s*\|/);
  expect(m, "the sources README records the public BAMF URL").not.toBeNull();
  return m![1];
}

describe("README.md content setup (FR-85)", () => {
  it("names the public BAMF catalogue URL recorded in docs/input/sources/README.md", () => {
    expect(read("README.md")).toContain(bamfUrl());
  });

  it("names lid-einbuergerung.de for the answer PDF", () => {
    expect(read("README.md")).toContain("lid-einbuergerung.de");
  });

  it("names the target path docs/input/sources/", () => {
    expect(read("README.md")).toContain("docs/input/sources/");
  });

  it("names the command npm run content:ingest", () => {
    expect(read("README.md")).toContain("npm run content:ingest");
  });

  it("states that the source files and the generated content must not be committed", () => {
    const readme = read("README.md");
    expect(readme).toMatch(/(must not|must never|do not|never)\s+(be\s+)?commit(ted)?/i);
    expect(readme).toContain("content/generated/");
  });
});

describe("docs/content-preparation.md (FR-7)", () => {
  it("names the local classification procedure and its ID-only outputs", () => {
    const doc = read("docs/content-preparation.md");
    expect(doc).toMatch(/classif/i);
    expect(doc).toContain("npm run content:ingest");
    expect(doc).toContain("content/generated/");
    expect(doc).toContain("content/topic-mapping.json");
    expect(doc).toContain("content/topic-review.md");
    expect(doc).toMatch(/owner/i);
  });

  it("the app contains no runtime call to an AI service (A-2)", () => {
    const walk = (d: string): string[] =>
      !existsSync(d) ? [] : readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
    const src = ["app", "components", "lib"].flatMap((d) => walk(join(REPO_ROOT, d))).filter((p) => /\.(ts|tsx|js|mjs)$/.test(p) && !/\.test\./.test(p));
    const offenders = src.filter((p) => /api\.anthropic\.com|api\.openai\.com|@anthropic-ai\/sdk|from ["']openai["']|generativelanguage\.googleapis/.test(readFileSync(p, "utf8")));
    expect(offenders).toEqual([]);
  });
});

// @trace FR-85, FR-7
