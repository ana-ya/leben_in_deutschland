# Slice 1 follow-up independent review

Reviewed: 2026-12-02 Europe/Berlin. Independent checker; no product, checker, registry, baseline, lock, or CI edits. Review scope is the dependency remediation (`package.json`, `package-lock.json`, `tests/content/dependency-compat.test.ts`) and approved PD-14 CI/baseline/sealing change. This report is the only authored artifact. This is a bounded code/security review, not a whole-repository security scan, slice acceptance, or authorization to archive/release.

## Findings

Open actionable findings: **none after the independently verified correction below**.

- **RESOLVED FUP-01 — Use the approved adaptation text before claiming exact patch application.** File: `factory-lock.json:50`. Severity: **minor** (approval/diff fidelity; no runtime impact). The proposed patch appends `PD-14: CI invokes the existing eval ratchet after coverage; seals the independently reviewed slice-1 coverage and eval baselines without changing values, tolerances or checker logic...`, but the applied lock appends `PD-14: owner-approved 2026-12-02; CI invokes existing eval ratchet after coverage; seals exact approved coverage/eval baselines... Independent implementation review and sealing commit pending.` The proposal permits substitution of `createdAt`/`gitHead` only; consequently the binding values and behavior match, but the final lock is not literally the approved patch plus those metadata fields. Reproduction: compare the added adaptation line in `docs/qa/phase-4/slice-1-quality-baseline-proposed.patch` with `factory-lock.json:50`. Suggestion: restore the exact proposed adaptation string, or record explicit acceptance of this nonfunctional wording variance, before the narrowly staged PD-14 commit. Preserve all existing adaptations and file-map values. **Resolution verified 2026-12-02 12:57 CET:** the parent replaced the string with the exact proposed text. A fresh independent assertion parsed the added PD-14 JSON string from the proposed patch, compared it to the final lock adaptation, rehashed all 27 files, and passed. A repeat `npm run check:integrity` exited 0 with scope 27 and PASS. This finding is closed.

No additional actionable correctness or security finding was evidenced within this scope.

## Dependency remediation check

The scoped override is `@fission-ai/openspec -> skills -> tar: 8.0.5`; existing `cross-spawn` pin remains intact. Lock diff changes only tar 7.5.24 to 8.0.5 and removes its now-unused dependencies (`@isaacs/fs-minipass`, `chownr`, `minipass`, `minizlib`, nested `yallist`). `npm ls tar` independently reports OpenSpec 2.1.1 -> skills 1.8.1 -> tar 8.0.5 overridden. Tar now requires Node >=22, compatible with the workflow's Node 22 and local Node 24.10.0.

Read installed `node_modules/skills/dist/_chunks/remove.mjs:4171-4274`: `extractTar` calls `tar.x` with `strict`, a filter checking paths, entry/file-byte limits and allowed file/directory types, `cwd`, `preservePaths: false`, and `noChmod: true`. It retains a filter validation error and throws after extraction. The compatibility test exposes that actual private function with a Node loader hook; it does not recreate its extraction behavior. Normal dependency resolution remains active in the reviewed execution. The test deliberately constructs archives itself, independently of tar's writer.

Independently executed:

- `npx --no-install vitest run tests/content/dependency-compat.test.ts`: exit 0; one test executing all six cases: valid directory/two files, byte-limit rejection with no oversized output file, file-limit rejection with no second file, traversal rejection with no escaped output, symbolic-link exclusion while retaining a normal file, and invalid-archive rejection.
- `npx --no-install openspec validate --all --strict`: exit 0; 10/10 items.
- `npm audit --audit-level=high --json`: first sandbox attempt failed DNS (`ENOTFOUND`); approved network retry exited 0 with empty vulnerabilities and every severity count zero. Its metadata agrees with `docs/qa/phase-4/slice-1-audit-remediated.json` (551 dependencies).

These are six meaningful sampled cases against the relevant installed caller, not full tar API equivalence. Hard links, PAX/long-name formats, all OS path variants, permissions and full remote skill-install workflows were not exhaustively tested. The original advisory concerns synchronous stream extraction, while this caller uses asynchronous file extraction; upgrading nevertheless removes the advisory without suppressing the audit. No auth, session, database, tenant, route, or user-facing request code changes occur in this dependency scope; those checklist surfaces are not exercised by this review. No new secret or externally supplied command interpolation was found in the changed files.

## PD-14 exact scope and baseline check

An independent Node assertion script verified:

- HEAD lock has 25 entries; applied lock has exactly 27. All 27 normalized SHA-256 values match disk. Exactly two entries were added (the approved coverage/eval baselines), and CI is the only changed old file hash. The other 24 old hashes are byte-identical; every old adaptation string remains intact.
- Removing exactly `      - name: Eval ratchet\n        run: node scripts/check-eval-ratchet.mjs\n` from current CI yields HEAD CI byte-for-byte. The invocation occurs exactly once, immediately after Coverage ratchet, without an added condition or swallowed exit code. Node version, triggers, other steps, checkers, tolerances and thresholds remain unchanged.
- Baseline bytes have the proposal's approved hashes: coverage `6d783e451df6eb5c14686017e8a7ea2f69d92597dd94f86c572673ab70e3f29a`; eval `5184adf1ba8d867d80d78dc4ff57b880d364e251a78f9d2cae83c9e9e2a22e5a`. CI hash is `a46d0bf61db98e8ebd5e6bb594a5abb797333a1dbf1484d7450f462c293ef94f`.
- Coverage baseline 94.89/93.38/91.18/86.33 equals the existing coverage-summary's four metric percentages. Eval baseline `error-clarity: 100` equals `latest.json` and the arithmetic mean of its three 100-point cases. Read all three independent verdict files, the inputs/report and aggregate: these support only those three synthetic formatter outputs. This checker did not rejudge its own output or infer full-product quality.
- Actual authorized metadata refresh: `createdAt: 2026-12-02T11:50:26.139Z`; `gitHead: 771d6cdc49bc38b46bf77e3280e67bd80aabebbc`. This names sealing-time HEAD, not a future commit. The initially observed adaptation wording discrepancy was corrected and independently verified; see resolved FUP-01 above.

Executed actual comparisons: `node scripts/check-coverage-ratchet.mjs` exit 0 (four metrics), `node scripts/check-eval-ratchet.mjs` exit 0 (three cases), `npm run check:integrity` exit 0 (`Scope: 27 locked file(s)`, `Result: PASS`). No `--update`/`--init-lock` was invoked by this reviewer.

## Independent red/green check

Repeated the proposal's critical assertions in a fresh temporary directory with byte-identical current checkers/baselines and copies of the recorded summaries; repository summaries were not mutated:

| Isolated scenario | Actual result |
|---|---|
| Recorded coverage against approved floor | exit 0 |
| Recorded eval 100 against approved floor 100 | exit 0 |
| Eval dimension set to 98 only | exit 1, `FAIL eval ratchet: error-clarity dropped 100 -> 98` |
| Restore eval 100 | exit 0 |
| Coverage line percentage set to 94 only | exit 1, `FAIL coverage ratchet: lines dropped 94.89% -> 94%` |
| Restore recorded coverage | exit 0 |
| Delete temporary eval summary | exit 0, `Scope: 0 eval case(s)`, `Result: SKIP-pending` |

`npm run test:gates` independently exited 0: release-mode 20 scenarios; vision 64; acceptance-vision 11; waiver check; CI vision wiring 26 fixtures plus repository. These existing tests do not establish persistent anti-removal coverage for the new eval step; its exact present wiring was directly asserted above. This is local command-path evidence, not an actual GitHub CI execution.

## Bounded verdict and retained limitations

The runtime/dependency remediation and PD-14 behavioral change have no evidenced blocking defect in the reviewed scope, supported by the command results and assertions recorded here. The approved patch now matches in file-map, adaptation text and CI content, with only the explicitly authorized metadata refresh. A narrow `Refs: PD-14` commit remains pending and must retain the approved baselines/evidence/CI/lock scope without concurrent product/dependency files. This reviewer created no commit, changed no registry status, and grants no broader gate waiver.

The absent-summary exit-0 loophole is independently reproduced, not fixed by PD-14. The eval checker also does not bind scores to current sources. Quality baselines remain at the existing warn-only integrity tier; the lock makes edits tamper-evident, not unconditionally fatal. None of these bounded limitations can be reported as a whole-G4 PASS. Actual GitHub CI/retro observation is still required before resolving PD-14; other product/process blockers remain outside this review.
