# PD-16 — owner approval: PR #4 review findings (2026-12-08)

Owner decision (chat, 2026-12-08): "Yes, fix PD-16" — fix the seven PD-16 acceptance-checker findings raised by
the CodeRabbit review of PR #4 under the native improvement procedure (RED regression first, minimal fix,
independent review, integrity reseal with `Refs: PD-16`). No gate may be weakened.

| Review comment | Finding |
|---|---|
| 4846092708 | Browser (Playwright) assertions are bound to a Vitest-only `execution.command`; the checker accepts the literal and only checks report freshness. |
| 4846092720 | Seven inherited parts with `proposedDue: 2` (e.g. CF-07 fixture build/E2E wiring) are excluded from the slice-2 union and reported `not-due`. |
| 4846092747 | `docs/qa/phase-4/pd16-current-evidence.json` binds retained results to file hashes they did not execute; the checker validates only self-declared hashes. |
| 4846092941 | Mapped specs are compared matrix-to-matrix, not against each archive's actual filesystem inventory; an added `specs/<x>/spec.md` escapes validation. |
| 4846092953 | A due non-local method (a11y) with a missing artifact is recorded `artifact-ok`; only `failing-artifact` is rejected. |
| 4846092966 | NFR-7 pairs (`dueSlice: 2`) stay `later_slices` and are reported `not-due`, so the slice-2 audit can PASS over an unearned obligation. |
| 4846092992 | `tests/pd16-acceptance.test.mjs` reads gitignored `test-results/.last-run.json`; fails on a clean checkout. |
| 4846653738 | Setup scenario is bound to the main suite's `test-results/.last-run.json` instead of `test-results-setup/`; CI does not upload `playwright-report-setup/`. |

Expected consequence, accepted by the procedure: once NFR-7 is a current obligation, PR #4's incremental
acceptance fails until the owner decides the NFR-7 schedule (`docs/qa/phase-4/nfr7-schedule-amendment-proposal.md`)
or NFR-7 is measured.
