# Improvement Proposal: improve-PD-1

- **Defect:** PD-1 (`docs/qa/process-defects.json`). CI never applies release-mode hygiene to pull requests. The flag
  expression keys on `github.ref_name`, which is `<n>/merge` on `pull_request` events. A PR that adds an unarchived
  OpenSpec change is green, and `main` turns red only after the merge (F-21,
  `docs/qa/phase-2/release-mode-timing.md` finding 3).
- **Class / severity:** check-too-weak / P1
- **Status:** approved → landing in the single commit carrying `Refs: PD-1`. Defect stays "proposed" in `process-defects.json` until the next retro confirms the metric moved.

## Scope

**Changes:** the condition in `.github/workflows/ci.yml` that decides whether the release-mode selector's flag is
passed to `check-traceability` and `check-trajectory`. Today the condition tests the branch the workflow runs on. After
the change it tests the branch being merged into (`github.base_ref`), and falls back to the running branch
(`github.ref_name`) on push events, where `base_ref` is empty. Pull requests into `main`/`master` then get the same
hygiene as pushes to them.

The review gate found a second, linked gap, which is fixed in the same change. `actions/checkout` defaults to a
single-commit checkout. On a PR that is the synthetic merge commit, so `check-trajectory` cannot see the `Slice:`
trailers of archived slices and would fail every PR, and every push to `main` too, once the first slice is archived.
Hence `fetch-depth: 0`. It is the same defect class: release hygiene that cannot work on the event it claims to cover.

**Does NOT change:**

- the selector's trigger logic (`scripts/check-release-mode.mjs`);
- what `--release` enforces;
- the G7 release flags (`--strict-tests`, `--strict-recordings`);
- any check script;
- the flag's name (PD-9, upstream).

Push behaviour on `main`/`master` and on feature branches is unchanged.

## Target files

1. `.github/workflows/ci.yml`, the gate-bearing file (flag expression, checkout `fetch-depth: 0`, regression step). It is
   integrity-locked, and the landing commit re-seals the lock.
2. `tests/ci-release-mode.test.mjs`, new. This is the red/green regression test the template requires, wired into CI
   through `package.json` → `test:gates`. The test cannot land separately: without the CI step the regression would
   not be guarded, and the step needs the test.
3. `package.json`, which adds one script entry (`test:gates`).
4. `factory-lock.json`, the re-seal (mechanical; it re-passes the 12 existing adaptation notes plus one for PD-1).

## Exact diff

This is the landed diff of the gate-bearing file. It was generated against the real `ci.yml`, replacing the auditor's sketch. It has
three parts:

1. Key the release flag on the merge target.
2. Check out the full history, so `check-trajectory` can see `Slice:` trailers. The review gate found that a PR's
   shallow merge-commit checkout hides them.
3. Run the regression test ahead of the gates, plus a `merge_group` note.

```diff
diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml
index 00052fb..47f9e05 100644
--- a/.github/workflows/ci.yml
+++ b/.github/workflows/ci.yml
@@ -20,4 +20,8 @@ jobs:
     steps:
       - uses: actions/checkout@v4
+        # PD-1: full history. check-trajectory reads `Slice:` trailers from git log;
+        # the default shallow checkout of a PR (one synthetic merge commit) hides them.
+        with:
+          fetch-depth: 0
       - uses: actions/setup-node@v4
         with:
@@ -35,4 +39,11 @@ jobs:
       # "--release" once the capability plan or any OpenSpec change exists, or the
       # handoff claims Phase >= 4; before that, traceability runs without it.
+      # PD-1 (F-21): the flag applies to the branch being merged INTO, so pull requests
+      # targeting main/master get the same hygiene as pushes to main (github.base_ref is
+      # set on pull_request events, empty on push). If a merge_group trigger is ever
+      # added, extend the expression: base_ref is empty there
+      # (use github.event.merge_group.base_ref). Regression: tests/ci-release-mode.test.mjs
+      - name: Gate regression tests (PD-1, release hygiene on pull requests)
+        run: npm run test:gates
       - name: Release mode (phase-aware)
         id: release
@@ -41,9 +52,9 @@ jobs:
         run: |
           node scripts/check-traceability.mjs --check-fresh
-          node scripts/check-traceability.mjs ${{ (github.ref_name == 'main' || github.ref_name == 'master') && steps.release.outputs.flag || '' }}
+          node scripts/check-traceability.mjs ${{ ((github.base_ref || github.ref_name) == 'main' || (github.base_ref || github.ref_name) == 'master') && steps.release.outputs.flag || '' }}
       - name: Trajectory process audit (and freshness)
         run: |
           node scripts/check-trajectory.mjs --check-fresh
-          node scripts/check-trajectory.mjs ${{ (github.ref_name == 'main' || github.ref_name == 'master') && steps.release.outputs.flag || '' }}
+          node scripts/check-trajectory.mjs ${{ ((github.base_ref || github.ref_name) == 'main' || (github.base_ref || github.ref_name) == 'master') && steps.release.outputs.flag || '' }}
       - name: Design tokens match design/klar/tokens.json (ADR-0003)
         run: npm run check:tokens
```

Plus `package.json`: `"test:gates": "node tests/ci-release-mode.test.mjs"`, and the new test file.

The workflow already triggers on `pull_request` (`on: pull_request:` at the top of `ci.yml`), so no trigger change is needed.
On a PR the checkout is the merge result, so the selector evaluates the tree as `main` would look after the merge.

## Expected metric movement

- **Metric:** release-hygiene coverage of `pull_request` runs. This is not yet a digest metric. The proxy is
  post-merge reds on `main` caused by unarchived changes.
- **Current:** 0 % of PRs into `main`/`master` run with the flag, by construction. Post-merge reds: 0 so far, because
  release mode is still OFF.
- **Expected after fix:** 100 % of PRs into `main`/`master` run with the flag whenever the selector says ON.
  Post-merge release-hygiene reds on `main` stay at 0 through Phase 3 and Phase 4.
- **Verified by:** the next retro. It checks the CI logs of the first PR after the capability plan lands, which must
  show the selector's flag passed to both checks.

## EXECUTED red→green proof

**Mechanism.** `tests/ci-release-mode.test.mjs` (plain Node, self-contained, exits non-zero on failure) reads the
**real** `ci.yml`. It extracts the `${{ … }}` flag expression from the `check-traceability` and `check-trajectory`
lines, evaluates it for each simulated GitHub event with a recursive-descent evaluator (`&&`/`||` value semantics,
case-insensitive `==`, no `eval`), and runs the real gate scripts in a throwaway git fixture. Instead of committed
`red/` and `green/` trees, the fixtures are built per scenario in a temp dir: plan present or absent, change
unarchived, archived with clean review, or archived without review evidence. The test removes them afterwards.

**Red: the final 9-scenario test against the locked `ci.yml` (before PD-1).** Five scenarios fail. Four are pull
requests into main/master that get no release flag. The fifth is the CI-checkout scenario.

```text
$ node tests/ci-release-mode.test.mjs   # against the locked ci.yml (HEAD 072d6d9), before PD-1
FAIL  PR → main, unarchived change: release hygiene FAILS on the PR
      expected flag="--release" traceability=fail [active-changes] trajectory=pass; got flag=""/"" traceability=pass trajectory=pass
FAIL  PR → master, unarchived change: release hygiene FAILS on the PR
      expected flag="--release" traceability=fail [active-changes] trajectory=pass; got flag=""/"" traceability=pass trajectory=pass
FAIL  PR → main, archived change with clean review: PASSES
      expected flag="--release" traceability=pass trajectory=pass; got flag=""/"" traceability=pass trajectory=pass
FAIL  PR → main, archived change without review evidence: trajectory FAILS on the PR
      expected flag="--release" traceability=pass trajectory=fail [review-evidence]; got flag=""/"" traceability=pass trajectory=pass
FAIL  PR → main as CI checks it out (merge commit, shallow clone), archived slice with trailer on an earlier commit: PASSES
      expected flag="--release" traceability=pass trajectory=pass; got flag=""/"" traceability=pass trajectory=pass
PASS  PR → feature branch (stacked PR), unarchived change: no release flag
PASS  PR → main before the capability plan (Phases 0–2): no release flag
PASS  push → main, unarchived change: still FAILS (unchanged behaviour)
PASS  push → feature branch, unarchived change: no release flag (unchanged)

Scope: 9 scenario(s)
Result: FAIL, 5 scenario(s)
exit=1
```

**Intermediate red, from the review gate's finding.** With the flag fix applied but the default shallow checkout,
the CI-checkout scenario still fails: the `Slice:` trailer sits on an earlier commit that a depth-1 clone of the merge
commit does not contain.

```text
$ node tests/ci-release-mode.test.mjs   # PR-flag fix applied, checkout still shallow (review finding)
PASS  PR → main, unarchived change: release hygiene FAILS on the PR
PASS  PR → master, unarchived change: release hygiene FAILS on the PR
PASS  PR → main, archived change with clean review: PASSES
PASS  PR → main, archived change without review evidence: trajectory FAILS on the PR
FAIL  PR → main as CI checks it out (merge commit, shallow clone), archived slice with trailer on an earlier commit: PASSES
      expected flag="--release" traceability=pass trajectory=pass; got flag="--release"/"--release" traceability=pass trajectory=fail
      FAIL  [trailer] 2026-12-01-add-fixture: no commit carries a "Slice: add-fixture" trailer
PASS  PR → feature branch (stacked PR), unarchived change: no release flag
PASS  PR → main before the capability plan (Phases 0–2): no release flag
PASS  push → main, unarchived change: still FAILS (unchanged behaviour)
PASS  push → feature branch, unarchived change: no release flag (unchanged)

Scope: 9 scenario(s)
Result: FAIL, 1 scenario(s)
exit=1
```

**Green: the same test after the full diff above, including the round-2 review fixes.** The test also guards its
own parser: an in-test self-check, and the reviewer's mutation (moving `fetch-depth: 0` onto the setup-node step)
turns the CI-checkout scenario red again.

```text
$ node tests/ci-release-mode.test.mjs   # final: PR-flag fix + fetch-depth: 0 + review fixes
PASS  PR → main, unarchived change: release hygiene FAILS on the PR
PASS  PR → master, unarchived change: release hygiene FAILS on the PR
PASS  PR → main, archived change with clean review: PASSES
PASS  PR → main, archived change without review evidence: trajectory FAILS on the PR
PASS  PR → main as CI checks it out (merge commit, full history), archived slice with trailer on an earlier commit: PASSES
PASS  PR → feature branch (stacked PR), unarchived change: no release flag
PASS  PR → main before the capability plan (Phases 0–2): no release flag
PASS  push → main, unarchived change: still FAILS (unchanged behaviour)
PASS  push → feature branch, unarchived change: no release flag (unchanged)

Scope: 9 scenario(s)
Result: PASS
exit=0
```

The four guard scenarios are green in every run: stacked PRs into a feature branch, PRs before the capability plan,
and pushes to main and to a feature branch. So the fix does not over-reach, and push behaviour is unchanged.

## Rollback (one revert)

- **Single commit:** yes. The whole improvement, plus its integrity re-seal, is one commit. Rollback is exactly
  `git revert <sha>`.
- **State to clean up on revert:** the integrity baseline is re-sealed by the same revert, because it reverts the seal
  too. No reports are written.
- **Ladder position:** hard for the CI wiring, because it applies an existing hard check to one more event. The new
  regression test enters the CI battery as a hard step (it guards a gate the owner approved; promotion rule per RULES-CHANGELOG).

## Interaction with PD-4: where this proposal lives

The template puts proposals in `openspec/changes/improve-PD-<n>/`. That location is defect **PD-4**:

- any OpenSpec change switches CI release mode on;
- with no capability plan yet, `--release` fails;
- an archived change is audited as a slice.

Of the auditor's three options, the orchestrator chose (a): this proposal lives at `docs/qa/improvements/PD-1/`, and
**no folder is left under `openspec/changes/`**. The content is unchanged, and `main` stays green. PD-4 records the
upstream fix (move the improvement queue out of `openspec/changes/`, or exempt `improve-PD-*` from release hygiene).

## Approval & trailer convention

- **Human approver:** the project owner, in chat, 2026-12-01 (Europe/Berlin):

  > Approve fixing F-21 before Phase 3. Follow the established process-defect and integrity resealing procedure.
  >
  > Add regression tests covering pull requests targeting main, with both archived and unarchived OpenSpec changes.
  >
  > Record the permanent fix as a recommendation for the upstream Project Factory plugin.
  >
  > Verify CI before proceeding to Phase 3.

- **Review gate:** a fresh `code-reviewer`; result in `docs/qa/improvements/PD-1/review-findings.json`.
- **Landing commit trailer:** `Refs: PD-1`. The integrity re-seal (`check-factory-integrity --init-lock`) is in the same commit.
- **Upstream recommendation (permanent fix):** `docs/qa/improvements/PD-1/upstream-recommendation.md`.
