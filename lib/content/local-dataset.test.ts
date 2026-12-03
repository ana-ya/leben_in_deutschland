// Task 2.17 — LOCAL-ONLY suite on the generated dataset (owner's machine; CI has no dataset, FR-88).
// Active when CONTENT_LOCAL=1 or when content/generated/ exists. Inactive: skipped with a printed reason.
// CONTENT_LOCAL=1 with no dataset: FAILS (absence of evidence is never success).
// Reads only content/generated/ (never the PDFs) and asserts on counts and set-intersections; it never
// prints a generated string (failures report counts and IDs/paths only).
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "./loader.ts";
import { normalizeText } from "./normalize.ts";
import { LANDS } from "./lands.ts";
import { FIXTURE_DIR, REPO_ROOT, SPEC_PICTURE_OPTION_IDS, SPEC_QUESTION_IMAGE_IDS } from "../../tests/helpers/content-fixture.ts";

const GENERATED = join(REPO_ROOT, "content", "generated");
const forced = process.env.CONTENT_LOCAL === "1";
const present = existsSync(GENERATED);
const active = forced || present;
if (!active) console.info("local-dataset.test: skipped — no content/generated/ (local only; set CONTENT_LOCAL=1 to require it)");

interface Img { file: string; alt: string }
interface Q { id: string; part: string; number: number; land?: string; text: string; options: { text: string; image?: Img }[]; image?: Img }

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const strings = (qs: Q[]) =>
  qs.flatMap((q) => [q.text, ...q.options.map((o) => o.text), ...(q.image ? [q.image.alt] : []), ...q.options.flatMap((o) => (o.image ? [o.image.alt] : []))]);
const sha = (p: string) => createHash("sha256").update(readFileSync(p)).digest("hex");

describe.runIf(active)("generated dataset (local only)", () => {
  const readGenerated = (): Q[] => {
    expect(present, "CONTENT_LOCAL=1 but content/generated/ is missing — run `npm run content:ingest` first").toBe(true);
    return JSON.parse(readFileSync(join(GENERATED, "questions.json"), "utf8")) as Q[];
  };

  it("meets the FR-1..FR-4 loader assertions (460; 43 image questions: 24 + 19 × 4; 100 files with alt text)", async () => {
    expect(present, "content/generated/ is present").toBe(true);
    const r = await loadContent({ dir: GENERATED, root: REPO_ROOT });
    expect(r.status).toBe("ok");
    if (r.status !== "ok") return;
    const qs = r.dataset.questions as unknown as Q[];
    expect(qs.length).toBe(460);
    expect(qs.filter((q) => q.part === "general").length).toBe(300);
    expect(qs.filter((q) => q.image).map((q) => q.id).sort()).toEqual([...SPEC_QUESTION_IMAGE_IDS].sort());
    const pic = qs.filter((q) => q.options.some((o) => o.image));
    expect(pic.map((q) => q.id).sort()).toEqual([...SPEC_PICTURE_OPTION_IDS].sort());
    expect(pic.every((q) => q.options.every((o) => o.image))).toBe(true);
    const refs = qs.flatMap((q) => [...(q.image ? [q.image] : []), ...q.options.flatMap((o) => (o.image ? [o.image] : []))]);
    expect(new Set(refs.map((x) => x.file)).size).toBe(100);
    expect(refs.filter((x) => !x.alt.trim()).length, "images without alt text").toBe(0);
    expect(walk(join(GENERATED, "images")).length).toBe(100);
  });

  it("shares no image hash and no string with the fixture (FR-88)", () => {
    const gen = readGenerated();
    const fix = JSON.parse(readFileSync(join(FIXTURE_DIR, "questions.json"), "utf8")) as Q[];
    const fixStrings = new Set(strings(fix).map(normalizeText));
    const shared = strings(gen).map(normalizeText).filter((s) => fixStrings.has(s));
    expect(shared.length, "strings shared with the fixture (count only)").toBe(0);
    const fixHashes = new Set(walk(join(FIXTURE_DIR, "images")).map(sha));
    const sharedImages = walk(join(GENERATED, "images")).filter((p) => fixHashes.has(sha(p))).map((p) => relative(REPO_ROOT, p));
    expect(sharedImages).toEqual([]);
  });

  it("no generated string of >= 20 characters, except exact approved Land names, occurs in source (NFR-37)", () => {
    // Owner 2026-12-02: these canonical names predate ingestion and are required app constants.
    // Exempt only the whole name, never a question or longer passage containing it.
    const names = new Set(LANDS.map((land) => normalizeText(land.name)));
    const gen = strings(readGenerated()).map(normalizeText).filter((s) => s.length >= 20 && !names.has(s));
    expect(gen.length > 0).toBe(true);
    const src = ["app", "components", "lib"].flatMap((d) => walk(join(REPO_ROOT, d))).filter((p) => /\.(ts|tsx|js|mjs|json|md|css)$/.test(p));
    const offenders = src.filter((p) => {
      const text = normalizeText(readFileSync(p, "utf8"));
      return gen.some((s) => text.includes(s));
    });
    expect(offenders.map((p) => relative(REPO_ROOT, p))).toEqual([]);
  });

  it("the content-check report contains no generated string (NFR-32)", () => {
    const gen = strings(readGenerated()).map(normalizeText).filter((s) => s.length >= 20); // OD-3 floor: short strings collide with check names
    const report = join(REPO_ROOT, "docs", "qa", "content-check-report.md");
    expect(existsSync(report), "run `npm run content:check` first").toBe(true);
    const text = normalizeText(readFileSync(report, "utf8"));
    expect(gen.filter((s) => text.includes(s)).length, "generated strings in the report (count only)").toBe(0);
  });
});

describe.skipIf(active)("generated dataset (local only) — inactive", () => {
  it.skip("skipped: no content/generated/ and CONTENT_LOCAL is not 1", () => {});
});

// @trace FR-1, FR-2, FR-3, FR-4, FR-88, NFR-32, NFR-37
