# Slice 1 round 2 correctness review

Date: 2026-12-02 (Europe/Berlin). Reviewer: fresh Codex code-reviewer subagent (maker ≠ checker).
Scope: `git diff 6ae2f7e..771d6cdc49bc38b46bf77e3280e67bd80aabebbc`, plus working-tree F9 changes and surrounding loader/check/guard code. No product code edited by reviewer; no commits made.

## Reviewed source identity

HEAD: `771d6cdc49bc38b46bf77e3280e67bd80aabebbc`.

| File | SHA-256 at finding reproduction |
|---|---|
| `scripts/content/check.ts` | `9ba56a539cd0087a88e31b1b7c07721e6bec9bc32d1f36154a8d60652020554c` |
| `lib/content/loader.ts` | `b3b45f4138cf414c68550be890f1441ae275da5c1a38e5b5b40b69f15bb3cb83` |
| `lib/content/validate.ts` | `cc9fc87fc557ced445b07448b890079e798bcd0b55216c8cad00d65b8519a461` |
| `lib/content/ingest/compare.ts` | `d1628a6ebb9142fc6c6d668f843450fa47290aede1e6965674aa5cda9d40f529` |
| `.25em` version of `lib/content/ingest/join-text-items.ts` | `fa8fee33a720a49b112b1b2d83620e40da28e4af52ca0a6418f4c89d64963b3c` (reconstructed from captured exact reviewed text; implementer subsequently refined it) |

## Confirmed findings

### R2-C01 — malformed generated questions throw instead of producing the check report (major)

Location: `scripts/content/check.ts:65`–`69` (reviewed source).

The structural validator defensively handles non-object array elements, but word-for-word checking subsequently casts the same raw array and reads `q.id` without checking the element. A generated-kind synthetic fixture with `questions[16] = null`, valid synthetic source hash and an injected synthetic catalogue makes `runCheck()` reject with `TypeError: Cannot read properties of null (reading id)`. It never writes its promised failed summary report. Reproduction used only a temporary fixture copy and synthetic bytes.

Fix direction: read each question defensively and label malformed elements by position, or report word-for-word not run when the question structure cannot be compared. Preserve the structural failures and nonzero result.

### R2-C02 — generated word-for-word mismatches leak malformed IDs (major)

Location: `scripts/content/check.ts:67` and `72` (reviewed source), consumed by report at line 140 and terminal mismatch output.

The new SEC-9 tests use fixture-kind data, which bypasses word-for-word. In generated-kind data `String(q.id)` is passed straight to the comparator. A synthetic fixture with question 17's ID set to `SYNTHETIC CONTENT LEAK PROBE` and its text altered produces exit 1 but includes that entire invalid ID in both terminal output and Markdown report. This contradicts the ID-only output rule and leaves F5/SEC-9 incompletely fixed.

Fix direction: apply the same safe ID-or-position policy to comparator labels; never stringify arbitrary values into diagnostics.

### R2-C03 — loader's strict schema parse can throw after validation reports success (major)

Location: `lib/content/loader.ts:126`–`127`; contributing validation in `lib/content/validate.ts:185`–`208` and topic checks.

The structural validator checks answer IDs and values but not the strict answer-entry schema. It also checks topic entries but not the strict top-level mapping object. On separate valid fixture copies, adding `extra: true` to `answers[0]`, or adding `extra: true` to the mapping root, causes `loadContent()` to throw `ZodError` from the final schema parse instead of returning `incomplete`. Both cases reproduced with temporary synthetic data.

Fix direction: make validation enforce the same strict schemas that the loader uses for narrowing, preserving safe labels and nonthrowing incomplete results.

### R2-C04 — independent comparison stream cannot represent a corrected split word (major)

Location: `scripts/content/check.ts:65` (reviewed source).

The source stream is built by joining every PDF text item with a newline. A catalogue word split across same-line items therefore remains separated even when the parser correctly reconstructs it. The comparison stream must reconstruct printed lines and word gaps independently of question segmentation, retaining genuine printed line breaks for hyphenation. Sharing a low-level geometry helper is compatible with that separation; deriving the stream from parsed question strings would invalidate the independent check.

Initial real-data diagnostic with the `.25em` helper: 460 catalogue questions, 0 catalogue parse errors; 460 answer entries, 0 answer integrity errors; 459 automatic matches, G-014 unresolved; comparison mismatches G-014/B, G-014/C and G-300/question. The `.25em` cutoff also erased normal word gaps. Geometry-only measurement found inside-word gap 0.002em, normal G-014 gap 0.227em and G-300 gap 0.2229em. The implementer subsequently changed the cutoff to `.1em`; the initial threshold defect is superseded, but corrected-stream verification is still required. A second independent real diagnostic after `.1em` refinement returned 460 automatic matches, no unmatched IDs, and only G-014/B still mismatching the old newline-per-item comparison stream. No real catalogue text is included here.

## Round 1 closure assessment

- F1 and CF-09: executable comparator tests cover optional printed line-end hyphens, preserved internal hyphens and short-token boundaries. Stream construction still needs R2-C04 resolution.
- F2, F3, F4, F7, F8, F10: corresponding parser, normalization, answer-integrity and source-date implementations and regression tests inspected. No additional finding established in these paths.
- F5 / SEC-9 / CF-03: partial only, R2-C01 and R2-C02 above.
- F6: guard and application matching normalization parity tests exist; code copies inspected.
- F9: real item split observed; initial cutoff required refinement; final acceptance awaits corrected real comparison.
- F11: shared CLI verification exists. No extra finding established within this review.
- F12: Node engine minimum present; F13: generator excludes dotfiles; F15: zod is pinned exactly.
- F14: all real image descriptions require real-data smoke; no static defect established here.
- CF-06: catalogue image-description overrides are rejected with image keys.
- CF-07: explicit deferral to slice 2 retained; not delivered by slice 1.
- CF-08: root-mapping setup documented and tested.
- CF-10: two-unresolved-ID integration case exists.
- CF-11: stale handoff is already identified by orchestrator; this reviewer does not edit it.

## Executed verification and limits

`npx --no-install vitest run --project unit lib/content/ingest lib/content/loader.test.ts lib/content/schema.r1.test.ts`: exit 0, 15 test files, 203 tests passed, including original F9 tests. These passing tests do not negate the explicit reproductions above.

Synthetic reproduction commands imported `loadContent()` / `runCheck()` directly, copied the committed synthetic fixture to temporary directories, applied only the stated mutation and reported exception names or leak booleans. Temporary copies were removed. Real PDF diagnostic opened the pinned local files and printed counts and IDs only.

No UI was changed, so no visual verdict is claimed. This is the correctness lens; security, exhaustive scenario accounting, final battery, topic owner decisions and archive eligibility require their own evidence. The source was changing concurrently; this report is a finding record, not a clean verdict on later edits. No clean overall review is earned by this report.

## Independent recheck — original findings resolved

Timestamp UTC: 2026-12-02T00:25:08.762612+00:00. HEAD remains `771d6cdc49bc38b46bf77e3280e67bd80aabebbc`; working-tree source identities below.

- R2-C01 fixed: the comparison maps unknown question/option values defensively. A null question now yields a failed structural report with `question 17`, without throwing.
- R2-C02 fixed: `questionIdSchema.safeParse()` permits only valid ID labels; invalid values use the question position. Generated-kind regression verifies neither terminal nor report prints the sentinel.
- R2-C03 fixed: answer entries are checked against `answerSchema`; the mapping root is checked against `topicMappingSchema`. Both strict-schema regressions now return `incomplete` without `ZodError`.
- R2-C04 fixed for the pinned catalogue: source items are reconstructed into printed lines directly in `check.ts`, independently of question/option segmentation, retaining physical line breaks. The low-level geometry join is shared. Synthetic positive and altered-option negative controls pass; the real comparison reports zero mismatches.

Executed independently: `npx --no-install vitest run lib/content/malformed-dataset.r2.test.ts tests/content/check.r1.int.test.ts tests/content/check.int.test.ts lib/content/ingest/compare.test.ts lib/content/ingest/compare.r1.test.ts lib/content/ingest/parse-catalogue.f9.test.ts lib/content/loader.test.ts`: exit 0, 7 files, 63 tests passed.

Independent real-data diagnostic, counts/IDs only: 460 catalogue questions, 0 parser errors; 460 answer entries, 0 answer integrity errors; 460 automatic matches, no unmatched IDs. `runCheck()` against `content/generated` using an independently extracted verified catalogue and a temporary report returned exit 0: 25 of 25 structural/topic checks without problems; word-for-word 460 questions, 1,840 options, 0 mismatches. Temporary report removed.

| Rechecked file | SHA-256 |
|---|---|
| `lib/content/validate.ts` | `393e182a4b980d88cbc105ef41e133b361252495b4219e5283f3a1a42588db33` |
| `scripts/content/check.ts` | `aae2521c127b175ea7e36e8f55b2a36621ee2bdcca21448190c207e78e029cc6` |
| `lib/content/loader.ts` | `b3b45f4138cf414c68550be890f1441ae275da5c1a38e5b5b40b69f15bb3cb83` |
| `lib/content/ingest/join-text-items.ts` | `f0d746759f38942946ef1ea0e0d70414c0a53c89d6d331529f47af2cad8da4db` |
| `lib/content/ingest/parse-catalogue.ts` | `aa7e257176ed332d03c342745b2c0bc5961233c98a1e7ab577aeede9008c8162` |
| `lib/content/ingest/pdf-types.ts` | `15639307522838a6528c920921140d3e582476c40cb5145286d618c62fff8c5c` |
| `scripts/content/pdf.ts` | `43f5ba97995960cade0c6c71b10dc1665d35c10cbf3735bdf2d05219f350ddf3` |
| `lib/content/malformed-dataset.r2.test.ts` | `1acab9d20c4d8a20f5f44ce4f9752fcf03a9726d562123f030549439052bd693` |
| `tests/content/check.r1.int.test.ts` | `1adf9ebbf1e525d1059ab2c96c5bf0faf47b327840d3e7556636644447d82d50` |
| `lib/content/ingest/parse-catalogue.f9.test.ts` | `d818015b70437c5deeb35880befc4ddbf5882bc3b09bb2367038e1111ac9b70a` |

Verdict: no remaining confirmed correctness defect in the four reported paths at these source identities. This closes the correctness findings only; full battery, security/spec lenses and archive eligibility remain separate. The original findings and initial measurements above remain historical evidence, not current open defects. No product code edits or commits made by this reviewer.
