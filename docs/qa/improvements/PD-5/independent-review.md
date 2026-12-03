# PD-5 independent implementation review

Reviewed 2026-12-02, before integrity reseal, by a fresh reviewer that did not implement the patch. Verdict: **no blocking findings within the approved PD-5 producer/local-hook scope**. Evidence: this review, `green-evidence-current.txt`, `implementation-validation.txt`, and independently repeated commands below. This verdict is not G4, archive, release, merge, or integrity-gate approval. PD-15 historical ambiguity and PD-16 acceptance-scope/binding work remain unresolved.

## Exact source scope

Compared the working-tree delta against RED checkpoint `d24e4e92aacd813296e2f6b87ba1c15d224819f4`, the approved `proposal.md`/`candidate.patch`, both candidate source files, and `docs/qa/phase-4/slice-1-g4-fix-decisions.md`.

SHA-256 at review:

| File | SHA-256 |
|---|---|
| `scripts/check-trajectory.mjs` | `695996c3bc271facd65df8f174d6e8762944d8e111dd9a5c8fceac07ad7eb21d` |
| `scripts/hooks-pre-commit.mjs` | `fc4ccff5c2fec38c627729e70e66762032e60e89e4d974b4b4961f2d559edfda` |
| `tests/pd5-trajectory.test.mjs` | `83ef136dda06d442a488b9ca46fb15b8ab7be90d6b3f0a4f84fa95ca525c41ae` |
| `tests/ci-release-mode.test.mjs` | `35883361f7833090d186861fa626e0f0c2226461a09b8516090582189efdfb7f` |
| `package.json` | `49833f41b6ee7df7808302d9bf996c73eb8a34bed5e2cec6a746812d11f7d152` |

## Producer and consumer semantics

The root producer is byte-identical to the approved candidate. Empty product/build-phase archive scope yields NOT-EARNED/exit 1; release emptiness always yields NOT-EARNED/exit 1; pre-build emptiness is visible SKIP-pending/exit 0. No empty scope earns PASS. Stdout, newly generated report and JSON share the verdict function. Existing release failures for unclean review, missing process documents and missing trailers remain enforced. Existing nonempty default-mode warning behavior is preserved, rather than newly strengthened or weakened.

The hook differs from its approved candidate only by excluding commas from the parsed verdict token. The actual producer prints `Result: NOT-EARNED, ... warning(s)`, so the original candidate incorrectly parsed `NOT-EARNED,` and rejected legitimate local milestones. The unchanged actual-producer/consumer regression exposed this; `implementation-attempt-1.txt` retains that failed attempt. The correction restores the intended contract without broadening the accepted verdict.

The local exemption applies only to exit 1 plus final stdout NOT-EARNED and a recognized JSON producer with NOT-EARNED, empty slice/failure/overlap arrays. Unknown, contradictory, malformed, missing, failing and nonempty audit inputs reject. Status 0 follows the existing success path. The checker still writes its report before exiting; failures before that cannot acquire the required stdout/JSON pair through this path. This is a local milestone exception, with an explicit limitation message. Global `qa-verify`, `gate-status` and CI continue invoking the producer directly; they do not consume the local exemption.

## Test integrity and meaningful evidence

`git diff d24e4e9 -- tests/pd5-trajectory.test.mjs` is empty: the persistent 26-case RED assertions are unchanged. Committed `red-current.json` records 8 failures and 18 preservation controls against the original mechanisms. The synthetic nonempty positive fixture creates actual archived design/tasks/review files and an actual temporary Git commit carrying a Slice trailer; it verifies one trailer commit, clean review and complete process. PASS in that source control therefore has real nonempty fixture scope. It is not evidence that the repository's empty archive earns PASS.

The 10 changed expectations in the existing CI release suite retain the same scenarios while strengthening empty release scope from exit-0 success to NOT-EARNED failure. The additional output check asserts the new verdict. No release fixture or old negative case was removed. Native `test:gates` now includes the persistent PD-5 suite.

## Independently repeated checks

From the repository root:

- `node --test tests/pd5-trajectory.test.mjs`: exit 0; 26 passed, zero failed/skipped. Includes real producer/hook integration, release blocking, malformed/unknown/failing/nonempty consumer negatives, and missing/stale report rejection.
- `node tests/ci-release-mode.test.mjs`: exit 0; 20 scenario assertions passed, including stronger empty release assertions and real nonempty archive positives.
- `git diff --no-index docs/qa/improvements/PD-5/check-trajectory.candidate.txt scripts/check-trajectory.mjs`: no differences.
- Equivalent hook candidate comparison: only the comma-token parser correction described above.
- Inspection of `green-evidence-current.txt`, `implementation-validation.txt` and retained attempt logs found no absolute home or temporary-machine paths; paths are sanitized. Current GREEN evidence source pins match this review.

The broader lint/typecheck/gate/unit/integration results were inspected in `implementation-validation.txt`, not independently rerun here. That evidence records one existing lint warning, 29 unit files (389 passed, 1 skipped) and 7 integration files (66 passed). This review does not certify the full precommit stack, UI, DB smoke, build, e2e, or aggregate acceptance battery. It does not reseal protected files or change a lock, policy, source mechanism, ledger, or commit.

## Remaining boundaries

Reseal and its integrity validation remain subsequent owner-authorized implementation steps. Generated repository trajectory artifacts must be regenerated normally when the milestone is prepared; this review deliberately avoided mutating them. Missing/stale freshness checks remain fail-closed in the executable fixture tests. No claim is made that G4 or the repository's zero-archive trajectory is earned. No push, archive, merge, history rewrite, or slice-2 work is authorized by this report.
