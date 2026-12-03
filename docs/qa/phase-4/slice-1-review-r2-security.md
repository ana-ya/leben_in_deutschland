# Slice 1 review round 2 — security lens

Date: 2026-12-02 (Europe/Berlin). Fresh maker≠checker review, scoped to round 1 fixes (`git diff 6ae2f7e..HEAD`) plus current working-tree changes and relevant guard/readers. HEAD: `771d6cdc49bc38b46bf77e3280e67bd80aabebbc`. This is a findings report, **not a clean review verdict**. No source PDFs, catalogue text, answer-key values or images were included in retained evidence.

## Findings supported by executed synthetic reproductions

### SEC-R2-01 — hash checks skip renamed copies inside excluded folders (major)

- Location: `scripts/content/guard.mjs:44`, `:393`, `:432`.
- Mechanism: `SCAN_EXCLUDED` is used before constructing blobs, so its text-scan exclusions also disable the source-PDF hash check. `docs/input/sources/renamed.bin` is not caught by the `.pdf` path rule and is never hashed. The same applies to a source PDF renamed under `content/fixture/`, which is exempt for synthetic text but should not be exempt from protected hashes. Developer copy/rename can therefore disclose a source PDF despite the stated “whatever its name or folder” promise (SEC-1/CF-04).
- Executed repro: temporary Git repository, synthetic bytes pinned by SHA-256 in `docs/input/sources/README.md`, same bytes staged as `docs/input/sources/renamed.bin`. `runPreCommitGuard` returned **0**; `runRepoCheck` returned **0 path violations, 0 hash violations**; hash check logged **0 blobs**. No real content was used and no commit was made.
- Fix direction: hash all staged/tracked blobs; apply folder exclusions only to the intended text/answer checks. Add synthetic regressions for both pre-commit and repository paths, including `content/fixture/`.

### SEC-R2-02 — malformed mapping ID is printed as content (minor)

- Location: `lib/content/topic-review.ts:101` in the reviewed snapshot.
- Mechanism: failed entry validation appends any string-valued raw `e.id` to `formatIds`; `runCheck` renders that value in terminal and report. This bypasses SEC-9's rule that only schema-valid labels may be printed. A developer accidentally pasting content into an ID field gets it copied into a committable report.
- Executed repro: temporary synthetic fixture copy, first mapping ID changed to a synthetic sentinel. `runCheck` returned **1**; **both terminal and report contained the sentinel verbatim**. Direct `checkTopicReview` reproduced the same leak. Independently reproduced by spec-compliance reviewer (SC-R2-02).
- Fix direction: validate labels against the ID schema, otherwise print entry position. Test generated/fixture CLI paths as well as the pure helper.

### SEC-R2-03 — resolution schema errors echo arbitrary property names (minor)

- Location: `lib/content/ingest/resolutions.ts:41` in the reviewed snapshot.
- Mechanism: raw Zod `issue.message` for `unrecognized_keys` contains unknown property names from the local resolution JSON. `runIngest` renders these returned errors. If a pasted catalogue string becomes an object key, that string appears in output despite the counts/IDs-only contract.
- Executed repro: `applyResolutions` given a synthetic file with an extra sentinel-named key produced one error containing that sentinel. The pipeline calls `resolutionErrorsMessage` with these errors; no sanitization intervenes.
- Fix direction: emit a controlled schema-error vocabulary plus numeric/known-field paths, avoiding raw schema messages that quote user values/keys. Preserve useful allowed-value hints. Add a synthetic unknown-key regression.

### SEC-R2-04 — legitimate hyphenated Land name blocks the existing repository (major usability)

- Location: `scripts/content/guard.mjs:scanWords/buildKeys` (reviewed lines 117–153); current repository test `tests/content/repo-guard.test.ts:33`.
- Mechanism: the 2–7-word whole-string scan treats a hyphenated proper name as multiple words. A G-025 option exactly matches an approved `LANDS` constant, tokenizes to **2 words / 22 normalized characters**, and becomes a protected phrase. Legitimate references in constants/specs/design are then rejected. This is inconsistent with S1-12's proportionality/no excessive false-positive direction and the design's single-word vocabulary rationale.
- Executed evidence: with generated dataset present, focused security test run failed `runRepoCheck reports no violation on this repository` with **10 G-025 matches** (design documents/prototype, constants, specs and fixture helper). Programmatic comparison confirmed the flagged option is exactly an approved Land name; no catalogue string was emitted.
- Fix direction: determine an explicit proportional rule for hyphenated names/ordinary vocabulary and test it synthetically; do not silently waive the repository failure or delete legitimate product constants. This report does not authorize an allowlist/policy deviation.

## Prior SEC finding closure assessment

| Finding | Assessment in this snapshot |
|---|---|
| SEC-1 / CF-04 | Partial: hashing and normal-path tests exist, but SEC-R2-01 bypass remains. |
| SEC-2 | Normalization/shingles implemented, synthetic escape/case tests pass; real-data false positive SEC-R2-04 remains. |
| SEC-3 | Threshold-based answer-key detection implemented; synthetic positives/negative controls pass. |
| SEC-4 | Absent dataset is visibly skipped; unreadable/missing files fail closed in pre-commit; synthetic tests pass. No claim that every semantically malformed JSON shape is validated by guard. |
| SEC-5 | Text-scan skips list reasons/counts; blobs in normal scope still hashed. SEC-R2-01 is the excluded-folder limitation. |
| SEC-6 | Case-insensitive path rules implemented and tested. |
| SEC-7 | `prepare` hook installer implemented, subprocess arguments safe, activation test passes. Hook-install failure produces an explicit notice/manual command. |
| SEC-8 | Image path schema rejects traversal and invalid names; rejected references are not probed, tests pass. |
| SEC-9 | Parent is fixing generated question-ID/null cases; additional topic mapping/resolution output leaks above remain. |
| SEC-10 | Shell interpolation replaced by `execFileSync` arrays. No shell is used for staged file paths. |

## Checklist and test evidence

- Authorization, authentication/session handling, SQL/CSV injection, tenant isolation, rate limits: **not applicable** to this local CLI/data slice; no new routes, accounts, database or external service calls. No claim about later slices.
- Input/path handling: image path restrictions reviewed; unresolved malformed-output paths identified above. PDF opening explicitly disables eval.
- Secrets/config: `.env*`, local source PDFs, generated dataset and local resolutions remain ignored; path/hash/content rules reviewed. This was not a history-wide secret scan.
- Dependencies: parent's fresh audit is still red on `tar` through OpenSpec/skills. Dependency assessor found the advisory concerns synchronous stream extraction while the installed caller uses async file extraction; that does not waive the gate. No forced major override/downgrade was applied by this reviewer.
- Abuse resistance: inputs are trusted local developer files; no remote upload surface in scope. Guard is deliberately for accidental disclosure, not a determined insider.

Executed command:

```text
npx --no-install vitest run tests/content/guard.test.ts tests/content/guard.r1.test.ts tests/content/guard.int.test.ts tests/content/guard.r1.int.test.ts tests/content/repo-guard.test.ts tests/content/hooks-install.int.test.ts lib/content/schema.r1.test.ts tests/content/check.r1.int.test.ts
8 files: 7 passed / 1 failed. 128 tests: 127 passed / 1 failed.
Failure: real-dataset G-025 short-whole-option false positives (10 paths).
```

Synthetic reproduction commands ran directly through Node imports in temporary directories, restored/removed in finally blocks. No product code edits, dependency changes or commits. The parent's stream-check fix was still in progress; this review does not certify F9 comparison or final battery. Findings need adversarial verification and fix/recheck before a clean gate can be claimed.

## Source binding at report creation

| File | SHA-256 |
|---|---|
| `scripts/content/guard.mjs` | `7d7ad1b9ab569d0b6da9262e81d496fe1c72980579fc522f30b6c11cfc878319` |
| `lib/content/topic-review.ts` | `3cd87b6537a74457adf53f671c2ca7fb21c66648348fa64bf00845592a9aeac5` |
| `lib/content/ingest/resolutions.ts` | `857c17bc73dfa714341dba5aecfbd135c65942f0041c69748f83a35ae6bd8dd6` |
| `scripts/hooks-pre-commit.mjs` | `c95bf5d008deb9c91f89ab36ff119573e6b00f0d49015688fcff946d993f8dd6` |
| `scripts/install-hooks.mjs` | `9fafad0fb613a5340e5811baf55ef158a43cd55682047cc2bc5c71d386cfb4af` |
| `lib/content/schema.ts` | `61f9ba0e4122982b7f5261465472b6d3a213dcce9215587c6c6f852b8d763415` |
| `lib/content/validate.ts` | `393e182a4b980d88cbc105ef41e133b361252495b4219e5283f3a1a42588db33` |
| `scripts/content/check.ts` | `aae2521c127b175ea7e36e8f55b2a36621ee2bdcca21448190c207e78e029cc6` |

## Independent recheck after fixes — 2026-12-02

All four security-lens findings above are **closed in the reviewed working-tree snapshot**, with these limits: the dependency audit remains red; this is not archive/release approval or a verdict on tests outside the named scope. Parent source changes were independently reread by this reviewer; no product fixes were authored by the reviewer.

| Finding | Closure evidence |
|---|---|
| SEC-R2-01 | Both staged/tracked loops now read every blob before hashing. Folder exclusions apply inside text/answer scanning only. `tests/content/guard.r2.int.test.ts` blocks renamed pinned bytes under both `docs/input/sources/` and `content/fixture/`, and copied generated-image bytes under fixture; separate controls preserve synthetic text/key exemptions. |
| SEC-R2-02 | `checkTopicReview` emits a schema-shaped ID or entry position. Direct original sentinel reproduction now reports `topicReviewLeaksSentinel=false`, `positionLabel=true`; malformed-dataset regression passes. |
| SEC-R2-03 | `unrecognized_keys` maps to a fixed instruction; the arbitrary key is not included. Direct original sentinel reproduction now reports `resolutionUnknownKeyLeaksSentinel=false`, `errorCount=1`; rejection remains enforced. Numeric/known-field paths and allowed-value hints remain useful. |
| SEC-R2-04 | Owner explicitly approved exact canonical Land-name short-option exemption (`docs/qa/phase-4/slice-1-owner-decisions.md`, “Exact official-name exemption”). Implementation checks exact normalized names only in short **option** text. Ordinary short strings and passages merely containing names remain scanned. PDF/image hashes, paths and key detection are unaffected. Controls and real repository guard test pass. |

Additional parent fix: invalid topic values are rejected and diagnosed without echoing the raw value. This follows the counts/IDs-only contract and was independently read; its synthetic regression passes.

Executed recheck:

```text
npx --no-install vitest run tests/content/guard.r2.int.test.ts tests/content/guard.r1.test.ts tests/content/repo-guard.test.ts lib/content/malformed-dataset.r2.test.ts tests/content/check.r1.int.test.ts lib/content/topic-review.test.ts lib/content/ingest/resolutions.test.ts lib/content/ingest/resolutions.r1.test.ts
8 files passed; 117 tests passed; exit 0.
```

No new supported security defect found in this recheck scope. The parent's audit failure on the development dependency chain remains a separate unresolved gate; it was not suppressed, downgraded or accepted here. Full final battery, source-PDF smoke, independent answer-key verification, and archive decision are outside this closure statement.

### Recheck source binding

| File | SHA-256 |
|---|---|
| `scripts/content/guard.mjs` | `cb0ef778bb0dbe9f259908df389b77fd9c3060711c8c0be900b1fb220361334a` |
| `lib/content/topic-review.ts` | `3cd87b6537a74457adf53f671c2ca7fb21c66648348fa64bf00845592a9aeac5` |
| `lib/content/ingest/resolutions.ts` | `857c17bc73dfa714341dba5aecfbd135c65942f0041c69748f83a35ae6bd8dd6` |
| `lib/content/validate.ts` | `dc46dce275c9b1dde97dc4d146bfc4696888fa3dc2086b8136a0817f6cd29c70` |
| `tests/content/guard.r2.int.test.ts` | `d5071964dea0e080b85d0ac350fe50eb14db94af85c5cd8da59e4752266a03a5` |
| `lib/content/malformed-dataset.r2.test.ts` | `9df4ef08ea2a164a321601eb610052882ec54bc116cea5759bc17981c7051717` |
| `lib/content/local-dataset.test.ts` | `685fa48c06def85095b8ff45e233666d1b1cbda43d1f2e811db5c65809205d5d` |
