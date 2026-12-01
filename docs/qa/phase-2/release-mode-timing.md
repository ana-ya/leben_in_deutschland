# Is CI release mode at the start of Phase 3 correct or premature?

- **Date:** 2026-12-01 (Europe/Berlin)
- **Asked by:** the project owner ("Investigate whether activating CI release mode at the beginning of Phase 3 is correct or premature.")
- **Mechanism under review:**
  - `scripts/check-release-mode.mjs`, a project addition for F-12. It turns release mode on as soon as `docs/mvp-capability-plan.md` exists.
  - `.github/workflows/ci.yml`, which passes the selector's output to `check-traceability` and `check-trajectory` on `main`/`master` only.

## What `--release` adds (read from the scripts)

| Check | Without `--release` | With `--release` |
|---|---|---|
| `check-traceability`, requirements | warn if missing | FAIL if missing (already present) |
| `check-traceability`, spec mention | FAIL once any spec exists | same (already enforced since G2) |
| `check-traceability`, plan ownership | warn if the plan is missing; FAIL if the plan omits an MVP FR | FAIL if the plan is missing |
| `check-traceability`, active OpenSpec changes | warn | **FAIL for every unarchived change** |
| `check-trajectory`, per archived slice | warn on missing review evidence, `design.md`/`tasks.md` or `Slice:` trailer | FAIL on each of these |

`--strict-tests` and `--strict-recordings` are **not** part of the CI flag. Release *readiness* (G7) is still a separate,
explicit run.

## Experiment (throwaway worktree of `c2a5e3e`, nothing committed)

| State | traceability | traceability `--release` | trajectory `--release` | Selector |
|---|---|---|---|---|
| A: today, after G2 | exit 0 | exit 1 (plan missing) | PASS | OFF |
| B: capability plan exists (start of Phase 3) | exit 0 | **exit 0** | PASS | ON |
| C: plan + one active change (a Phase 4 slice in progress) | exit 0 | **exit 1** (`active change … is not archived`) | PASS | ON |

## Findings

1. **At the start of Phase 3 it is correct, not premature.** In state B the only extra obligation is "the plan exists",
   which the trigger itself guarantees. CI stays green (B).
   **Correction (2026-12-01, PR #1 review):** an earlier version said deleting the plan would then turn CI red. That is
   wrong. The selector is stateless: with no OpenSpec changes and no Phase ≥ 4 claim, deleting
   `docs/mvp-capability-plan.md` turns release mode OFF, so CI runs without `--release` and stays green. The selector
   comment "never switched back off" is equally wrong. Nothing enforces the plan's continued existence today (PD-12).
2. **What it really enforces from Phase 3 on is a merge rule, not release readiness:** `main` must never contain an
   unarchived OpenSpec change, and every archived slice must carry its review evidence and `Slice:` trailer. That rule
   is right from the first slice, *provided* slices reach `main` only after `openspec archive` (MASTER-PROMPT Phase 4
   step f). If the project merges a slice's proposal or a partial slice to `main` before archive, `main` goes red
   (state C). Moving the trigger to Phase 4 would not change this; only the branch policy does.
3. **Gap: pull requests never run release mode.** On a `pull_request` event `github.ref_name` is `<n>/merge`, so the CI
   expression passes no flag. A PR that adds an active change is green, and `main` turns red only **after** the merge.
   This is a framework defect: the CI template keys the flag on the branch that runs, not on the branch being merged
   into. Recorded as **F-21**.
4. **The name is misleading.** The flag mixes per-merge hygiene (archived changes, slice evidence) with release-only
   mandates. A reader of "release mode ON in Phase 3" reasonably assumes premature release gating. Recorded with F-21
   as an upstream naming and splitting proposal.

## Recommendation

- **Keep the Phase 3 trigger.** It is safe (proven green in B). It does **not** protect against deleting the plan
  (see the correction under finding 1). That protection is now PD-12 (commit `c86087f`, owner-approved): release mode
  stays ON once a trigger was ever committed, and fails closed when history is unreadable.
- **Adopt the slice branch policy explicitly:** one branch and PR per slice, merged to `main` only after
  `openspec archive` and the review gate. Phase 3's capability plan should state it.
- **Close the PR gap before the first slice (needs owner approval, because `ci.yml` is integrity-locked).** Also pass
  the selector's flag when `github.base_ref` is `main`/`master`, so violations show on the PR, not after the merge.
  This is a change to a locked gate-bearing file, so it needs a `Refs: PD-<n>` commit and an integrity re-seal. It
  should land in Phase 3, before the first slice branch exists.
- **Upstream (not now; the plugin stays unmodified):** split `--release` into a merge-hygiene flag (always on for `main`
  and PRs into it once a plan exists) and the G7 release flags.
