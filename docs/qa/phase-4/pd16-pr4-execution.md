# PD-16 assertion re-execution for the PR #4 review

Executed 2026-12-08T21:13:42+01:00 (Europe/Berlin) at HEAD `cbda7f914f3985272610492d2cbdc0a48d5633f9`, in the main checkout (local generated dataset present, `CONTENT_LOCAL=1`), macOS, Node v24.10.0. Persistent account of the Vitest run that `docs/qa/improvements/PD-16/validated-bindings.json` `execution` binds; owner approval `docs/qa/improvements/PD-16/owner-approval-pr4-review.md`. Evidence collection by the implementing agent, not an independent verdict.

## Why a re-execution

The 2026-12-02 run (`docs/qa/phase-4/pd16-binding-validation.md`, 455 passed) executed bytes that changed afterwards: `.gitignore` (1574a5a) and the new `lib/content/ingest/messages.test.ts` (e1b4ddc) are inside the sealed execution roots. Its result is not evidence for the current bytes, and rebinding the tree seal without a run would be a hash-only rebind (finding 4846092747). The run below executed the current bytes. The command adds `lib/app-shell` so that the inherited S0 rendering parts (finding 4846092720) bind executed assertions.

## Command and result

```text
CONTENT_LOCAL=1 npx vitest run lib/content tests/content lib/app-shell --reporter=json --outputFile=node_modules/.cache/pd16-rerun-vitest.json
exit 0; 537 passed, 0 failed, 1 pending (inactive placeholder); 538 total; 45 test files passed
raw JSON report sha256 1e042d9e4841712bd99155ed4b55c73777186daf256429d058937ada25e3da4e (private run output, not committed)
```

Every Vitest assertion the matrix binds (183 existing bindings plus the newly bound `lib/app-shell/content-state.test.ts` "content state boundary shows setup for missing and incomplete datasets" and `lib/app-shell/render.test.tsx` "app-shell render contracts renders the localized setup and shell boundaries") has status `passed` in this report; `docs/qa/improvements/PD-16/rebind-pr4-review.mjs` refuses to bind an assertion that did not pass. No bound test file changed bytes since the previous binding. The pending placeholder is not acceptance evidence. Private dataset content was neither printed nor copied.

## Browser assertions

Browser assertions are not part of this run. They are bound to the named Playwright executions `executions.e2e` (`npm run test:e2e`, `test-results/.last-run.json`) and `executions.e2eSetup` (`npm run test:e2e:setup`, `test-results-setup/.last-run.json`); the audit reads those reports from the run under audit (CI step order: E2E, S0 setup E2E, then the incremental audit). The local re-execution of both suites at the same HEAD is recorded in `docs/qa/phase-4/pd16-current-evidence.txt` (battery-e2e, battery-e2e-setup).
