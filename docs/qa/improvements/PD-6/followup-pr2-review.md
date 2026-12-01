# PD-6 follow-up: PR #2 review (CodeRabbit), 2026-12-01

**Owner decision (verbatim):**

> Accept all five CodeRabbit findings on PR #2.
>
> * Include package.json and package-lock.json in the vision implementation digest.
> * Ensure all relevant gates reject stale vision evidence through a shared live validation mechanism. Preserve phase-aware behaviour so evidence that is not yet due does not block earlier slices.
> * Strengthen the CI wiring guard to reject printed commands and disabled steps or jobs.
> * Add the missing approved disclaimer sentence to the README acceptance scenario.
>
> Follow the native Project Factory improvement procedure for the locked files, including executed RED evidence, minimal implementation, regression tests, independent review and integrity resealing.

This is within PD-6 and PR #2 (`Refs: PD-6`). No other framework defect is touched. The deferred nit on
`scripts/ledger-report.mjs` (status vocabulary) stays in the backlog.

## Changes

| Finding | Change | Files |
|---|---|---|
| Dependency changes did not stale verdicts | `package.json` and `package-lock.json` are in the implementation digest | `scripts/check-vision.mjs` (locked) |
| Artifact-mode gates (G4/G6/G7) trusted the report's `met` and file age | **Shared live mechanism:** `check-vision.mjs --json` reports a per-requirement live status (`pass`, `not-due`, `not-earned`, `future`) with reasons, and `check-acceptance-methods --mode=artifact` uses it for vision-verify. The JSON shape and exit code are validated, stale evidence anywhere fails due requirements, and Future rows are not due. **Phase-aware:** evidence not yet due is a visible WARN, not a failure | `scripts/check-vision.mjs`, `scripts/check-acceptance-methods.mjs` (both locked) |
| Wiring guard accepted printed commands and disabled steps or jobs | Replaced by a **dedicated workflow** `.github/workflows/vision.yml` that must be **byte-for-byte** the canonical text, a regular committed file (mode 100644, index bytes equal, no symlink, no `.gitattributes` rule). It runs `node scripts/check-vision.mjs`, exactly the body of `npm run check:vision`, without npm or `npm ci`. Added in slice 2 under the improvement procedure | `tests/ci-vision-wiring.test.mjs`, plan § 4.2 |
| README disclaimer scenario missed the approved sentence | it now pins "Questions, answers and the catalogue version may be outdated or contain errors." | `openspec/specs/information-and-legal/spec.md` |

## EXECUTED red → green

**Red 1: the five findings as tests** (before any fix): the dependency digest gaps, 4 of 5 artifact-gate cases, and 5
wiring bypasses.

```text
$ node tests/check-vision.test.mjs   # PR #2 review scenarios added (HEAD 96bbb02)
FAIL  package-lock.json changed after the verdict (dependency change): NOT-EARNED [stale-implementation]
FAIL  package.json changed after the verdict: NOT-EARNED [stale-implementation]
Result: FAIL, 2 scenario(s)

$ node tests/acceptance-vision.test.mjs
FAIL  due evidence, stale against the current code, report met:true: FR-4/NFR-16 vision contracts FAIL
      lines: (none) · Result PASS
FAIL  evidence not due yet (no slice archived), no report: vision contracts do NOT fail (visible not-due)
      lines: FAIL  [FR-4] vision-verify: no vision-verify artifact found (expected: docs/qa/vision-report.md | docs/qa/vision-report.json) — run the vision-verify mechanism and commit its report | FAIL  [NFR-16] vision-verify: no vision-verify artifact found (expected: docs/qa/vision-report.md | docs/qa/vision-report.json) — run the vision-verify mechanism and commit its report · Result FAIL
FAIL  slice 2 archived: NFR-16 due and valid passes; FR-4 (slice 5) still not due and not failed
      lines: (none) · Result PASS
PASS  slice 2 archived, due evidence missing: NFR-16 vision contract FAILS
FAIL  global check:vision failure (stray capture): every vision contract FAILS
      lines: (none) · Result PASS

Scope: 5 scenario(s)
Result: FAIL, 4 scenario(s)
exit=1

$ node tests/ci-vision-wiring.test.mjs
FAIL  slice 2 archived, command only printed (echo "npm run check:vision"): FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml runs check:vision as a blocking step
FAIL  slice 2 archived, step disabled (if: false): FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml runs check:vision as a blocking step
FAIL  slice 2 archived, job disabled (job if: false): FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml runs check:vision as a blocking step
FAIL  slice 2 archived, command only in a comment: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml runs check:vision as a blocking step
FAIL  slice 2 archived, job continue-on-error: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml runs check:vision as a blocking step
PASS  slice 2 archived, multi-line run block executing it: pass
PASS  slice 2 not archived, no CI step: not due (pass)
PASS  slice 2 archived, no CI step: FAIL
PASS  slice 2 archived, blocking CI step: pass
PASS  slice 2 archived, continue-on-error: FAIL
PASS  slice 2 archived, `|| true`: FAIL
PASS  this repository: slice 2 (add-app-shell) not archived yet — check:vision not yet due in CI

Scope: 11 fixture scenario(s) + this repository
Result: FAIL, 5
exit=1
```

**Red 2: review round 1** (artifact-gate edge cases and 15 wiring bypasses and false negatives):

```text
$ npm run test:gates suites — review round on the PD-6 follow-up (red fixtures added)
FAIL  --json: Future-phase vision-verify rows are reported with status future
Result: FAIL, 1 scenario(s)
FAIL  due evidence, stale against the current code, report met:true: FR-4/NFR-16 FAIL [stale-implementation]
FAIL  check-vision prints the literal null: FAIL closed, no crash
FAIL  check-vision JSON says PASS but exits non-zero: FAIL closed
FAIL  live result NOT-EARNED (stale entry elsewhere) while a requirement reads pass: that requirement FAILS
Result: FAIL, 4 scenario(s)
FAIL  slice 2 archived, multi-line run block (not the canonical single command): FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, helper mode that always exits 0 (-- --digest app): FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, helper mode (-- --fixture-digest): FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, piped into tee (no pipefail): FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, backgrounded with &: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, folded block with || true on the next line: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, block with set +e: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, shell: bash {0} override: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, step continue-on-error expression: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, job continue-on-error expression: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, quoted "if": false on the step: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, job gated by needs:: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, job with an empty matrix: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, workflow only on workflow_dispatch: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml job verify executes check:vision as a blocking, unconditional step
FAIL  slice 2 archived, canonical step at the same indent as steps: (valid YAML): pass — got fail: slice 2 (add-app-shell) is archived but no ci.yml step executes `npm run check:vision` (printed, quoted, commented or || true does not count)
Result: FAIL, 15
```

**Red 3: review round 2** (configuration-level wiring bypasses):

```text
Scope: 42 fixture scenario(s) + this repository
Result: FAIL, 12
exit=1
```

**Red 4: the guard at the start of this follow-up** against the exact-match fixtures (43 of 49 accepted):

```text
Scope: 49 fixture scenario(s) + this repository
Result: FAIL, 43
exit=1
```

**Red 5: the round-4 reproductions** (column-0 comment continuations, `precheck:vision` hook) against the previous
design, which led to the dedicated workflow:

```text
$ previous guard design (exact match inside ci.yml) against the round-4 reproductions
FAIL  slice 2 archived, ROUND4 column-0 comment then step continue-on-error: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml has the canonical, blocking `vision` job running npm run check:vision
FAIL  slice 2 archived, ROUND4 column-0 comment then job if: false: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml has the canonical, blocking `vision` job running npm run check:vision
FAIL  slice 2 archived, ROUND4 column-0 comment then pull_request types: FAIL — got ok: slice 2 (add-app-shell) archived and ci.yml has the canonical, blocking `vision` job running npm run check:vision
FAIL  ROUND4 precheck:vision hook rewriting the script — got ok: slice 2 (add-app-shell) archived and ci.yml has the canonical, blocking `vision` job running npm run check:vision
Result: FAIL, 4
```

**Red 6: the round-5 reproductions** (symlinked workflow, `.gitattributes` filter):

```text
$ round-5 fixtures against the guard before the symlink/blob/.gitattributes checks
FAIL  slice 2 archived, vision.yml is a symlink to a canonical copy: FAIL — got ok: slice 2 (add-app-shell) archived and .github/workflows/vision.yml is the canonical, blocking workflow running node scripts/check-vision.mjs
FAIL  slice 2 archived, .gitattributes filter on workflows: FAIL — got ok: slice 2 (add-app-shell) archived and .github/workflows/vision.yml is the canonical, blocking workflow running node scripts/check-vision.mjs
Result: FAIL, 2
```

**Green: final.**

```text
$ npm run test:gates   # PD-6 follow-up final
Scope: 20 scenario(s)
Result: PASS
Scope: 64 scenario(s)
Result: PASS
Scope: 11 scenario(s)
Result: PASS
Scope: 1 open waiver(s)
Result: PASS
Scope: 26 fixture scenario(s) + this repository
Result: PASS
exit=0

$ node scripts/check-acceptance-methods.mjs --mode=artifact   # vision contracts, this repository
WARN  [FR-4] vision-verify: vision evidence not due yet (due with slice(s) 5, none archived) — not a pass, not a failure
WARN  [FR-16] vision-verify: vision evidence not due yet (due with slice(s) 5, none archived) — not a pass, not a failure
WARN  [FR-19] vision-verify: vision evidence not due yet (due with slice(s) 5, none archived) — not a pass, not a failure
WARN  [NFR-16] vision-verify: vision evidence not due yet (due with slice(s) 2, 3, 4, 5, 6, 7, 8, none archived) — not a pass, not a failure
WARN  [NFR-20] vision-verify: vision evidence not due yet (due with slice(s) 2, 3, 4, 5, 6, 7, 8, none archived) — not a pass, not a failure
WARN  [NFR-21] vision-verify: vision evidence not due yet (due with slice(s) 5, none archived) — not a pass, not a failure
WARN  [NFR-25] vision-verify: vision evidence not due yet (due with slice(s) 5, none archived) — not a pass, not a failure
WARN  [NFR-30] vision-verify: vision evidence not due yet (due with slice(s) 2, 3, 4, 5, 6, 7, 8, none archived) — not a pass, not a failure

$ npm run check:vision
Scope: 8 declared requirement(s), 0 due (requirement, slice) pair(s), 0 report entries
Result: NOT-EARNED
```

## Threat model of the wiring guard (stated, not hidden)

It guards against the mandatory check being forgotten, softened or disabled in the workflow file.

- **Not covered by this guard:** changes to the gate files themselves. The integrity lock and `Refs: PD` review
  cover those.
- **Owner and process controls, outside any file check:**
  - making `vision` a required status check;
  - commit-message skip markers;
  - disabling a workflow in the GitHub UI.
