// Round 2: schema-invalid content is incomplete, never an uncaught loader error.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { copyFixtureTo, makeTempDir } from "../../tests/helpers/content-fixture.ts";
import { loadContent, readDatasetFiles } from "./loader.ts";
import { validateDataset } from "./validate.ts";
import { checkTopicReview } from "./topic-review.ts";
import { applyResolutions } from "./ingest/resolutions.ts";

it("malformed mapping IDs are reported by entry position without echoing content", () => {
  const sentinel = "SYNTHETIC CONTENT LEAK PROBE";
  const checks = checkTopicReview({ schemaVersion: 1, entries: [{ id: sentinel, topic: "politik", flag: "none" }] }, []);
  expect(checks.some((c) => c.status === "fail")).toBe(true);
  expect(JSON.stringify(checks)).toContain("entry #1");
  expect(JSON.stringify(checks)).not.toContain(sentinel);
});

it("resolution schema errors do not echo arbitrary unknown field names", () => {
  const sentinel = "SYNTHETIC CONTENT LEAK PROBE";
  const r = applyResolutions({ automatic: [], unmatched: [], images: [] }, {
    schemaVersion: 1, resolutions: [], imageDescriptions: [], [sentinel]: true,
  });
  expect(r.errors.length).toBeGreaterThan(0);
  expect(r.errors.join("\n")).not.toContain(sentinel);
});

it("invalid topic values fail without echoing their content", () => {
  const tmp = makeTempDir("lid-r2-topic-");
  try {
    const dir = copyFixtureTo(join(tmp.dir, "dataset"));
    const files = readDatasetFiles({ dir });
    const mapping = files.mapping as { entries: { topic: string }[] };
    const sentinel = "SYNTHETIC CONTENT LEAK PROBE";
    mapping.entries[0].topic = sentinel;
    const r = validateDataset(files, { imageExists: () => true });
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).not.toContain(sentinel);
  } finally {
    tmp.cleanup();
  }
});

describe("round 2: strict schemas are enforced before loading", () => {
  for (const [file, mutate] of [
    ["answers.json", (v: Record<string, unknown>[]) => { v[0].extra = true; }],
    ["topic-mapping.json", (v: Record<string, unknown>) => { v.extra = true; }],
  ] as const) {
    it(`${file} with an unknown field fails validation and returns incomplete`, async () => {
      const tmp = makeTempDir("lid-r2-schema-");
      try {
        const dir = copyFixtureTo(join(tmp.dir, "dataset"));
        const path = join(dir, file);
        const value = JSON.parse(readFileSync(path, "utf8"));
        mutate(value);
        writeFileSync(path, JSON.stringify(value));
        const files = readDatasetFiles({ dir });
        expect(validateDataset(files, { imageExists: () => true }).ok).toBe(false);
        await expect(loadContent({ dir })).resolves.toMatchObject({ status: "incomplete" });
      } finally {
        tmp.cleanup();
      }
    });
  }
});

// @trace NFR-32, NFR-37, FR-3, FR-7
