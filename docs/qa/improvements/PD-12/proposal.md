# Improvement Proposal: improve-PD-12

- **Defect:** PD-12 (`docs/qa/process-defects.json`). Release mode deactivates silently. The selector is stateless:
  deleting `docs/mvp-capability-plan.md` (with no OpenSpec change and no Phase ≥ 4 record) turns release mode OFF, and
  CI stays green. Its own comment claimed "never switched back off". Found by the PR #1 CodeRabbit review; the wrong
  claim is correction COR-2.
- **Class / severity:** wrong-claim / P1
- **Status:** approved → landing in the single commit carrying `Refs: PD-12`. The defect stays "proposed" in
  `process-defects.json` until the next retro confirms the metric moved.

## Scope

**Changes:**

- `scripts/check-release-mode.mjs`. When nothing in the tree triggers release mode, the selector asks git history
  three bounded questions, scoped to the **ancestry of HEAD** (the commit under test; on a PR, the merge commit), merge
  commits included (`-m`):
  - was the capability plan ever committed?
  - was an OpenSpec change ever committed? A change is a directory under `openspec/changes/` or `archive/`, the same
    definition as the tree check; loose files such as `archive/.gitkeep` never count.
  - did the handoff header ever read `**Current phase:** Phase ≥ 4`? (pickaxe `-G`)

  Any "yes" keeps release mode ON, so deleting or lowering the triggers makes `--release` fail (for example on the
  missing plan) instead of switching the hygiene off. If history cannot be read, the selector **fails closed**: nothing
  on stdout, a reason on stderr, exit 2. That covers a missing work tree, a shallow clone, **any failing git query**,
  and a HEAD that does not resolve while commits exist on some ref. Only a repository with no commits at all stays
  OFF. Queries run from the repository root, and the phase check ignores case, like the tree check.
- `.github/workflows/ci.yml`. The release step assigns the selector's output before writing it. The old
  `echo "flag=$(…)"` swallowed a non-zero exit, so a fail-closed selector would still have produced an empty flag.

**Does NOT change:**

- what `--release` enforces;
- the tree triggers;
- the PR keying (PD-1);
- any check script other than the selector;
- the remaining backlog defects (PD-2–PD-11 stay open).

## Target files

1. `scripts/check-release-mode.mjs`, gate-bearing and locked.
2. `.github/workflows/ci.yml`, gate-bearing and locked: the release step only. It must move together with the
   selector: a fail-closed selector is inert while the step swallows its exit code.
3. `tests/ci-release-mode.test.mjs`: eleven PD-12 scenarios (20 in total). The selector runs through the real
   `id: release` step (`bash -eo pipefail`, as Actions runs it), fail-closed cases must exit 2 with "release mode
   UNKNOWN", and each history case must report its own trigger.
4. `factory-lock.json`: the re-seal.

## Exact diff (gate-bearing files)

```diff
diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml
index 47f9e05..369654e 100644
--- a/.github/workflows/ci.yml
+++ b/.github/workflows/ci.yml
@@ -46,7 +46,11 @@ jobs:
       - name: Gate regression tests (PD-1, release hygiene on pull requests)
         run: npm run test:gates
+      # PD-12: the selector fails closed (exit 2) when history is unreadable; assign first so
+      # bash -e stops the job — `echo "flag=$(…)"` would swallow the exit code.
       - name: Release mode (phase-aware)
         id: release
-        run: echo "flag=$(node scripts/check-release-mode.mjs --explain)" >> "$GITHUB_OUTPUT"
+        run: |
+          flag="$(node scripts/check-release-mode.mjs --explain)"
+          echo "flag=$flag" >> "$GITHUB_OUTPUT"
       - name: Traceability chain (and freshness of generated report)
         run: |
diff --git a/scripts/check-release-mode.mjs b/scripts/check-release-mode.mjs
index 7b65d31..5f05698 100644
--- a/scripts/check-release-mode.mjs
+++ b/scripts/check-release-mode.mjs
@@ -11,12 +11,20 @@
 //
 // This selector turns release mode on from EVIDENCE that the project has reached the
-// stage where release hygiene applies. Any one condition is enough, and the result is
-// never switched back off:
+// stage where release hygiene applies. Any one condition is enough:
 //   1. docs/mvp-capability-plan.md exists (G3 artifact: slices are about to land);
 //   2. any OpenSpec change exists, active or archived (slice work has begun);
 //   3. docs/current-state.md claims Phase >= 4 (header; gate-status forbids the
 //      header outrunning computed gates).
-// Deleting the plan or the changes to dodge release mode is a visible diff, and the
-// integrity lock covers this file (scripts/check-*.mjs).
+//
+// PD-12: release mode must not silently deactivate. Each condition is also checked in
+// git HISTORY (the ancestry of HEAD, merges included): if the plan, a real OpenSpec
+// change (a directory, never the tracked archive/.gitkeep) or a Phase >= 4 header was
+// EVER committed, release mode stays ON even after the files are deleted — so deleting
+// them makes `--release` fail (e.g. missing plan) instead of switching the hygiene off.
+// When no condition holds in the tree and history cannot be read (not a git work tree,
+// a shallow clone, or any failing git query), the selector FAILS CLOSED: nothing on
+// stdout, a reason on stderr, exit 2. CI therefore needs the full
+// history (ci.yml checkout fetch-depth: 0) and a release step that propagates the exit
+// code. Regression: tests/ci-release-mode.test.mjs. The integrity lock covers this file.
 //
 // Before that point, check-traceability still runs WITHOUT --release in CI: FR-chain
@@ -25,4 +33,5 @@
 import { existsSync, readFileSync, readdirSync } from "node:fs";
 import { join } from "node:path";
+import { spawnSync } from "node:child_process";
 
 const root = process.cwd();
@@ -52,4 +61,52 @@ try {
 }
 
+// PD-12: history check (only needed when the tree itself shows no trigger).
+// Scope: the ANCESTRY OF HEAD (the commit under test; on a PR, the merge commit), never
+// --all, so an unmerged branch (e.g. a plan draft) cannot switch release mode on for
+// others. Every query is bounded (-n 1, path- or pickaxe-limited) and includes merge
+// commits (-m), so output stays tiny on any history and a trigger introduced only in a
+// merge resolution is still seen. Any git failure FAILS CLOSED — an unread history is
+// never treated as "never committed".
+let gitCwd = root;
+const git = (args) => spawnSync("git", args, { cwd: gitCwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
+const failClosed = (why) => {
+  console.error(`release mode UNKNOWN: ${why}. Fails closed (PD-12): a deleted capability plan, OpenSpec change or Phase >= 4 record could not be ruled out.`);
+  process.exit(2);
+};
+if (reasons.length === 0) {
+  const inside = git(["rev-parse", "--is-inside-work-tree"]);
+  if (inside.error || inside.status !== 0 || inside.stdout.trim() !== "true") failClosed("not a git work tree");
+  const shallow = git(["rev-parse", "--is-shallow-repository"]);
+  if (shallow.error || shallow.status !== 0) failClosed("cannot tell whether the clone is shallow");
+  if (shallow.stdout.trim() === "true") failClosed("shallow clone (history incomplete; CI checkout needs fetch-depth: 0)");
+  const top = git(["rev-parse", "--show-toplevel"]);
+  if (top.error || top.status !== 0 || !top.stdout.trim()) failClosed("cannot resolve the repository root");
+  gitCwd = top.stdout.trim(); // pathspecs below are relative to the repository root, whatever the cwd
+  const head = git(["rev-parse", "--verify", "-q", "HEAD"]);
+  if (head.status === 0 && head.stdout.trim()) {
+    // A repository with commits: ask each trigger's history question once.
+    const firstHit = (label, args) => {
+      const r = git(["log", "HEAD", "-m", "-n", "1", "--format=%h", ...args]);
+      if (r.error || r.status !== 0) failClosed(`git log for ${label} failed (${r.error ? r.error.code : `exit ${r.status}`}: ${(r.stderr || "").trim().split("\n")[0]})`);
+      return r.stdout.trim().split("\n")[0];
+    };
+    const plan = firstHit("the capability plan", ["--", "docs/mvp-capability-plan.md"]);
+    if (plan) reasons.push(`docs/mvp-capability-plan.md was committed before (${plan}; deleting it does not switch release mode off)`);
+    // An OpenSpec change = a directory under openspec/changes/ or openspec/changes/archive/
+    // (same definition as the tree check above); loose files such as archive/.gitkeep never count.
+    const change = firstHit("OpenSpec changes", ["--", ":(glob)openspec/changes/*/**", ":(exclude,glob)openspec/changes/*", ":(exclude,glob)openspec/changes/archive/*"]);
+    if (change) reasons.push(`an OpenSpec change was committed before (${change})`);
+    // The handoff header line at Phase >= 4, case-insensitive like the tree check.
+    const phase = firstHit("the phase record", ["-i", "-G", "\\*\\*Current phase:\\*\\*[[:space:]]*Phase[[:space:]]*([4-9]|[1-9][0-9]+)", "--", "docs/current-state.md"]);
+    if (phase) reasons.push(`docs/current-state.md claimed Phase >= 4 before (${phase})`);
+  } else {
+    // HEAD does not resolve. Only a repository with no commits on ANY ref may stay OFF;
+    // a dangling/corrupt HEAD or an orphan branch beside existing history fails closed.
+    const any = git(["rev-list", "-n", "1", "--all"]);
+    if (any.error || any.status !== 0) failClosed("cannot resolve HEAD or list commits");
+    if (any.stdout.trim()) failClosed("HEAD does not resolve but the repository has commits (orphan branch or broken HEAD)");
+  } // a repository with no commits at all: nothing was ever committed, OFF is correct.
+}
+
 const on = reasons.length > 0;
 process.stdout.write(on ? "--release" : "");
@@ -58,5 +115,5 @@ if (explain) {
     on
       ? `release mode ON: ${reasons.join("; ")}`
-      : "release mode OFF: no capability plan, no OpenSpec changes, phase < 4 (pre-release phases; FR-chain checks still run once requirements exist)",
+      : "release mode OFF: no capability plan, no OpenSpec changes, phase < 4, and none of them ever committed (pre-release phases; FR-chain checks still run once requirements exist)",
   );
 }
```

## Expected metric movement

- **Metric:** silent release-mode deactivations (deleting a trigger turns the hygiene off with CI green).
- **Current:** possible by construction (red runs below).
- **Expected after fix:** 0. Deleting the plan, the plan **and** the phase record, only a change, or only lowering
  the phase keeps release mode ON, and traceability fails. An unreadable history fails the CI step.
- **Verified by:** `npm run test:gates` in every CI run, and the next retro.

## EXECUTED red→green proof

**Red:** the final 20-scenario test against the **locked** selector and `ci.yml` (before PD-12). All 9 deactivation and
fail-closed scenarios fail. The 11 others pass: the existing PD-1 scenarios and the two new guards (an unmerged plan
branch, loose files under `openspec/changes/`).

```text
$ node tests/ci-release-mode.test.mjs   # final 20-scenario test against the LOCKED selector and ci.yml (HEAD 1901bba, before PD-12)
PASS  PR → main, unarchived change: release hygiene FAILS on the PR
PASS  PR → master, unarchived change: release hygiene FAILS on the PR
PASS  PR → main, archived change with clean review: PASSES
PASS  PR → main, archived change without review evidence: trajectory FAILS on the PR
PASS  PR → main as CI checks it out (merge commit, full history), archived slice with trailer on an earlier commit: PASSES
PASS  PR → feature branch (stacked PR), unarchived change: no release flag
PASS  PR → main before the capability plan (Phases 0–2): no release flag
FAIL  PD-12: plan committed, then deleted (no changes, no phase record): release stays ON and traceability FAILS
      expected flag="--release" traceability=fail [plan-ownership] trajectory=pass; got flag=""/"" traceability=pass trajectory=pass
FAIL  PD-12: plan AND Phase 4 record committed, then both deleted: release stays ON and traceability FAILS
      expected flag="--release" traceability=fail [plan-ownership] trajectory=pass; got flag=""/"" traceability=pass trajectory=pass
FAIL  PD-12: shallow checkout after the plan was deleted (history unreadable): the CI release step FAILS closed
      expected the release step to fail; it succeeded with flag="": release mode OFF: no capability plan, no OpenSpec changes, phase < 4 (pre-release phases; FR-chain checks still run once requirements exist)
FAIL  PD-12: only a Phase 4 record was ever committed, then lowered to Phase 3 (no plan, no change): release stays ON
      expected the selector's reason to include "claimed Phase >= 4 before"; got: release mode OFF: no capability plan, no OpenSpec changes, phase < 4 (pre-release phases; FR-chain checks still run once requirements exist)
FAIL  PD-12: lower-case "**current phase:** phase 4" header raised then lowered: release stays ON (case-insensitive, like the tree check)
      expected the selector's reason to include "claimed Phase >= 4 before"; got: release mode OFF: no capability plan, no OpenSpec changes, phase < 4 (pre-release phases; FR-chain checks still run once requirements exist)
FAIL  PD-12: only an OpenSpec change was ever committed, then deleted (no plan, no phase record): release stays ON
      expected the selector's reason to include "an OpenSpec change was committed before"; got: release mode OFF: no capability plan, no OpenSpec changes, phase < 4 (pre-release phases; FR-chain checks still run once requirements exist)
FAIL  PD-12: Phase 4 claim buried under > 1 MiB of later handoff edits: release stays ON (bounded queries)
      expected the selector's reason to include "claimed Phase >= 4 before"; got: release mode OFF: no capability plan, no OpenSpec changes, phase < 4 (pre-release phases; FR-chain checks still run once requirements exist)
FAIL  PD-12: Phase 4 claim that exists only in a merge commit (evil merge), later lowered: release stays ON
      expected the selector's reason to include "claimed Phase >= 4 before"; got: release mode OFF: no capability plan, no OpenSpec changes, phase < 4 (pre-release phases; FR-chain checks still run once requirements exist)
PASS  PD-12: a plan on an UNMERGED branch does not switch release mode on for PRs into main
PASS  PD-12 guard: loose files under openspec/changes (archive/.gitkeep, README.md, archive/.DS_Store) never count: release stays OFF
FAIL  PD-12: not a git work tree: the CI release step FAILS closed
      expected the release step to fail; it succeeded with flag="": release mode OFF: no capability plan, no OpenSpec changes, phase < 4 (pre-release phases; FR-chain checks still run once requirements exist)
PASS  push → main, unarchived change: still FAILS (unchanged behaviour)
PASS  push → feature branch, unarchived change: no release flag (unchanged)

Scope: 20 scenario(s)
Result: FAIL, 9 scenario(s)
exit=1
```

**Review-gate round 1** (`review-findings.json`) found that the **first** PD-12 implementation still had silent
deactivation paths. The reviewer reproduced each one in throwaway repos:

- unchecked `git log` results, including an `ENOBUFS` truncation once the `-p` history of `current-state.md` passed 1 MiB;
- a Phase 4 claim made only in a merge resolution;
- `--all` turning release mode on because of an unmerged branch.

The final scenarios "> 1 MiB of later handoff edits", "only in a merge commit" and "plan on an UNMERGED branch" turn
those reproductions into regressions.

**Review-gate round 2** found four more small items, all fixed:

- **Case:** the phase pickaxe was case-sensitive while the tree check is not. Fixed with `-i`, plus a lower-case
  raised-then-lowered scenario.
- **Unresolvable HEAD:** it was treated as an empty repository. Now it stays OFF only when no ref has any commit;
  an orphan branch or broken HEAD fails closed. A manual probe exits 2 on an orphan branch and 0 in an empty repo.
- **Working directory:** git queries now run from the repository root.
- **Non-git test:** it pins `GIT_CEILING_DIRECTORIES`.

**Green:** the same test after the final diff above:

```text
$ node tests/ci-release-mode.test.mjs   # after PD-12 incl. review rounds 1-2
PASS  PR → main, unarchived change: release hygiene FAILS on the PR
PASS  PR → master, unarchived change: release hygiene FAILS on the PR
PASS  PR → main, archived change with clean review: PASSES
PASS  PR → main, archived change without review evidence: trajectory FAILS on the PR
PASS  PR → main as CI checks it out (merge commit, full history), archived slice with trailer on an earlier commit: PASSES
PASS  PR → feature branch (stacked PR), unarchived change: no release flag
PASS  PR → main before the capability plan (Phases 0–2): no release flag
PASS  PD-12: plan committed, then deleted (no changes, no phase record): release stays ON and traceability FAILS
PASS  PD-12: plan AND Phase 4 record committed, then both deleted: release stays ON and traceability FAILS
PASS  PD-12: shallow checkout after the plan was deleted (history unreadable): the CI release step FAILS closed
PASS  PD-12: only a Phase 4 record was ever committed, then lowered to Phase 3 (no plan, no change): release stays ON
PASS  PD-12: lower-case "**current phase:** phase 4" header raised then lowered: release stays ON (case-insensitive, like the tree check)
PASS  PD-12: only an OpenSpec change was ever committed, then deleted (no plan, no phase record): release stays ON
PASS  PD-12: Phase 4 claim buried under > 1 MiB of later handoff edits: release stays ON (bounded queries)
PASS  PD-12: Phase 4 claim that exists only in a merge commit (evil merge), later lowered: release stays ON
PASS  PD-12: a plan on an UNMERGED branch does not switch release mode on for PRs into main
PASS  PD-12 guard: loose files under openspec/changes (archive/.gitkeep, README.md, archive/.DS_Store) never count: release stays OFF
PASS  PD-12: not a git work tree: the CI release step FAILS closed
PASS  push → main, unarchived change: still FAILS (unchanged behaviour)
PASS  push → feature branch, unarchived change: no release flag (unchanged)

Scope: 20 scenario(s)
Result: PASS
exit=0
```

The repository itself still reports `release mode OFF … and none of them ever committed`: no plan, change or Phase ≥ 4
header has ever been committed here, so Phases 0–2 stay unaffected.

## Rollback (one revert)

- **Single commit:** yes, the selector, the CI step, the test and the re-seal together. Rollback is `git revert <sha>`.
- **State to clean up on revert:** none.
- **Ladder position:** hard. It applies the existing release hygiene to a deletion path.

## Known limits (stated, not fixed)

- Rewriting history to erase the plan's commits (for example a force-push of a filtered history) also erases the
  evidence. That is outside a CI check's reach. Branch protection on `main` is the control for it.
- The history check reads only the ancestry of the commit under test, so unmerged branches never count. A trigger
  committed on a branch reaches `main` only by merging, and then it is in the ancestry.

## Approval & trailer convention

- **Human approver:** the project owner, in chat, 2026-12-01 (Europe/Berlin):

  > Fix PD-12 using the native Project Factory improvement workflow, including test-first RED evidence,
  > implementation, independent review and integrity resealing.
  >
  > Ensure release mode cannot silently deactivate, including when both the capability plan and phase record are removed.

- **Review gate:** a fresh `code-reviewer`; result in `docs/qa/improvements/PD-12/review-findings.json`.
- **Location:** `docs/qa/improvements/PD-12/`, not `openspec/changes/`, because of PD-4 (as for PD-1).
- **Landing commit trailer:** `Refs: PD-12`, with the integrity re-seal in the same commit.
