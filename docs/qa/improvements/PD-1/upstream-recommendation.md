# Upstream recommendation: release hygiene on pull requests (PD-1 / F-21)

**For:** the Project Factory plugin maintainers. **Status:** recommendation only. The owner instructed not to modify
the plugin yet. This project carries a local fix (`docs/qa/improvements/PD-1/proposal.md`).

## Defect

`templates/ci/github-actions.yml` passes the release flag only when `github.ref_name` is `main`/`master`. On
`pull_request` events `github.ref_name` is `<number>/merge`, so a pull request **never** runs release hygiene:

- an unarchived OpenSpec change;
- an archived slice without review evidence, `design.md`/`tasks.md` or a `Slice:` trailer;
- a missing capability plan.

The PR shows green, and `main` turns red only **after** the merge. The defect is invisible until the first slice,
because release mode is off before then.

The template also shipped with an operator-precedence bug (`a == 'main' || b == 'master' && '--release' || ''`, F-09),
and passes `--release` unconditionally from Phase 0. Upstream, that makes `main` permanently red until the
requirements and the plan exist (F-12).

## Permanent fix (recommended)

1. **Key the flag on the merge target.** In `templates/ci/github-actions.yml`:

   ```yaml
   ${{ ((github.base_ref || github.ref_name) == 'main' || (github.base_ref || github.ref_name) == 'master') && steps.release.outputs.flag || '' }}
   ```

   `github.base_ref` is set on `pull_request`/`pull_request_target` and empty on `push`. Better still, read the default
   branch instead of hard-coding it: `(github.base_ref || github.ref_name) == github.event.repository.default_branch`.
   Add `merge_group` if merge queues are supported (there the base is `github.event.merge_group.base_ref`).
2. **Ship a phase-aware selector** (generalising this project's `scripts/check-release-mode.mjs`). Release hygiene
   turns on from phase evidence: the capability plan exists, or a slice change exists. Never unconditionally.
3. **Split the flag (PD-9).** Use `--main-hygiene` (no unarchived changes, archived slices carry review evidence and a
   trailer, the plan exists) for every run on or into the default branch. Keep `--release` for G7 readiness together
   with `--strict-tests`/`--strict-recordings`. A Phase 3 activation then stops reading as "premature release gating".
4. **Ship the regression test with the template.** `tests/ci-release-mode.test.mjs` from this project parses the real
   workflow expression, evaluates it per event, and runs the gate scripts in temp git fixtures. Eight scenarios: PR
   into main/master with an unarchived, an archived-clean and an archived-unreviewed change; PR into a feature branch;
   pre-plan; push to main; push to a feature branch. Run it in the CI battery (`npm run test:gates`) so a template edit
   cannot silently drop PR coverage again.
5. **Move the improvement queue out of `openspec/changes/` (PD-4).** As shipped, an `improve-PD-<n>` proposal turns
   release mode on, fails `--release` while unarchived, and is audited as a slice once archived. Use
   `docs/qa/improvements/PD-<n>/` (what this project does), or exempt `improve-PD-*` explicitly in the selector,
   traceability and trajectory.

## Evidence

- `docs/qa/phase-2/release-mode-timing.md`: analysis plus a worktree experiment (states A/B/C).
- `docs/qa/improvements/PD-1/proposal.md`: the executed red → green proof (4 of 8 scenarios red on the shipped expression).
- `docs/qa/process-defects.json`: PD-1, PD-4 and PD-9.
