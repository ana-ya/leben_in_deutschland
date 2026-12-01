# Improvement Proposal: improve-PD-6

- **Defect:** PD-6 (`docs/qa/process-defects.json`), missing-check. Eight MVP requirements declare `vision-verify`, but
  no mechanism existed. The G3 acceptance-method existence check was red (the "phantom acceptance method" the factory
  forbids before Phase 4).
- **Class / severity:** missing-check / P2 (it would become P0 if Phase 4 started without it).
- **Status:** approved → landing in the single commit carrying `Refs: PD-6`. The defect stays "proposed" in
  `process-defects.json` until the first slice with due evidence shows the mechanism working.

## Owner approval (verbatim, 2026-12-01)

> Approve the G3 vision-verify mechanism, implemented test-first. Ensure verdicts are tied to the current screenshot and
> implementation, and enforce synthetic-data-only screenshot generation. Missing evidence must never produce a false PASS.

## Scope

**New:**

- `scripts/check-vision.mjs` (`npm run check:vision`): gate-bearing, integrity-locked in this commit;
- `tests/check-vision.test.mjs`: 60 scenarios;
- `tests/waivers.test.mjs`: every open waiver suppresses exactly its approved ids;
- `npm run test:gates` now runs all three regression suites in CI (the `ci.yml` step is unchanged).

**Changed:**

- `scripts/qa-verify.mjs`: one battery member, `vision-verify` → `npm run check:vision`, so freshness is judged live and
  a stale report can never yield an overall Pass;
- `factory-lock.json`: the re-seal.

**Not in this commit:**

- the capture tool `npm run vision:capture`. It is slice 2's definition of done, in the plan;
- any change to `.claude/workflows/vision-verify.js` (factory, locked). The capture tool writes the bound JSON entries,
  and the `vision-judge` verdict records the hash of the image it judged;
- the remaining framework backlog.

## What the check guarantees

| Owner requirement | Mechanism |
|---|---|
| Verdict tied to the **current screenshot** | the screenshot is a regular, non-symlinked file inside the real `docs/qa/vision/`; its sha256 equals the recorded hash **and** the hash the `vision-judge` recorded for the image it judged (`[screenshot-mismatch]`, `[a35-location]`) |
| Verdict tied to the **current implementation** | `implementationDigest` covers the whole product tree (`app`, `src`, `lib`, `components`, `messages`, `public`, theme, render-affecting root config), whatever sources an entry declares. Any change → NOT-EARNED `[stale-implementation]`; a symlink in product code → FAIL `[binding]` |
| **Synthetic data only** (A-35) | the dataset must be `synthetic-fixture` (`[a35-dataset]`); `content/fixture/` must be a non-empty directory without symlinks (`[a35-fixture]`) matching the recorded digest (`[stale-fixture]`); nothing but referenced screenshots and the top-level `README.md` may sit in `docs/qa/vision/` (`[a35-unreferenced]`) |
| **No false PASS** for missing evidence | three-valued: evidence due once a slice is archived (from the plan's marked slice table and vision schedule); missing evidence → NOT-EARNED `[missing-evidence]`; product code with nothing due → NOT-EARNED `[no-evidence-due]`; SKIP-pending only before product code. Declarations fail closed (`[declaration]`, cross-checked with `trace/acceptance-contracts.json`); schedule and plan errors fail (`[unscheduled]`, `[plan]`); I/O errors → `[io]`; the top-level `met` must match the entries' static validity (`[consistency]`) |

**Known limit (stated, not hidden):** the bound fields are written by tooling, not a cryptographic attestation. Someone
who deliberately re-stamps current digests onto an old image still has to match the judge's own recorded image hash,
and the capture tool (slice 2) is the sanctioned writer. The review gate on each slice reviews the report entries.

## EXECUTED red → green proof

The tests were written first. Each review round's reproductions were added as **red** scenarios before the fix.

**Red 1: before the mechanism existed** (20 of 20 fail):

```text

Scope: 20 scenario(s)
Result: FAIL, 20 scenario(s)
exit=1
```

**Red 2: review round 1.** 16 new scenarios fail against the first implementation (missing or empty sources, `..` and
symlinked screenshots, a directory as the screenshot, the judge's hash, a blank or unknown schedule slice, duplicates, an
archived change not in the plan, stray non-image files, an empty fixture, unparsed `**MVP**`). The waiver test also caught
the waiver naming `BC-3` and `BC-10` beyond its six approved ids:

```text
$ node tests/waivers.test.mjs
FAIL  docs/qa/waivers/deploy-gated-future-rows.md mentions exactly FR-68, NFR-11, NFR-12, NFR-13, NFR-14, NFR-38 — got BC-10, BC-3, FR-68, NFR-11, NFR-12, NFR-13, NFR-14, NFR-38

Scope: 1 waiver(s)
Result: FAIL
exit=1
```

**Red 3: review round 2** (12 fail: product-path sources, baseline staleness, symlinks in sources, the
`Vision-Verify` / `vision-verify.` / `(manual)` / bold-id variants, contract mismatch, a README or .gitkeep in a
subfolder, a symlinked parent folder, a broken archive symlink):

```text
Scope: 52 scenario(s)
Result: FAIL, 12 scenario(s)
exit=1
```

**Red 4: review round 3** (5 fail: sources omitting the screen's route, a product-code symlink, a missing contracts
file, a blockquoted row):

```text
Scope: 57 scenario(s)
Result: FAIL, 5 scenario(s)
exit=1
```

**Red 5: review round 4** (3 fail: `public/` and `next.config.ts` staleness, and a false FAIL on the G1-approved A-35
prose line, now a verbatim regression):

```text
Scope: 60 scenario(s)
Result: FAIL, 3 scenario(s)
exit=1
```

**Green: final.** All suites pass. On this repository `check:vision` is NOT-EARNED [no-evidence-due], which is correct
because no slice owes evidence yet. G3 existence passes with only the six Future rows waived:

```text
$ npm run test:gates   # final: check-vision after review rounds 1-4
PASS  PR → main, unarchived change: release hygiene FAILS on the PR
PASS  PR → master, unarchived change: release hygiene FAILS on the PR
PASS  PR → main, archived change with clean review: PASSES
PASS  PR → main, archived change without review evidence: trajectory FAILS on the PR
PASS  PR → main as CI checks it out (merge commit, full history), archived slice with trailer on an earlier commit: PASSES
PASS  PR → feature branch (stacked PR), unarchived change: no release flag
PASS  PR → main before the capability plan (Phases 0–2): no release flag
PASS  PD-12: plan committed, then deleted (no changes, no phase record): release stays ON and traceability FAILS
PASS  PD-12: plan AND Phase 4 record committed, then both deleted: release stays ON and traceability FAILS
PASS  PD-12: shallow checkout after the plan was deleted (history unreadable): the CI release step FAILS closed
PASS  PD-12: only a Phase 4 record was ever committed, then lowered to Phase 3 (no plan, no change): release stays ON
PASS  PD-12: lower-case "**current phase:** phase 4" header raised then lowered: release stays ON (case-insensitive, like the tree check)
PASS  PD-12: only an OpenSpec change was ever committed, then deleted (no plan, no phase record): release stays ON
PASS  PD-12: Phase 4 claim buried under > 1 MiB of later handoff edits: release stays ON (bounded queries)
PASS  PD-12: Phase 4 claim that exists only in a merge commit (evil merge), later lowered: release stays ON
PASS  PD-12: a plan on an UNMERGED branch does not switch release mode on for PRs into main
PASS  PD-12 guard: loose files under openspec/changes (archive/.gitkeep, README.md, archive/.DS_Store) never count: release stays OFF
PASS  PD-12: not a git work tree: the CI release step FAILS closed
PASS  push → main, unarchived change: still FAILS (unchanged behaviour)
PASS  push → feature branch, unarchived change: no release flag (unchanged)

Scope: 20 scenario(s)
Result: PASS
PASS  no product code, no archived slice, no report: SKIP-pending (exit 0)
PASS  product code, no archived slice, no report: NOT-EARNED, never PASS
PASS  slice 5 archived, no report: NOT-EARNED [missing-evidence]
PASS  slice 5 archived, report lacks FR-4: NOT-EARNED [missing-evidence]
PASS  all due evidence present, bound and met: PASS
PASS  verdict met:false: FAIL [verdict]
PASS  verdict readable:false: FAIL [verdict]
PASS  top-level met:true while an entry is unmet: FAIL [consistency]
PASS  screenshot replaced after the verdict: FAIL [screenshot-mismatch]
PASS  screenshot file missing: FAIL [screenshot-mismatch]
PASS  implementation changed after the verdict: NOT-EARNED [stale-implementation]
PASS  fixture changed after the capture: NOT-EARNED [stale-fixture]
PASS  capture from a non-fixture dataset: FAIL [a35-dataset]
PASS  unreferenced image in docs/qa/vision/: FAIL [a35-unreferenced]
PASS  screenshot outside docs/qa/vision/: FAIL [a35-location]
PASS  fixture missing while evidence is due: FAIL [a35-fixture]
PASS  declared vision-verify requirement missing from the schedule: FAIL [unscheduled]
PASS  unparsable report: FAIL [report]
PASS  entry without bindings (no digests): FAIL [binding]
PASS  sources that do not exist (constant digest) : FAIL [binding]
PASS  empty source folder: FAIL [binding]
PASS  source escaping the repo or equal to the root: FAIL [binding]
PASS  screenshot path escaping docs/qa/vision with ../: FAIL [a35-location]
PASS  screenshot that is a symlink: FAIL [a35-location]
PASS  screenshot path that is a directory: FAIL [screenshot-mismatch], no crash
PASS  judge saw a different image than the file (verdict.screenshotSha256): FAIL [screenshot-mismatch]
PASS  blank schedule cell does not exempt a requirement: FAIL [unscheduled]
PASS  requirement scheduled for a slice not in the plan: FAIL [unscheduled]
PASS  duplicate schedule row: FAIL [unscheduled]
PASS  archived add-* change not in the plan's slice table: FAIL [plan]
PASS  slice-table row elsewhere in the document is ignored (marked block only)
PASS  stale entry with top-level met:true is still NOT-EARNED, never PASS [stale-implementation]
PASS  real-data capture with top-level met:true: FAIL [consistency]
PASS  stray non-image file (pdf/svg) in docs/qa/vision/: FAIL [a35-unreferenced]
PASS  README.md in docs/qa/vision/ is allowed
PASS  empty fixture folder: FAIL [a35-fixture]
PASS  vision-verify row that does not parse (**MVP**): FAIL [declaration]
PASS  sources with no product path (package.json) : FAIL [binding]
PASS  shared baseline (app/layout.tsx) changed, outside the declared sources: NOT-EARNED [stale-implementation]
PASS  source escaping upward (../x): FAIL [binding]
PASS  absolute source path: FAIL [binding]
PASS  symlink inside a declared source: FAIL [binding]
PASS  capitalised tag "Vision-Verify": FAIL [declaration]
PASS  punctuated tag "vision-verify.": FAIL [declaration]
PASS  annotated tag "vision-verify (manual)": FAIL [declaration]
PASS  bold id "**FR-19**" is still a declaration (owes a schedule row): FAIL [unscheduled]
PASS  declared set differs from trace/acceptance-contracts.json: FAIL [declaration]
PASS  README.md in a SUBFOLDER of docs/qa/vision/: FAIL [a35-unreferenced]
PASS  .gitkeep holding bytes in docs/qa/vision/: FAIL [a35-unreferenced]
PASS  evidence folder reached through a symlinked parent (docs/qa → outside): FAIL [a35-location]
PASS  broken symlink in the archive: tagged FAIL with a Result line, no crash
PASS  sources that omit the screen's route (lib/util.ts), route edited: NOT-EARNED [stale-implementation]
PASS  sources = app/layout.tsx only, route edited: NOT-EARNED [stale-implementation]
PASS  symlink anywhere in product code (lib/klar → outside): FAIL [binding]
PASS  contracts file missing while vision-verify is declared: FAIL [declaration]
PASS  vision-verify row inside a blockquote: FAIL [declaration]
PASS  public/ asset changed after the verdict: NOT-EARNED [stale-implementation]
PASS  next.config.ts changed after the verdict: NOT-EARNED [stale-implementation]
PASS  G1 prose bullet (verbatim A-35 line) mentioning vision-verify next to FR-7 is not a declaration
PASS  only slice 2 archived, its evidence present: PASS (slice 5 obligations not yet due)

Scope: 60 scenario(s)
Result: PASS
PASS  docs/qa/waivers/deploy-gated-future-rows.md mentions exactly FR-68, NFR-11, NFR-12, NFR-13, NFR-14, NFR-38

Scope: 1 open waiver(s)
Result: PASS
exit=0

$ npm run check:vision   # this repository today
NOT-EARNED [no-evidence-due] product code exists but no vision evidence is due yet (no archived slice owes any) — nothing is verified, so this is not a pass

Scope: 8 declared requirement(s), 0 due (requirement, slice) pair(s), 0 report entries
Result: NOT-EARNED
exit=1

$ node scripts/check-acceptance-methods.mjs --mode=existence
WAIVED [FR-68] deploy-gated: declares deploy-gated but no mechanism exists 
WAIVED [NFR-38] deploy-gated: declares deploy-gated but no mechanism exists 
WAIVED [NFR-11] deploy-gated: declares deploy-gated but no mechanism exists 
WAIVED [NFR-12] deploy-gated: declares deploy-gated but no mechanism exists 
WAIVED [NFR-13] deploy-gated: declares deploy-gated but no mechanism exists 
WAIVED [NFR-14] deploy-gated: declares deploy-gated but no mechanism exists 
acceptance (existence): 215 contract(s) across 131 requirement(s) — 0 failure(s), 6 warning(s), 0 pending
Result: PASS, 6 warning(s)
```

## Rollback (one revert)

`git revert <sha>` removes the check, the tests, the battery member and the re-seal together. No other state remains.
Ladder position: **hard** for the existence of the mechanism (G3). The qa-verify member is NOT-EARNED until the first
slice owes evidence, which is expected (`docs/current-state.md`).

## Approval & trailer convention

- **Human approver:** the project owner, 2026-12-01 (quoted above).
- **Review gate:** a fresh `code-reviewer` over four rounds (`review-findings.json`).
- **Location:** `docs/qa/improvements/PD-6/`, not `openspec/changes/` (PD-4).
- **Landing commit:** `Refs: PD-6`, with the integrity re-seal in the same commit.
