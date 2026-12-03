# Slice 1 TDD commit-sequencing deviation

Recorded independently: 2026-12-02 13:38 Europe/Berlin. Scope: honest preservation of executed test-first
observations and the missing local commit milestones. This is an agent execution deviation, not an
attribution to Project Factory, PD-5, PD-15 or PD-16. No framework change or new framework-defect ID is warranted.

## What the evidence establishes

The existing immutable logs record real failing tests before the corresponding fixes and subsequent
passing executions. `f9-evidence.txt` records five failures at 01:19:41, then green at 01:20:14; its original
test hash is unchanged across that transition. The threshold refinement adds two normal-gap controls,
records two failures at 01:21:59 and green at 01:22:10, with unchanged refined-test hash. The current F9 test
hash matches that refined test. `red-evidence-r2.txt` records malformed-schema/null/invalid-label failures
and later disclosure regressions before their fixes; `green-evidence-r2.txt` records the successful follow-ups.
`guard-r2-evidence.txt` records six hash-scope failures before its fix and one exact-name-exemption failure
before the owner-approved production edit, followed by passing controls. The reports retain intermediate
unrelated failures instead of laundering them into the final result.

This supports observed test-red execution preceding the corresponding recorded code fixes. It does not
supply an independently checkoutable pre-fix Git state for every transition. Raw output and matching test
hashes establish narrower evidence than separate RED/GREEN commits.

## What was missed

At audit HEAD `239eaa4`, round-2/F9/guard tests, fixes and logs are still uncommitted together. The agent
failed to make the required separate executed RED and GREEN commits at those meaningful milestones.
The original foundation `red-evidence.txt` was first committed in `6ae2f7e` alongside implementation;
its executed output is retained, but its Git ordering likewise must not be presented as a RED-only commit.
By contrast, round-1 review has genuine existing RED `dc4cce6` and GREEN `771d6cd` commits; preserve them.
The present focused local commits cannot retroactively repair the missed ordering.

The owner now explicitly authorizes validated local milestones despite remaining archive blockers.
Commit the current honest state with this disclosure and original raw logs. Do not manufacture retrospective
RED commits, revert code to simulate earlier execution, alter timestamps, rewrite history, or relabel
agent delay as a framework failure. No waiver of test-first or archive gates is inferred.

## Prevention and remaining scope

For subsequent work, record and commit the actually executed RED state before implementing its fix, then
validate and commit GREEN separately, using normal hooks and truthful `Slice:` trailers. If sequencing is
missed again, disclose the miss immediately rather than reconstructing history. This instruction repeats
the existing rule; it adds no checker, lock, CI change or permission flow.

The independent milestone recheck is in `docs/qa/phase-4/slice-1-milestone-review.md` (110 passed, 1 skipped).
It supports the named fixes, not a whole-slice gate. PD-5/15/16 and G4/archive limitations remain independent.
No process-defect registry or correction disposition was modified by this auditor.

## Preserved raw-log identities

Paths below are relative to `openspec/changes/add-content-foundation/`. No log was edited by this review.
There is no `green-evidence.txt` at that path; do not cite or create a missing historical file.

| File | SHA-256 |
|---|---|
| `red-evidence.txt` | `a6f18c53db50b4aa0229e7eb0c331b482c72d429dc1367a05d732db772f1c751` |
| `red-evidence-r2.txt` | `088a0fbb78de148a55c8ac1b099c95e46cbf45a7d194023882961e07b33fb83e` |
| `green-evidence-r2.txt` | `9f640d053564a294eb2decb78bdc55a03e4e337e74e7b2377bfbd01cb446d979` |
| `f9-evidence.txt` | `71d25700e75ce8df67f2331cf9366d476434cf1d2525066b47870d643f38396c` |
| `guard-r2-evidence.txt` | `05cea35cc3d51347e3176ff5fec4eacebdf910c42c31958f06ecef429ab947a7` |
