import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// @trace NFR-26
// App-shell spec "Slice 2 UI copy follows the Klar voice", scenario "Rubric
// review of tone": the copy-tone eval cases for German, English and Russian
// were graded (by a fresh eval-judge) on the CURRENT copy, and the eval
// ratchet exits 0. A copy change without a re-grade fails here.

const ROOT = join(import.meta.dirname, "..", "..");
const CASES = join(ROOT, "evals/cases/copy-tone.eval.ts");
const RESULTS = join(ROOT, "evals/results/latest.json");
const BASELINE = join(ROOT, "quality/eval-baseline.json");
const sha = (text: string) => createHash("sha256").update(text).digest("hex");

type ToneCase = { id: string; trace: string[]; dimension: string; locale: string; produce: () => Promise<string>; rubric: string[] };
type Graded = { id: string; dimension: string; score: number; pass: boolean; outputSha256?: string };

describe("copy-tone eval (NFR-26 rubric review)", () => {
  it("Rubric review of tone: cases for de, en and ru exist", async () => {
    expect(existsSync(CASES)).toBe(true);
    const { cases } = (await import(CASES)) as { cases: ToneCase[] };
    expect(cases.every((c) => c.dimension === "copy-tone" && c.trace.includes("NFR-26") && c.rubric.length > 0)).toBe(true);
    expect(new Set(cases.map((c) => c.locale))).toEqual(new Set(["de", "en", "ru"]));
  });

  it("Rubric review of tone: each case renders every UI string of its language", async () => {
    const { cases } = (await import(CASES)) as { cases: ToneCase[] };
    const { getMessages, languageNames } = await import("./messages.ts");
    const leaves = (value: unknown): string[] =>
      typeof value === "string" ? [value] : Array.isArray(value) ? value.flatMap(leaves) : value && typeof value === "object" ? Object.values(value).flatMap(leaves) : [];
    for (const toneCase of cases) {
      const output = await toneCase.produce();
      const missing = [...leaves(getMessages(toneCase.locale as "de")), ...Object.values(languageNames)].filter((text) => !output.includes(text));
      expect(missing, toneCase.id).toEqual([]);
    }
  });

  it("Rubric review of tone: every case is graded, passing, on the current copy", async () => {
    const { cases } = (await import(CASES)) as { cases: ToneCase[] };
    const summary = JSON.parse(readFileSync(RESULTS, "utf8")) as { threshold: number; dimensions: Record<string, number>; cases: Graded[] };
    for (const toneCase of cases) {
      const graded = summary.cases.find((c) => c.id === toneCase.id);
      expect(graded, toneCase.id).toBeDefined();
      expect(graded!.dimension).toBe("copy-tone");
      expect(graded!.pass && graded!.score >= summary.threshold).toBe(true);
      expect(graded!.outputSha256, `${toneCase.id} was graded on different copy; re-run the eval`).toBe(sha(await toneCase.produce()));
    }
    expect(typeof summary.dimensions["copy-tone"]).toBe("number");
  });

  it("Rubric review of tone: the ratchet guards copy-tone and exits 0", () => {
    const baseline = JSON.parse(readFileSync(BASELINE, "utf8")) as Record<string, number>;
    expect(typeof baseline["copy-tone"]).toBe("number");
    const run = spawnSync(process.execPath, ["scripts/check-eval-ratchet.mjs"], { cwd: ROOT, encoding: "utf8" });
    expect(run.status, run.stdout + run.stderr).toBe(0);
  });
});
