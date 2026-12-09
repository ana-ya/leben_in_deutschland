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

test("PD-16 incremental acceptance runs after Playwright evidence exists", () => {
  const e2e = ci.indexOf("- name: E2E tests");
  const setup = ci.indexOf("- name: S0 setup E2E tests");
  const incremental = ci.indexOf("- name: Incremental acceptance (PD-16)");
  assert.ok(e2e >= 0 && setup >= 0 && incremental >= 0, "required CI steps must exist");
  assert.ok(e2e < incremental && setup < incremental, "acceptance must consume fresh Playwright evidence");
});

test("PD-16 full acceptance remains a push-to-main release check", () => {
  assert.match(ci, /name: Final release acceptance[\s\S]*?check-acceptance-methods\.mjs\s+--mode=artifact/);
  assert.match(ci, /Final release acceptance[\s\S]*?github\.event_name\s*!=\s*'pull_request'/);
});

// The archived-slice verdict is exercised in the hermetic fixture in
// pd16-acceptance.test.mjs. This file checks the workflow wiring only.
