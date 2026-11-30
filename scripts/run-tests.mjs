// Test-layer runner with the factory's three-valued stdout contract.
//
//   node scripts/run-tests.mjs <unit|integration|e2e> [--coverage]
//
// Asks the real runner (Vitest / Playwright) how many test files the layer
// has. With none, it prints "Scope: 0 test file(s)" + "Result: SKIP-pending"
// and exits 0. qa-verify then classifies the member as SKIP-pending
// pre-phase and NOT-EARNED once product code exists, so this never becomes a
// vacuous PASS. With tests present, it runs them and passes the exit code
// through. Using `--passWithNoTests` instead would print a bare green over
// zero tests (lesson: vacuous-pass-not-earned).
import { spawnSync } from "node:child_process";

const [layer, ...rest] = process.argv.slice(2);
const coverage = rest.includes("--coverage");
const LAYERS = ["unit", "integration", "e2e"];
if (!LAYERS.includes(layer)) {
  console.error(`usage: node scripts/run-tests.mjs <${LAYERS.join("|")}> [--coverage]`);
  process.exit(2);
}

const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const run = (args, capture) =>
  spawnSync(npx, args, { stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit", encoding: "utf8" });

function countFiles() {
  if (layer === "e2e") {
    const r = run(["playwright", "test", "--list"], true);
    const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
    if (/No tests found/i.test(out)) return 0;
    const m = out.match(/Total:\s*\d+\s+tests?\s+in\s+(\d+)\s+files?/i);
    if (r.status !== 0 || !m) {
      console.error(out);
      console.error("run-tests: could not list Playwright tests (see output above).");
      process.exit(r.status || 1);
    }
    return Number(m[1]);
  }
  const r = run(["vitest", "list", "--project", layer, "--filesOnly", "--json"], true);
  if (r.status !== 0) {
    console.error(`${r.stdout ?? ""}${r.stderr ?? ""}`);
    console.error(`run-tests: could not list Vitest '${layer}' tests (see output above).`);
    process.exit(r.status || 1);
  }
  const json = r.stdout.slice(r.stdout.indexOf("["));
  return JSON.parse(json).length;
}

const files = countFiles();
console.log(`Scope: ${files} test file(s) in layer '${layer}'`);
if (files === 0) {
  console.log(`SKIP  no ${layer} tests yet — written test-first per slice (Phase 4).`);
  console.log("Result: SKIP-pending");
  process.exit(0);
}

const args =
  layer === "e2e"
    ? ["playwright", "test"]
    : ["vitest", "run", "--project", layer, ...(coverage ? ["--coverage"] : [])];
const r = run(args, false);
process.exit(r.status ?? 1);
