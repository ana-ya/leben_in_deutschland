# PD-15: distinguish retained historical incidents from current process violations

Class/severity: label-drift / P1. Status: **draft proposal, not approved or implemented**. Extends the accounting issue already described by PD-5; does not supersede PD-5's actual raw-verdict defect. Owner must review a concrete exact patch before any checker/lock change.

## Evidence and minimum mechanism

`docs/qa/phase-4/slice-1-g4-history.md` enumerates all eleven immutable events and distinguishes later delivered evidence from repaired mechanisms. `scripts/ledger-report.mjs` counts scope-0/exit-0 entries despite explicit NOT-EARNED or SKIP metadata. `scripts/check-process-ratchet.mjs` guard 2 then requires the lifetime count equal zero. Appending honest successful runs never lowers it. Existing PD-5's “0 NEW after remediation” target therefore has no executable recovery path.

Propose coupled reporter/ratchet changes because both must agree on one machine contract: retain lifetime observed anomalies and all original event pointers; expose separately current unresolved false-success risk and truthful due/not-due empty scope. Require explicit result provenance plus phase/slice due status for classification; ambiguous legacy events stay unresolved. Accept historical resolution only through exact event fingerprints plus positive mechanism-fix evidence or explicit owner waiver, verified against immutable evidence/commit identity. Unknown, changed, duplicated, absent or newly generated event identities fail closed. No guessed timestamp or broad incident-count allowance. Default and release guards reject any current unresolved violation. Missing baseline remains NOT-EARNED; a historical disposition cannot fabricate an earned process baseline or acceptance coverage.

This audit supplies **no resolved event allowlist**, because trajectory's zero-scope raw PASS is still reproduced and missing test-layer zero-scope closure evidence cannot be invented. Plain SKIP-pending cannot be used to hide a due acceptance failure; scope ownership/due status must be established separately. Keep PD-5 open until the underlying producer mechanism is fixed or narrowly human-waived.

## Executed reproduction and required regression proof

Actual executed unchanged-script fixtures: `docs/qa/phase-4/slice-1-g4-history-fixture.txt` (SHA-256 copies; A historical11+green event → exit 1, B separate healthy history → exit 0, C explicit honest synthetic skip → incorrectly exit 1, D actual false PASS → exit 1). These prove the accounting defect and existing negative guard. **No fixed-checker red→green proof exists yet.**

Before approval, supply the exact reviewable diff plus an executed isolated candidate using preserved ledger bytes. Required negative cases: appended new zero-scope PASS; unknown/ambiguous legacy status; due NOT-EARNED disguised as SKIP; tampered event fingerprint; unsupported resolution; missing baseline; absent telemetry; default/release both. Required green case: exact retained historical events with independently supported bounded dispositions and nonempty earned current evidence. Lifetime incident count must stay 11, ledger bytes unchanged, unresolved-current count becomes 0 only for individually supported dispositions. Extra events can never fall under a broad cutoff.

## Metric, landing and rollback

Current: lifetime reported anomalies 11; all eleven already marked NOT-EARNED; strict guard remains red after a new successful run. Target: preserve history and expose truthful per-event unresolved counts; zero NEW false-success events after any mechanism repair, with current violations always hard red. Next independent retro checks retained history, due scope and both positive/negative controls. A lower total incident count is not the metric.

Once an exact patch is owner approved, land reporter + consumer contract + regression fixtures + mechanical seal in one narrowly scoped `Refs: PD-15` commit; one `git revert <sha>` restores them. Do not edit history, widen a floor, demote a guard, or rebaseline to 11. Until the exact patch and candidate proof exist, this remains a design draft and cannot authorize a gate change.
