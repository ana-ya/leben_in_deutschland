# Slice 1 (add-content-foundation) — owner decisions

Date: 2026-12-01 (Europe/Berlin). Context: the task 1.4 spike
(`openspec/changes/add-content-foundation/spike-evidence.txt`) returned bold detection GO and
"one image per image question" NO-GO. Correction COR-4 records the wrong Phase 1 claim of 21 image questions.

## Decisions before the spike

| ID | Decision |
|---|---|
| S1-1 | PDF extraction library: unpdf 2.2.3 (ADR-0004). |
| S1-2 | The synthetic fixture has its own topic mapping, independent of the real one. |
| S1-3 | The commit guard scans for verbatim third-party strings of 20 characters or more. |
| S1-4 | The remaining defaults of the change design (OD-1 to OD-6) are approved. |

## Decisions on the spike finding (owner: "Approve as recommended")

| ID | Decision |
|---|---|
| S1-5 | Amend FR-4 through the requirements amendment protocol (BC-6): 43 image questions — 24 with one question image (8 general, `<Land>-08`) and 19 whose four answer options are images (3 general, `<Land>-01`), 100 images in total. Every image carries its own German text alternative. |
| S1-6 | Update the slice 1 data model: an image may sit on the question or on each answer option. Correct the counts in `docs/input/sources/README.md`. |
| S1-7 | Amend ADR-0004 and treat the amendment as re-approved: `fontExtraProperties: true` is required for bold detection; images are extracted per XObject (question or option); the per-page header logo is excluded; no canvas rendering is needed. |
| S1-8 | Picture options in slice 5 use a Klar-derived layout (a 2×2 grid of selectable image cards) without a separate design input; they are reviewed at the slice 5 vision checks. |
| S1-9 | Topic keys: `politik`, `geschichte`, `gesellschaft`. |
| S1-10 | COR-4 is dispositioned `resolved` once the amendments land, with the amended FR-4 as evidence. |

## Decisions on the slice 1 review gate (owner, 2026-12-01)

Review findings: code review F1–F15, security review SEC-1–SEC-10, spec audit CF-01–CF-11
(consolidated in `openspec/changes/add-content-foundation/review-findings.json`).

| ID | Decision |
|---|---|
| S1-11 | Approve the parser fixes (F1 hyphenation-agnostic comparison, F2 hyphen joining, F3 option continuation lines, F4 answer-section integrity) and the smaller fixes. |
| S1-12 | Approve the commit-guard improvements, kept proportionate to accidental disclosure: avoid unnecessary complexity and excessive false positives. |
| S1-13 | An absent local dataset and an existing but corrupt or unreadable dataset are different states: absent stays a visible skip (fresh clones and CI work without real content); corrupt or unreadable fails closed. |
| S1-14 | Approve a deterministic matching rule for the numeric-answer case (all 4 options a single digit; the marked answer ends in exactly one of them). Regression tests must prove the rule is unambiguous. |
| S1-15 | Reconcile the measured answer counts across all affected requirements, specs, design and tasks, through the amendment and correction procedures; preserve executed RED/GREEN evidence. |
| S1-16 | Scope stays limited to slice 1. The owner resolves G-014 and G-239 by hand and reviews the flagged topic-mapping cases; stop before archiving while owner input is pending. |

> Note (2026-12-01, task 7.5): the real-data measurement after the round 1 fixes gives 459 automatic matches and 1
> unmatched entry (G-014). G-239 matches through the approved typographic folding of the matching key (F8), so the
> owner's hand resolution under S1-16 is needed for G-014 only. Evidence: `openspec/changes/add-content-foundation/smoke-evidence.txt`.

## Topic review approval (owner, 2026-12-02)

The owner selected **"Approve all 53 proposed topics"** in Codex. All 53 decisions in
`content/topic-review.md` therefore equal their proposed topic. No mapping overrides.
The proposal has 300 entries: politik 161, geschichte 67, gesellschaft 72; 33 ambiguous
and 20 low-confidence entries were explicitly approved. This approves the topic assignments,
not independent answer-key verification or archive readiness.

## Exact official-name exemption (owner, 2026-12-02)

The owner selected **"Approve the exact-name exemption"** in Codex after the real-data scan
flagged one exact official Bundesland name in 10 legitimate tracked paths (G-025).
Exempt only exact names from the existing 16-entry `LANDS` list in short-option text matching
and the local no-copied-strings-in-source test. Do not exempt longer passages containing a name,
or PDF/image hashes, answer-key checks, path rules, or other short-option strings.
Evidence of the original failures: `docs/qa/phase-4/slice-1-review-r2-security.md`;
regressions and executed red/green: `openspec/changes/add-content-foundation/guard-r2-evidence.txt`.

## Round 2 contract clarifications (2026-12-02)

- Missing hand-resolution files are an error only when answers/descriptions remain unresolved.
  All-auto ingestion is permitted; no hand answer was invented.
- Invalid topic diagnostics identify the ID and invalid field without echoing arbitrary values,
  consistent with the no-content report rule. The original unit assertion expecting `wirtschaft`
  was deliberately replaced with assertions requiring an invalid-topic label and no raw value;
  this change resolves a conflict with NFR-32, not a weakening of invalid-topic rejection.
- Executed failures are preserved in `openspec/changes/add-content-foundation/red-evidence-r2.txt`.

## COR-5 owner disposition (2026-12-02)

The owner selected **"Resolve COR-5 by evidence"** in Codex after reviewing the correction
summary and the measured 460 automatic / 0 hand result. The independent process auditor records
the disposition in the existing correction artifact, preserving its original utterance/history.
This closes the incorrect historical count claim; it does not waive audit, build or baseline-integrity checks.
