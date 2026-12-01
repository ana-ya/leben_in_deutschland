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
// stage where release hygiene applies. Any one condition is enough:
//   1. docs/mvp-capability-plan.md exists (G3 artifact: slices are about to land);
//   2. any OpenSpec change exists, active or archived (slice work has begun);
//   3. docs/current-state.md claims Phase >= 4 (header; gate-status forbids the
//      header outrunning computed gates).
//
// PD-12: release mode must not silently deactivate. Each condition is also checked in
// git HISTORY (the ancestry of HEAD, merges included): if the plan, a real OpenSpec
// change (a directory, never the tracked archive/.gitkeep) or a Phase >= 4 header was
// EVER committed, release mode stays ON even after the files are deleted — so deleting
// them makes `--release` fail (e.g. missing plan) instead of switching the hygiene off.
// When no condition holds in the tree and history cannot be read (not a git work tree,
// a shallow clone, or any failing git query), the selector FAILS CLOSED: nothing on
// stdout, a reason on stderr, exit 2. CI therefore needs the full
// history (ci.yml checkout fetch-depth: 0) and a release step that propagates the exit
// code. Regression: tests/ci-release-mode.test.mjs. The integrity lock covers this file.
//
// Before that point, check-traceability still runs WITHOUT --release in CI: FR-chain
// checks run as soon as docs/requirements.md exists (Phase 1+), and only the
// release-only mandates (plan presence, no active changes) wait.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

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

// PD-12: history check (only needed when the tree itself shows no trigger).
// Scope: the ANCESTRY OF HEAD (the commit under test; on a PR, the merge commit), never
// --all, so an unmerged branch (e.g. a plan draft) cannot switch release mode on for
// others. Every query is bounded (-n 1, path- or pickaxe-limited) and includes merge
// commits (-m), so output stays tiny on any history and a trigger introduced only in a
// merge resolution is still seen. Any git failure FAILS CLOSED — an unread history is
// never treated as "never committed".
let gitCwd = root;
const git = (args) => spawnSync("git", args, { cwd: gitCwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
const failClosed = (why) => {
  console.error(`release mode UNKNOWN: ${why}. Fails closed (PD-12): a deleted capability plan, OpenSpec change or Phase >= 4 record could not be ruled out.`);
  process.exit(2);
};
if (reasons.length === 0) {
  const inside = git(["rev-parse", "--is-inside-work-tree"]);
  if (inside.error || inside.status !== 0 || inside.stdout.trim() !== "true") failClosed("not a git work tree");
  const shallow = git(["rev-parse", "--is-shallow-repository"]);
  if (shallow.error || shallow.status !== 0) failClosed("cannot tell whether the clone is shallow");
  if (shallow.stdout.trim() === "true") failClosed("shallow clone (history incomplete; CI checkout needs fetch-depth: 0)");
  const top = git(["rev-parse", "--show-toplevel"]);
  if (top.error || top.status !== 0 || !top.stdout.trim()) failClosed("cannot resolve the repository root");
  gitCwd = top.stdout.trim(); // pathspecs below are relative to the repository root, whatever the cwd
  const head = git(["rev-parse", "--verify", "-q", "HEAD"]);
  if (head.status === 0 && head.stdout.trim()) {
    // A repository with commits: ask each trigger's history question once.
    const firstHit = (label, args) => {
      const r = git(["log", "HEAD", "-m", "-n", "1", "--format=%h", ...args]);
      if (r.error || r.status !== 0) failClosed(`git log for ${label} failed (${r.error ? r.error.code : `exit ${r.status}`}: ${(r.stderr || "").trim().split("\n")[0]})`);
      return r.stdout.trim().split("\n")[0];
    };
    const plan = firstHit("the capability plan", ["--", "docs/mvp-capability-plan.md"]);
    if (plan) reasons.push(`docs/mvp-capability-plan.md was committed before (${plan}; deleting it does not switch release mode off)`);
    // An OpenSpec change = a directory under openspec/changes/ or openspec/changes/archive/
    // (same definition as the tree check above); loose files such as archive/.gitkeep never count.
    const change = firstHit("OpenSpec changes", ["--", ":(glob)openspec/changes/*/**", ":(exclude,glob)openspec/changes/*", ":(exclude,glob)openspec/changes/archive/*"]);
    if (change) reasons.push(`an OpenSpec change was committed before (${change})`);
    // The handoff header line at Phase >= 4, case-insensitive like the tree check.
    const phase = firstHit("the phase record", ["-i", "-G", "\\*\\*Current phase:\\*\\*[[:space:]]*Phase[[:space:]]*([4-9]|[1-9][0-9]+)", "--", "docs/current-state.md"]);
    if (phase) reasons.push(`docs/current-state.md claimed Phase >= 4 before (${phase})`);
  } else {
    // HEAD does not resolve. Only a repository with no commits on ANY ref may stay OFF;
    // a dangling/corrupt HEAD or an orphan branch beside existing history fails closed.
    const any = git(["rev-list", "-n", "1", "--all"]);
    if (any.error || any.status !== 0) failClosed("cannot resolve HEAD or list commits");
    if (any.stdout.trim()) failClosed("HEAD does not resolve but the repository has commits (orphan branch or broken HEAD)");
  } // a repository with no commits at all: nothing was ever committed, OFF is correct.
}

const on = reasons.length > 0;
process.stdout.write(on ? "--release" : "");
if (explain) {
  console.error(
    on
      ? `release mode ON: ${reasons.join("; ")}`
      : "release mode OFF: no capability plan, no OpenSpec changes, phase < 4, and none of them ever committed (pre-release phases; FR-chain checks still run once requirements exist)",
  );
}
