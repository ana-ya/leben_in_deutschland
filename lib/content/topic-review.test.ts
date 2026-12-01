// Task 2.5 — topic review file (FR-82) and mapping/review consistency (FR-7).
// Contract for lib/content/topic-review.ts:
//   parseTopicReview(markdown: string): { rows: { id; proposed; decision }[]; errors: string[] }
//     Reads the table `| ID | Proposed topic | Owner decision |`. Cells hold a question ID,
//     a topic key (politik | geschichte | gesellschaft) and a topic key or empty (undecided).
//     Any other column or any free text in a cell is an error (FR-82: no content text).
//   checkTopicReview(mapping: {schemaVersion, entries}, rows): CheckResult[]   (shape of validate.ts)
//     flagged entries ↔ rows 1:1, every decision made, the mapping topic equals the decision.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkTopicReview, parseTopicReview } from "./topic-review.ts";
import { topicMappingSchema } from "./schema.ts";
import { FIXTURE_DIR, REPO_ROOT, failing, failingIds, type CheckLike } from "../../tests/helpers/content-fixture.ts";

const table = (rows: string[][], header = ["ID", "Proposed topic", "Owner decision"]) =>
  [
    "# Topic review",
    "",
    "Flagged assignments, by question ID only.",
    "",
    `| ${header.join(" | ")} |`,
    `|${header.map(() => "---").join("|")}|`,
    ...rows.map((r) => `| ${r.join(" | ")} |`),
    "",
  ].join("\n");

type Flag = "none" | "low-confidence" | "ambiguous";
const mapping = (entries: [string, string, Flag][]) => ({
  schemaVersion: 1,
  entries: entries.map(([id, topic, flag]) => ({ id, topic, flag })),
});

const check = (m: ReturnType<typeof mapping>, md: string) => {
  const parsed = parseTopicReview(md);
  expect(parsed.errors).toEqual([]);
  return checkTopicReview(m, parsed.rows) as CheckLike[];
};

describe("parseTopicReview", () => {
  it("parses the review table into rows of ID, proposed topic and decision", () => {
    const r = parseTopicReview(table([["G-050", "gesellschaft", "politik"], ["G-100", "geschichte", ""]]));
    expect(r.errors).toEqual([]);
    expect(r.rows).toEqual([
      { id: "G-050", proposed: "gesellschaft", decision: "politik" },
      { id: "G-100", proposed: "geschichte", decision: "" },
    ]);
  });

  it("a table with an extra column is an error (rows contain only ID, proposed topic and decision)", () => {
    const r = parseTopicReview(table([["G-050", "gesellschaft", "politik", "Synthetische Frage G-050"]], ["ID", "Proposed topic", "Owner decision", "Text"]));
    expect(r.errors.length).toBeGreaterThan(0);
  });

  it("free text in a cell is an error and the error does not repeat the text", () => {
    const r = parseTopicReview(table([["G-050", "Synthetische Frage G-050", "politik"]]));
    expect(r.errors.length).toBeGreaterThan(0);
    expect(r.errors.join("\n")).not.toContain("Synthetische Frage G-050");
  });

  it("a cell that is not a question ID is an error", () => {
    const r = parseTopicReview(table([["Frage fünfzig", "gesellschaft", "politik"]]));
    expect(r.errors.length).toBeGreaterThan(0);
  });
});

describe("checkTopicReview (FR-82)", () => {
  const m = mapping([
    ["G-001", "politik", "none"],
    ["G-050", "politik", "ambiguous"],
    ["G-100", "geschichte", "low-confidence"],
  ]);

  it("flagged entries and review rows that correspond 1:1 with decisions reflected pass", () => {
    const checks = check(m, table([["G-050", "gesellschaft", "politik"], ["G-100", "geschichte", "geschichte"]]));
    expect(checks.length).toBeGreaterThan(0);
    expect(failing(checks)).toEqual([]);
  });

  it("a flagged entry without a review row fails and names the ID", () => {
    const checks = check(m, table([["G-050", "gesellschaft", "politik"]]));
    expect(failingIds(checks)).toContain("G-100");
  });

  it("a review row for an unflagged ID fails and names the ID", () => {
    const checks = check(m, table([["G-001", "politik", "politik"], ["G-050", "gesellschaft", "politik"], ["G-100", "geschichte", "geschichte"]]));
    expect(failingIds(checks)).toContain("G-001");
  });

  it("two rows for the same flagged ID fail and name the ID", () => {
    const checks = check(m, table([["G-050", "gesellschaft", "politik"], ["G-050", "gesellschaft", "politik"], ["G-100", "geschichte", "geschichte"]]));
    expect(failingIds(checks)).toContain("G-050");
  });

  it("an empty decision fails the check and names the ID", () => {
    const checks = check(m, table([["G-050", "gesellschaft", "politik"], ["G-100", "geschichte", ""]]));
    expect(failingIds(checks)).toContain("G-100");
  });

  it("an overriding decision (gesellschaft → politik) passes only if the mapping says politik", () => {
    const md = table([["G-050", "gesellschaft", "politik"], ["G-100", "geschichte", "geschichte"]]);
    expect(failing(check(m, md))).toEqual([]);
    const stale = mapping([
      ["G-001", "politik", "none"],
      ["G-050", "gesellschaft", "ambiguous"],
      ["G-100", "geschichte", "low-confidence"],
    ]);
    const checks = check(stale, md);
    expect(failingIds(checks)).toContain("G-050");
  });

  it("no flags passes with 0 rows", () => {
    const none = mapping([["G-001", "politik", "none"], ["G-002", "geschichte", "none"]]);
    const parsed = parseTopicReview(table([]));
    expect(parsed.rows).toEqual([]);
    const checks = checkTopicReview(none, parsed.rows) as CheckLike[];
    expect(checks.length).toBeGreaterThan(0);
    expect(failing(checks)).toEqual([]);
  });
});

describe("committed topic files", () => {
  it("OD-2: content/fixture/topic-mapping.json and topic-review.md pass, with every decision made", () => {
    const m = JSON.parse(readFileSync(join(FIXTURE_DIR, "topic-mapping.json"), "utf8"));
    expect(topicMappingSchema.safeParse(m).success).toBe(true);
    const parsed = parseTopicReview(readFileSync(join(FIXTURE_DIR, "topic-review.md"), "utf8"));
    expect(parsed.errors).toEqual([]);
    expect(parsed.rows.length).toBeGreaterThan(0);
    expect(parsed.rows.every((r: { decision: string }) => r.decision !== "")).toBe(true);
    const checks = checkTopicReview(m, parsed.rows) as CheckLike[];
    expect(failing(checks)).toEqual([]);
  });

  // The real files are committed by task 3.12 on the owner's machine (OD-2). Their completeness is checked
  // locally by `content:check` (task 2.11); here only the "IDs, topic keys, flags and decisions only" rule.
  const rootMapping = join(REPO_ROOT, "content", "topic-mapping.json");
  const rootReview = join(REPO_ROOT, "content", "topic-review.md");
  const present = existsSync(rootMapping) || existsSync(rootReview);
  if (!present) console.info("topic-review.test: root content/topic-mapping.json and topic-review.md not present yet (task 3.12) — content-only check skipped");

  it.skipIf(!present)("FR-7/FR-82: root content/topic-mapping.json and topic-review.md contain IDs, topic keys, flags and decisions only", () => {
    expect(existsSync(rootMapping), "both root files are committed together").toBe(true);
    expect(existsSync(rootReview), "both root files are committed together").toBe(true);
    expect(topicMappingSchema.safeParse(JSON.parse(readFileSync(rootMapping, "utf8"))).success).toBe(true);
    expect(parseTopicReview(readFileSync(rootReview, "utf8")).errors).toEqual([]);
  });
});

// @trace FR-7, FR-82
