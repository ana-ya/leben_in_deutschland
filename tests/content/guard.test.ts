// Task 2.12 — commit guard rules (FR-87, FR-89; design D3, OD-3).
// Contract for scripts/content/guard.mjs (plain ESM, node built-ins only):
//   PATH_RULES                               docs/input/sources/*.pdf, content/generated/**, content/local/**
//   findPathViolations(paths: string[]): { path: string; rule: string }[]
//   findTextViolations(
//     files: { path: string; content: string }[],
//     catalogue: Question[],                 // the parsed content/generated/questions.json
//   ): { path: string; questionId: string }[] // never the matched text
//   Only catalogue strings (question, option, image alt) of >= 20 normalised characters are scanned (OD-3).
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { PATH_RULES, findPathViolations, findTextViolations } from "../../scripts/content/guard.mjs";
import { REPO_ROOT } from "../helpers/content-fixture.ts";

const catalogue = [
  {
    id: "G-123",
    part: "general",
    number: 123,
    text: "Synthetische Frage G-123",
    options: [
      { text: "Synthetische Antwort G-123 A" },
      { text: "1949" },
      { text: "Bayern" },
      { text: "Synthetische Antwort G-123 D" },
    ],
  },
  {
    id: "BY-08",
    part: "bundesland",
    number: 8,
    land: "Bayern",
    text: "Synthetische Frage BY-08",
    options: ["A", "B", "C", "D"].map((l) => ({ text: `Synthetische Antwort BY-08 ${l}` })),
    image: { file: "images/BY-08.png", alt: "Synthetische Bildbeschreibung BY-08" },
  },
];

describe("path rules", () => {
  it("declares the three protected path rules", () => {
    expect(PATH_RULES.length).toBeGreaterThanOrEqual(3);
  });

  it("flags source PDFs, generated content and local files; passes the fixture and ordinary files", () => {
    const flagged = [
      "docs/input/sources/x.pdf",
      "content/generated/questions.json",
      "content/generated/images/G-055.png",
      "content/local/answer-resolutions.json",
    ];
    const allowed = [
      "content/fixture/questions.json",
      "content/fixture/images/G-055.png",
      "content/schema/questions.schema.json",
      "content/topic-mapping.json",
      "docs/input/sources/README.md",
      "lib/content/loader.ts",
    ];
    const v = findPathViolations([...flagged, ...allowed]);
    expect(v.map((x: { path: string }) => x.path).sort()).toEqual([...flagged].sort());
    for (const x of v) expect(typeof x.rule).toBe("string");
  });

  it("blocks every protected path whatever its content (OD-3): an empty local note, a generated readme", () => {
    const v = findPathViolations(["content/local/notes.txt", "content/generated/readme.txt", "content/local/.staging/questions.json"]);
    expect(v).toHaveLength(3);
  });
});

describe("text scan (local, OD-3)", () => {
  it("reports the path and the question ID, never the text", () => {
    const v = findTextViolations([{ path: "notes/copy.md", content: "Intro\nSynthetische Frage G-123\nOutro" }], catalogue);
    expect(v).toEqual([{ path: "notes/copy.md", questionId: "G-123" }]);
    expect(JSON.stringify(v)).not.toContain("Synthetische");
  });

  it("finds option texts and image descriptions and names the owning question", () => {
    const v = findTextViolations(
      [
        { path: "a.ts", content: 'const s = "Synthetische Antwort G-123 D";' },
        { path: "b.md", content: "Synthetische Bildbeschreibung BY-08" },
      ],
      catalogue,
    );
    expect(v).toEqual(expect.arrayContaining([{ path: "a.ts", questionId: "G-123" }, { path: "b.md", questionId: "BY-08" }]));
  });

  it("normalises whitespace and NBSP before matching", () => {
    const v = findTextViolations([{ path: "c.txt", content: "Synthetische Frage\n   G-123" }], catalogue);
    expect(v).toEqual([{ path: "c.txt", questionId: "G-123" }]);
  });

  it("ignores catalogue strings shorter than 20 normalised characters ('1949', 'Bayern')", () => {
    const v = findTextViolations([{ path: "lib/x.ts", content: 'const year = "1949"; const land = "Bayern";' }], catalogue);
    expect(v).toEqual([]);
  });

  it("a clean file gives no violation", () => {
    expect(findTextViolations([{ path: "README.md", content: "# Setup\nnpm run content:ingest\n" }], catalogue)).toEqual([]);
  });
});

describe(".gitignore covers source, output and local folders (FR-87, FR-89)", () => {
  it("git check-ignore reports the 3 paths", () => {
    const paths = ["docs/input/sources/example.pdf", "content/generated/example.json", "content/local/answer-resolutions.json"];
    const r = spawnSync("git", ["check-ignore", ...paths], { cwd: REPO_ROOT, encoding: "utf8" });
    expect(r.status).toBe(0);
    expect(r.stdout.trim().split("\n").sort()).toEqual([...paths].sort());
  });
});

// @trace FR-87, FR-89
