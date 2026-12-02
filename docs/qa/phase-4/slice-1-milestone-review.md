# Slice 1 local milestone review

Reviewed: 2026-12-02 13:38 Europe/Berlin. Independent fresh reviewer; maker ≠ checker.
Base HEAD: `239eaa4`. Scope: remaining working-tree slice-1 fixes, deliberate contract/test amendments,
owner decisions and committable evidence. This review permits focused local milestones within the owner's
authorization; it supplies no G4, archive, release, push or merge approval. Reviewer changed only this report
and `docs/qa/phase-4/slice-1-tdd-sequencing-deviation.md`; no staging or commits.

## Findings and source reconciliation

No new supported blocker to a local milestone was found in the reviewed parser/check/validation/guard paths.
Confidence is high for the named regressions and moderate for behavior beyond those cases. This is a bounded
review, not a blanket acceptance verdict.

Current hashes below equal the latest applicable closure tables in the three
`docs/qa/phase-4/slice-1-review-r2-*.md` reports. Earlier correctness snapshots differ for `validate.ts`
and `malformed-dataset.r2.test.ts` because subsequent security/spec fixes added invalid-topic sanitization
and regressions; their current hashes match the later security/spec closure tables. Historical finding
snapshots remain historical; their original failures are not current source verdicts.

- F9: PDF width/font geometry reaches the shared low-level join; parser and independent comparison stream
  reconstruct printed text without deriving the comparison from parsed questions. The 0.1-em cutoff has
  split-word, ordinary-space and boundary controls. Its observed real-catalogue success is specific to the
  pinned source; the measurements are not proof for every PDF layout. Original assertions remain intact.
- R2 correctness: null questions/options are handled defensively; invalid IDs use positions; strict answer
  entries and mapping roots are checked before loader narrowing. Altered-option negative controls preserve
  comparator rejection. No raw arbitrary topic value or resolution unknown-key name is echoed.
- Guard: every staged/tracked blob reaches hash checks; folder exclusions remain limited to text/key scans.
  The exact normalized canonical Land-name exemption is restricted to short option text. Ordinary short
  strings, name-containing passages, question/alt strings and hash/path/key protection remain in force.
- Deliberate tests: `validate.test.ts` still requires failure and the valid question ID, and adds a safe
  invalid-topic label plus non-disclosure assertion. `local-dataset.test.ts` excludes whole canonical names
  only. These align with explicit contract/owner decisions, rather than silently accepting rejected inputs.

## Topic, correction and restricted-source check

`content/topic-mapping.json` contains 300 general-question assignments using ID/topic/flag fields, with
no question/option/answer/image content; `content/topic-review.md` has 53 ID/proposed-topic/owner-decision
rows. Recorded owner approval of all 53 proposals and of the narrow Land exemption is in
`docs/qa/phase-4/slice-1-owner-decisions.md`. COR-5 retains its original false-count utterance and historical
measurements, with the independent auditor's explicit owner-authorized disposition. The 460 automatic /
0 unresolved measurement does not independently grade the official answers.

Real PDFs, generated questions/answers/images and local resolution files remain outside this milestone.
Counts/IDs-only evidence and synthetic fixtures are permitted; retain the final candidate-path/index guard
as a commit prerequisite. Existing candidate disclosure evidence is
`docs/qa/phase-4/slice-1-disclosure-check.json` (60 paths; zero path/hash/text/key/home-path findings).
The smaller final commit candidates must still be checked after staging; this report did not inspect a
future staged index and does not claim that a zero-staged-path guard proves disclosure safety.

## Executed focused verification

At 13:37:32 Europe/Berlin, reviewer executed:

```text
node_modules/.bin/vitest run lib/content/ingest/parse-catalogue.f9.test.ts lib/content/malformed-dataset.r2.test.ts tests/content/check.r1.int.test.ts tests/content/guard.r2.int.test.ts tests/content/repo-guard.test.ts lib/content/local-dataset.test.ts lib/content/validate.test.ts lib/content/topic-review.test.ts lib/content/ingest/resolutions.test.ts lib/content/ingest/resolutions.r1.test.ts --reporter=dot
Test Files 10 passed (10)
Tests 110 passed | 1 skipped (111)
Exit 0
```

The skip is not acceptance evidence. `git diff --check` also returned exit 0. Existing broader evidence:
`docs/qa/phase-4/slice-1-resume-battery.txt`, `openspec/changes/add-content-foundation/smoke-evidence.txt`,
`docs/qa/content-check-report.md`. Reviewer did not re-run the full battery or copy private content into reports.

## Logical local commit groups

1. F9 geometry/parser/comparison fix, strict loader/check diagnostics, synthetic tests and immutable
   F9/round-2 red/green logs. Include the sequencing-deviation report; label as a validated fix milestone,
   never a retrospective RED commit. Keep dependency/quality remediation in their existing separate commits.
2. Guard hash-scope fix and owner-approved exact-name exception, regressions, local no-copy test,
   owner decision/spec/requirement amendments and immutable guard red/green evidence. Shared owner-decision
   documentation can land once with this group; disclose dependencies on it in the first group's body.
3. ID-only topic mapping/review, count-agnostic preparation instructions, approved correction disposition,
   review/smoke/audit/build history, task reconciliation and generated trace/process evidence. Keep historical
   failures and fresh successes distinct; regenerate trace artifacts where the hook requires it.

All slice milestones use `Slice: 1`; do not invent `Refs:` trailers for the agent's delayed commits.
Validate the exact staged group with normal hooks. These groups may be adjusted for actual dependencies
without splitting the historical red logs from their context or implying tests were committed before code.

## Limits and gate status

PD-5's empty-scope trajectory verdict and PD-15/16's unapproved mechanism proposals remain separate
framework defects; they did not cause the agent's missed commit sequencing. G4 is not earned by this
report. Scope NOT delivered: archive/merge/release, later slices, global acceptance, UI/vision/a11y approval.
Historical dependency/build/baseline failures are preserved; later remediation evidence belongs to
`2f4e91f`, `5dcd586`, `docs/qa/phase-4/slice-1-followup-independent-review.md` and the fresh build/audit
artifacts. No old red report has been rewritten as green.

## Source binding

| Path | SHA-256 |
|---|---|
| `scripts/content/check.ts` | `aae2521c127b175ea7e36e8f55b2a36621ee2bdcca21448190c207e78e029cc6` |
| `lib/content/loader.ts` | `b3b45f4138cf414c68550be890f1441ae275da5c1a38e5b5b40b69f15bb3cb83` |
| `lib/content/validate.ts` | `dc46dce275c9b1dde97dc4d146bfc4696888fa3dc2086b8136a0817f6cd29c70` |
| `lib/content/ingest/join-text-items.ts` | `f0d746759f38942946ef1ea0e0d70414c0a53c89d6d331529f47af2cad8da4db` |
| `lib/content/ingest/parse-catalogue.ts` | `aa7e257176ed332d03c342745b2c0bc5961233c98a1e7ab577aeede9008c8162` |
| `lib/content/ingest/pdf-types.ts` | `15639307522838a6528c920921140d3e582476c40cb5145286d618c62fff8c5c` |
| `scripts/content/pdf.ts` | `43f5ba97995960cade0c6c71b10dc1665d35c10cbf3735bdf2d05219f350ddf3` |
| `lib/content/malformed-dataset.r2.test.ts` | `9df4ef08ea2a164a321601eb610052882ec54bc116cea5759bc17981c7051717` |
| `tests/content/check.r1.int.test.ts` | `1adf9ebbf1e525d1059ab2c96c5bf0faf47b327840d3e7556636644447d82d50` |
| `lib/content/ingest/parse-catalogue.f9.test.ts` | `d818015b70437c5deeb35880befc4ddbf5882bc3b09bb2367038e1111ac9b70a` |
| `scripts/content/guard.mjs` | `cb0ef778bb0dbe9f259908df389b77fd9c3060711c8c0be900b1fb220361334a` |
| `lib/content/topic-review.ts` | `3cd87b6537a74457adf53f671c2ca7fb21c66648348fa64bf00845592a9aeac5` |
| `lib/content/ingest/resolutions.ts` | `857c17bc73dfa714341dba5aecfbd135c65942f0041c69748f83a35ae6bd8dd6` |
| `tests/content/guard.r2.int.test.ts` | `d5071964dea0e080b85d0ac350fe50eb14db94af85c5cd8da59e4752266a03a5` |
| `lib/content/local-dataset.test.ts` | `685fa48c06def85095b8ff45e233666d1b1cbda43d1f2e811db5c65809205d5d` |
| `lib/content/validate.test.ts` | `f34549d5bd3bcbff0ecf2e5bd83696edf3c97ef099218b124beb685dfe863cec` |

## Gate-proposal attribution addendum — 2026-12-02

Independent exact-candidate/proposal review is recorded in
`docs/qa/phase-4/slice-1-g4-fix-proposal-review.md`. PD-5 producer truthfulness, PD-15 provenance/accounting
and PD-16 selected-scope applicability are direct slice-1 framework issues; candidate proof does not
resolve them or earn G4. Missing local RED/GREEN commit ordering remains the agent execution deviation
recorded above, not a consequence of those framework defects. Unrelated backlog remains untouched.
