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
- Every execution-bound assertion of a due part (210) was re-read from the new run and passed.

## Execution

`docs/qa/phase-4/pd16-nfr-26-27-31-execution.md`: Vitest at `ab1968bb5cce` (re-executed after the Linux TabBar break-hint fix; earlier run at `792bf4415b55`), 568 passed, 0 failed, 1 pending,
raw report SHA-256 `faec7f1e1080…`. The first execution at `355cc67` was discarded when the vision review led to the
layout fixes in `lib/app-shell`. The clean-checkout record `docs/qa/phase-4/pd16-current-evidence.{json,md,txt}`
was re-executed at the same commit (see that record).

## Checker seals (`scripts/check-acceptance-scope.mjs`, `Refs: PD-16`)

`MATRIX_SHA256` (`c0ab8672…`), `EXECUTION_TREE_SHA256` (`337e1a1f…`), `PERSISTENT_EVIDENCE_SHA256` (`0ac74880…`) and
`EXECUTION_PASSED` (537 -> 555 -> 568) updated to the reviewed matrix, the executed source tree and the new execution record.
No rule of the checker changed. `tests/pd16-acceptance.test.mjs`: the incremental-scope test now expects PASS with 108
current parts (131 in all) and a new control removes the NFR-31 binding and expects the obligation to block again.

## Independent review (approve-with-changes) and dispositions

- F1 (major) and F2 (minor), sealing gap: `EXECUTION_ROOTS` covered only `app/page.tsx` under `app/` and none of the
  eval inputs, so a later `margin-left` in `app/globals.css` or a changed `copy-tone` grade would not invalidate the
  sealed evidence. **Fixed:** the roots now include `app`, `evals/cases/copy-tone.eval.ts` and
  `evals/results/latest.json` (a tightening). Those bytes are unchanged since `792bf44` (`git diff --stat 792bf44` is
  empty), so the existing execution still covers them; `EXECUTION_TREE_SHA256` resealed.
- F3 (minor), eval baseline: kept at 85.33 deliberately, as a documented floor below the 2-judge mean (86.67) for judge
  noise (`evals/README.md`). Raising it is the owner's call (`node scripts/check-eval-ratchet.mjs --update`).
- F4 (minor): the "Rubric review of tone" part now also binds "each case renders every UI string of its language".
- F5 (nit): the `line` field is informational; the checker does not read it. Not changed.
- F6 (nit): the CONTROL in `tests/pd16-acceptance.test.mjs` now removes both the NFR-31 and the NFR-26 eval bindings
  and expects both to block.

## Second independent review (re-execution at ab1968b): approve-with-changes, dispositions

- F1 seal prefixes and F2 restored ru judge notes: fixed. F4: the Linux GREEN run is recorded in `green-linux-labels.txt`.
- F5 (nit): `evals/results/latest.json` still carries the soft-hyphen grading's note text next to the restored 87/88
  scores. It is an execution root, so it is left for the next execution that touches the roots; scores and
  `outputSha256` are correct.
- F3 (minor), known limit: the orphan-letter e2e check now measures soft-hyphen fragments, not whole words, so a
  fallback break inside a fragment shorter than 4 letters would go unseen. Follow-up, not fixed here.
- F6 (minor), follow-up: TabBar link text contains U+00AD, so the DOM accessible name carries soft hyphens; Playwright
  name matching strips them and cannot detect it. Major screen readers ignore them; a plain `aria-label` or an
  accessibility-tree check is the proposed follow-up (changes `lib/app-shell`, so it needs a new execution).
- F7 (nit): English split "Pro-gress" is British; the app's English variant is not yet decided.
