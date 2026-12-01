// Guards the owner decision of 2026-12-01: "Ensure the live check:vision command becomes a mandatory CI check
// when screenshot evidence becomes due in slice 2."
//
//   node tests/ci-vision-wiring.test.mjs
//
// Rule: once the plan's slice 2 (add-app-shell) is archived, .github/workflows/ci.yml must run
// `npm run check:vision` as a blocking step (no continue-on-error, no `|| true`). Before that, nothing is due.
// The rule is exercised on throwaway fixtures (red/green) and then applied to THIS repository.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function sliceName(root, n) {
  const plan = readFileSync(join(root, "docs/mvp-capability-plan.md"), "utf8");
  const block = (plan.match(/<!--\s*slice-table:start\s*-->([\s\S]*?)<!--\s*slice-table:end\s*-->/) || [])[1] ?? "";
  const m = block.match(new RegExp(`^\\|\\s*${n}\\s*\\|\\s*\`(add-[a-z0-9-]+)\``, "m"));
  if (!m) throw new Error(`plan slice table has no slice ${n}`);
  return m[1];
}
function evaluate(root) {
  const name = sliceName(root, 2);
  const archive = join(root, "openspec/changes/archive");
  const archived = existsSync(archive) && readdirSync(archive).some((e) => e.replace(/^\d{4}-\d{2}-\d{2}-/, "") === name);
  if (!archived) return { ok: true, msg: `slice 2 (${name}) not archived yet — check:vision not yet due in CI` };
  const ci = readFileSync(join(root, ".github/workflows/ci.yml"), "utf8");
  const steps = ci.split(/\n(?=\s*-\s+(?:name|uses|run):)/);
  const step = steps.find((st) => /npm run check:vision\b/.test(st));
  if (!step) return { ok: false, msg: `slice 2 (${name}) is archived but ci.yml has no step running \`npm run check:vision\`` };
  if (/continue-on-error:\s*true/.test(step) || /check:vision[^\n]*\|\|\s*(true|:|exit 0)/.test(step)) return { ok: false, msg: "ci.yml runs check:vision but does not let it fail the job (continue-on-error or || true)" };
  return { ok: true, msg: `slice 2 (${name}) archived and ci.yml runs check:vision as a blocking step` };
}

const PLAN = "# Plan\n<!-- slice-table:start -->\n| # | Change name |\n|---|---|\n| 2 | `add-app-shell` |\n<!-- slice-table:end -->\n";
const CI_WITHOUT = "jobs:\n  verify:\n    steps:\n      - name: Lint\n        run: npm run lint\n";
const CI_WITH = `${CI_WITHOUT}      - name: Vision evidence\n        run: npm run check:vision\n`;
const CI_SOFT = `${CI_WITHOUT}      - name: Vision evidence\n        run: npm run check:vision\n        continue-on-error: true\n`;
const CI_TRUE = `${CI_WITHOUT}      - name: Vision evidence\n        run: npm run check:vision || true\n`;
function fixture({ archived, ci }) {
  const d = mkdtempSync(join(tmpdir(), "ci-vision-wiring-"));
  mkdirSync(join(d, "docs"), { recursive: true });
  mkdirSync(join(d, ".github/workflows"), { recursive: true });
  writeFileSync(join(d, "docs/mvp-capability-plan.md"), PLAN);
  writeFileSync(join(d, ".github/workflows/ci.yml"), ci);
  if (archived) mkdirSync(join(d, "openspec/changes/archive/2026-12-05-add-app-shell"), { recursive: true });
  return d;
}
const cases = [
  { name: "slice 2 not archived, no CI step: not due (pass)", archived: false, ci: CI_WITHOUT, ok: true },
  { name: "slice 2 archived, no CI step: FAIL", archived: true, ci: CI_WITHOUT, ok: false },
  { name: "slice 2 archived, blocking CI step: pass", archived: true, ci: CI_WITH, ok: true },
  { name: "slice 2 archived, continue-on-error: FAIL", archived: true, ci: CI_SOFT, ok: false },
  { name: "slice 2 archived, `|| true`: FAIL", archived: true, ci: CI_TRUE, ok: false },
];
let failed = 0;
for (const c of cases) {
  const d = fixture(c);
  try {
    const r = evaluate(d);
    const pass = r.ok === c.ok;
    if (!pass) failed += 1;
    console.log(`${pass ? "PASS" : "FAIL"}  ${c.name}${pass ? "" : ` — got ${r.ok ? "ok" : "fail"}: ${r.msg}`}`);
  } finally {
    rmSync(d, { recursive: true, force: true });
  }
}
const real = evaluate(process.cwd());
if (!real.ok) failed += 1;
console.log(`${real.ok ? "PASS" : "FAIL"}  this repository: ${real.msg}`);
console.log(`\nScope: ${cases.length} fixture scenario(s) + this repository`);
console.log(`Result: ${failed ? `FAIL, ${failed}` : "PASS"}`);
process.exit(failed ? 1 : 0);
