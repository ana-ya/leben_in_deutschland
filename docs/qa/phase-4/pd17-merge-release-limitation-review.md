# PD-17 merge/release applicability review

Reviewed: 2026-12-03 (Europe/Berlin) by an independent process-auditor.

## Owner disposition

The owner explicitly accepts the temporary limitation that a push to `main`
runs the complete-MVP acceptance audit and may fail until later slices provide
their evidence. This is an acceptance of the current delivery sequencing, not a
waiver, suppression or relabelling of any outstanding requirement. Global and
release gates remain strict.

## Executed evidence

| Check | Command/result | Meaning |
|---|---|---|
| Incremental PR scope | `node scripts/check-acceptance-methods.mjs --mode=artifact --change add-content-foundation --incremental` → exit 0; 90 current parts, 30 later parts, 215 method pairs | Slice-1 merge scope is earned. Later obligations remain visible. |
| Complete-MVP scope | `node scripts/check-acceptance-methods.mjs --mode=artifact` → exit 1; 181 failures, 16 warnings | Release scope is not earned; missing later-slice artifacts remain blocking for release. |
| Workflow routing | `.github/workflows/ci.yml` runs incremental acceptance only for `pull_request`; the unscoped artifact audit runs on pushes to `main`/`master` | The red post-merge result is deterministic, not a hidden pass. |
| Branch protection | Active ruleset `Protect main — quality gates` requires status check `verify` with strict status checking | The PR cannot bypass the required verification check. |

## Finding

PD-17 is a Project Factory process finding: the single required `verify` job
serves both incremental merge validation and complete-MVP release validation.
That preserves strict release enforcement, but intentionally leaves `main`
red after an early slice merge until the MVP is complete.

## Minimal future fix direction

Keep the existing PD-16 incremental consumer unchanged. When the project owner
wants `main` green between slices, run the unchanged complete-MVP command from a
separate explicit release workflow/event (or a non-merge-required release job),
while retaining the current strict global command and branch protection for
release publication. No fix is applied by this review.

## Limits

This finding does not approve a merge, archive, release or later slice, and it
does not convert any failure into evidence. No workflow, checker, specification
or product file was changed.
