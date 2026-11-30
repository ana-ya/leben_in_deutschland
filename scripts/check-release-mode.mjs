// PROJECT ADDITION (2026-11-30, framework defect F-12): phase-aware release mode for CI.
//
//   node scripts/check-release-mode.mjs            → prints "--release" or "" on stdout
//   node scripts/check-release-mode.mjs --explain  → also prints the reason on stderr
//
// The factory CI template passes `--release` to check-traceability/check-trajectory on
// every push to main. Release mode makes requirements (G1) and the capability plan
// (G3) mandatory and forbids active OpenSpec changes. So main is red from the first
// Phase 0 push, and the only "fix" left to a project is to drop the flag. That would
// disable release hygiene permanently.
//
// This selector turns release mode on from EVIDENCE that the project has reached the
// stage where release hygiene applies. Any one condition is enough, and the result is
// never switched back off:
//   1. docs/mvp-capability-plan.md exists (G3 artifact: slices are about to land);
//   2. any OpenSpec change exists, active or archived (slice work has begun);
//   3. docs/current-state.md claims Phase >= 4 (header; gate-status forbids the
//      header outrunning computed gates).
// Deleting the plan or the changes to dodge release mode is a visible diff, and the
// integrity lock covers this file (scripts/check-*.mjs).
//
// Before that point, check-traceability still runs WITHOUT --release in CI: FR-chain
// checks run as soon as docs/requirements.md exists (Phase 1+), and only the
// release-only mandates (plan presence, no active changes) wait.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const explain = process.argv.includes("--explain");
const reasons = [];

if (existsSync(join(root, "docs", "mvp-capability-plan.md"))) reasons.push("docs/mvp-capability-plan.md exists (G3)");

const changesDir = join(root, "openspec", "changes");
const listDirs = (dir) => {
  try {
    return readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  } catch {
    return [];
  }
};
const active = listDirs(changesDir).filter((n) => n !== "archive");
const archived = listDirs(join(changesDir, "archive"));
if (active.length || archived.length) reasons.push(`OpenSpec changes exist (${active.length} active, ${archived.length} archived)`);

try {
  const state = readFileSync(join(root, "docs", "current-state.md"), "utf8");
  const m = state.match(/\*\*Current phase:\*\*\s*Phase\s*(\d+)/i);
  if (m && Number(m[1]) >= 4) reasons.push(`docs/current-state.md claims Phase ${m[1]}`);
} catch {
  /* no handoff file: no phase claim */
}

const on = reasons.length > 0;
process.stdout.write(on ? "--release" : "");
if (explain) {
  console.error(
    on
      ? `release mode ON: ${reasons.join("; ")}`
      : "release mode OFF: no capability plan, no OpenSpec changes, phase < 4 (pre-release phases; FR-chain checks still run once requirements exist)",
  );
}
