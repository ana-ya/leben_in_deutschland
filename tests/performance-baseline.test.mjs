import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// @trace NFR-10
test("first-load JavaScript baseline records every current app route", () => {
  const baseline = JSON.parse(readFileSync("docs/qa/performance-baseline.json", "utf8"));
  assert.equal(baseline.buildTool, "Next.js 16.4.6 Turbopack");
  assert.ok(baseline.routes && Object.keys(baseline.routes).length > 0);
  for (const [route, record] of Object.entries(baseline.routes)) {
    assert.match(route, /^\//);
    assert.ok(Number.isInteger(record.firstLoadJavaScriptBytes) && record.firstLoadJavaScriptBytes > 0);
    assert.ok(Array.isArray(record.chunks) && record.chunks.length > 0);
    assert.equal(record.chunks.reduce((sum, chunk) => sum + chunk.bytes, 0), record.firstLoadJavaScriptBytes);
  }
});
