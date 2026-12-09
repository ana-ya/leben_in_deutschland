# PD-16 binding of NFR-26, NFR-27 and NFR-31 (slice 2)

Owner decision: earn the three due slice 2 obligations in slice 2 (`docs/qa/improvements/PD-16/owner-approval-nfr-26-27-31.md`).

## What changed in the reviewed matrix

`docs/qa/improvements/PD-16/rebind-nfr-26-27-31.mjs` (committed, reproducible) applied to
`docs/qa/improvements/PD-16/validated-bindings.json`:

- Six scenario parts from the three slice 2 requirements appended to the archived add-app-shell delta, each bound to
  exact assertions of one Vitest execution, each including a planted-violation control:
  - "Slice 2 UI copy follows the Klar voice" (NFR-26): No emoji; Digits, not number words; Rubric review of tone.
  - "Slice 2 UI catalogues keep official names" (NFR-27): Listed terms survive in English and Russian strings;
    No translated forms in English and Russian strings. The S1 Bundesland list scenario stays with slice 4.
  - "Slice 2 styles use logical properties" (NFR-31): No physical inline-direction properties.
- Pairs `NFR-26|local-verifiable`, `NFR-26|eval`, `NFR-27|local-verifiable`, `NFR-31|local-verifiable` point at those
  parts; `summary.currentNotEarnedPairs` is empty. Current scope 102 -> 108 parts (131 in all), 215 pairs unchanged.
- Re-pinned sources: the archived app-shell delta, its active-path input, and the baseline `openspec/specs/app-shell/spec.md`.
- One existing scenario digest restamped by the script (step 2b) ("Language switch preserves the route"): its block gained a trailing blank
  line when it stopped being the last scenario in the file; the text is unchanged (verified against the old digest).
- Every execution-bound assertion of a due part (209) was re-read from the new run and passed.

## Execution

`docs/qa/phase-4/pd16-nfr-26-27-31-execution.md`: Vitest at `792bf4415b55`, 555 passed, 0 failed, 1 pending,
raw report SHA-256 `00aada821c27…`. The first execution at `355cc67` was discarded when the vision review led to the
layout fixes in `lib/app-shell`. The clean-checkout record `docs/qa/phase-4/pd16-current-evidence.{json,md,txt}`
was re-executed at the same commit (see that record).

## Checker seals (`scripts/check-acceptance-scope.mjs`, `Refs: PD-16`)

`MATRIX_SHA256` (`2725a8dc…`), `EXECUTION_TREE_SHA256` (`4a87f4a1…`), `PERSISTENT_EVIDENCE_SHA256` (`89e9cad4…`) and
`EXECUTION_PASSED` (537 -> 555) updated to the reviewed matrix, the executed source tree and the new execution record.
No rule of the checker changed. `tests/pd16-acceptance.test.mjs`: the incremental-scope test now expects PASS with 108
current parts (131 in all) and a new control removes the NFR-31 binding and expects the obligation to block again.
