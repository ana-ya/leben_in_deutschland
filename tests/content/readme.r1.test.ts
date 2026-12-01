// Task 7.1 (review round 1) — CF-08: the README content setup has a setup STEP that points to
// docs/content-preparation.md for creating the root content/topic-mapping.json and content/topic-review.md
// (spec content-ingestion "README contains every setup item"). A mention in a trailing paragraph is not a
// step: the step is one numbered item of the "## Content setup" section (its own indented block).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REPO_ROOT } from "../helpers/content-fixture.ts";

function setupSteps(readme: string): string[] {
  const section = readme.split(/^## /m).find((s) => /^Content setup\b/i.test(s));
  expect(section, "README has a '## Content setup' section").toBeDefined();
  const steps: string[] = [];
  let current: string[] | null = null;
  for (const line of section!.split("\n")) {
    if (/^\d+\.\s/.test(line)) {
      current = [line];
      steps.push("");
      continue;
    }
    if (current && (line.trim() === "" || /^\s+/.test(line))) {
      current.push(line);
    } else current = null;
    if (current) steps[steps.length - 1] = current.join("\n");
  }
  return steps.map((s, i) => s || `${i + 1}.`);
}

describe("README setup step for the root topic files (CF-08)", () => {
  const readme = () => {
    const p = join(REPO_ROOT, "README.md");
    expect(existsSync(p)).toBe(true);
    return readFileSync(p, "utf8");
  };

  it("the content setup is a numbered list (test setup)", () => {
    expect(setupSteps(readme()).length).toBeGreaterThanOrEqual(5);
  });

  it("one numbered step points to docs/content-preparation.md and names content/topic-mapping.json and content/topic-review.md", () => {
    const steps = setupSteps(readme());
    const step = steps.find((s) => s.includes("docs/content-preparation.md"));
    expect(step, `no numbered setup step mentions docs/content-preparation.md; steps:\n${steps.map((s) => s.split("\n")[0]).join("\n")}`).toBeDefined();
    expect(step).toContain("content/topic-mapping.json");
    expect(step).toContain("content/topic-review.md");
  });

  it("that step comes after the ingestion step (the classification runs on the generated dataset)", () => {
    const steps = setupSteps(readme());
    const ingest = steps.findIndex((s) => s.includes("npm run content:ingest"));
    const topics = steps.findIndex((s) => s.includes("docs/content-preparation.md"));
    expect(ingest).toBeGreaterThanOrEqual(0);
    expect(topics).toBeGreaterThan(ingest);
  });
});

// @trace FR-85, FR-7
