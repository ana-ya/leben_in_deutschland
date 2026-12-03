import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = process.cwd();
const ci = readFileSync(join(root, ".github/workflows/ci.yml"), "utf8");

test("PD-16 PR validation invokes the reviewed incremental acceptance scope", () => {
  assert.match(
    ci,
    /check-acceptance-methods\.mjs\s+--mode=artifact\s+--change\s+add-content-foundation\s+--incremental/,
    "PR CI must consume the reviewed PD-16 applicability mechanism",
  );
});

test("PD-16 full acceptance remains a push-to-main release check", () => {
  assert.match(ci, /name: Final release acceptance[\s\S]*?check-acceptance-methods\.mjs\s+--mode=artifact/);
  assert.match(ci, /Final release acceptance[\s\S]*?github\.event_name\s*!=\s*'pull_request'/);
});
