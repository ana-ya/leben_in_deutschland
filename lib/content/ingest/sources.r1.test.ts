// Task 7.1 (review round 1) — F10 version check: the Stand pattern tolerates whitespace inside the date
// (design D5 F10: /Stand\s*:?\s*07\s*\.\s*05\s*\.\s*2025/). The "layout changed" versus "wrong file"
// message distinction is asserted end to end in tests/content/ingest.int.test.ts (round 1 block).
import { describe, expect, it } from "vitest";
import { checkStand } from "./sources.ts";

describe("checkStand tolerates whitespace from text extraction (F10)", () => {
  it.each([
    "Stand: 07. 05. 2025",
    "Stand 07 .05 .2025",
    "Stand : 07.05.2025",
    "Stand:07.05.2025",
    "Stand:\n07.05.\n2025",
    "Stand : 07.05.2025",
  ])("accepts %j", (t) => {
    expect(checkStand(t)).toBe(true);
  });

  it.each(["Stand 07.05.2024", "Stand: 07. 05. 2024", "Stand 0 7.05.2025", "Stand 07.5.2025", "Stand - 07.05.2025", "Stan d 07.05.2025"])(
    "still rejects %j",
    (t) => {
      expect(checkStand(t)).toBe(false);
    },
  );
});

// @trace FR-84
