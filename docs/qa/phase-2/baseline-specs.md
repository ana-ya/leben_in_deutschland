# Phase 2: design-aware baseline specs (WX-4) → G2

- **Date:** 2026-11-30 to 2026-12-01 (Europe/Berlin)
- **Branch:** `docs/reconcile-f1-f8`. The owner pushes; BC-4 applies.
- **Inputs:**
  - `docs/requirements.md` (G1-approved, reconciled F-1..F-8, § 5.1)
  - `design/product/spec/product-design-specification.md` (S0–S12)
  - `design/product/prototype/`
  - Klar 1.2 (`design/klar/`)

## Process (MASTER-PROMPT Phase 2, `spec-pipeline`)

The `spec-pipeline` workflow needs a workflow runner, which this session did not have. Its steps were run by hand with
the same agents and order, maker ≠ checker:

1. **Author:** nine parallel `spec-writer` agents, one per capability, with a shared brief.
2. **Critique:** nine fresh read-only critics, one per spec. All nine drafts were marked not acceptable (100 issues in total).
3. **Revise:** each original writer applied its critique, plus shared orchestrator rules: one owner per assertion, light
   theme only (TC-4), valid capability names, absence-only storage assertions outside learning-progress,
   fixture-first scenarios, no invented scope.
4. **Cross-check:** one fresh reader checked all nine specs. Result: all MVP FRs covered, no gaps, no duplicates, all
   six § 5.1 criteria present. Nine small overlaps were found and fixed by one `spec-writer`.

Framework finding: the workflow runner is not available in every session, and Phase 2 has no documented fallback
(recorded as F-19 in `docs/phase-0-checklist.md` § 3.4).

## Capabilities

| Capability | Owns | Design |
|---|---|---|
| `question-catalogue` | FR-1, 2, 3, 4, 7, 8, 9, 82; NFR-27 | S4, S8, S9, S12 |
| `content-ingestion` | FR-83–89; NFR-32, 34, 37 | S0 |
| `app-shell` | FR-14; NFR-3, 4, 5, 7, 10, 15–20, 22, 24, 26, 28–31 (cross-cutting gates) | IA and navigation, layouts, S11c |
| `onboarding-and-settings` | FR-10, 12, 60, 61; NFR-1 | S1, S11, S11a, S11b |
| `practice-session` | FR-16–23; NFR-21, NFR-23 (learning part), NFR-25 | S4, S5 |
| `practice-modes` | FR-24–36, FR-90 | S2, S3, S5, S6 |
| `exam-simulation` | FR-37–42, 44, 45, 47, 81, 48, 49; NFR-23 (exam part) | S7, S8, S8a–c, S9 |
| `learning-progress` | FR-52–56, 59, 62; NFR-2, 35, 36 | S2, S10 |
| `information-and-legal` | FR-6, 66, 80; NFR-41 | S1, S2, S12 |

Every MVP FR (64) and MVP NFR (30) is on a `Covers:` line in exactly one spec. NFR-23 is deliberately split
between learning and exam. No Future row is claimed. Evidence: `docs/qa/phase-2/g2-battery-2026-12-01.txt`.

## Decisions taken during spec authoring (for owner review; they do not block G2)

Readings of requirement rows, made only to make scenarios decidable. Each is marked "(derived)" in the specs.

**Content and data**

1. **Content file locations.** The requirements fix none of these, so the specs chose:
   - `content/generated/`, the git-ignored dataset, read only by `lib/content/loader.ts` via `CONTENT_DIR`
   - `content/local/answer-resolutions.json`, git-ignored
   - `content/schema/` and `content/fixture/`
   - `content/topic-mapping.json` and `content/topic-review.md`
   - `docs/qa/content-check-report.md`
2. **Synthetic fixture.** It has the full real structure: 300 general questions in 3 topics, 16 × 10 Bundesland
   questions and 21 image questions with project-owned synthetic images. Its text matches
   `^Synthetische (Frage|Antwort|Bildbeschreibung) …$`.
3. **"Incomplete dataset" (FR-86)** means the dataset fails the NFR-32 structural checks, for example a wrong option
   count, a broken key or a missing description.
4. **Commit guard (FR-87).** When the local dataset is present, the guard also scans staged files outside the
   content folders for catalogue text. CI applies path rules only. The hand-resolution file is always blocked.
5. **Stored data (FR-59, NFR-36).** The stored shape is
   `{schema, prefs:{land, lang}, status:{id: correct|incorrect}}`.
   - An invalid Bundesland or language counts as corrupt: the app resets everything and shows a notice on S1.
   - Missing data starts the first run without a notice.
   - Status entries for unknown IDs are ignored.
6. **Storage failure mid-visit.** A write that fails during a visit switches the app to memory-only storage and shows
   the FR-62 warning for the rest of the visit. This deliberately differs from the prototype, which ignores the
   failure silently.

**Questions and topics**

7. **Numbering.** "Frage N von 310" and "Weiter bei Frage N" use the position in the set (301–310 for the Bundesland
   questions). The catalogue number "Nr." of a Bundesland question is 1–10 within its state.
8. **Mistakes set.** Questions come in catalogue order and the set is fixed while it runs. S6 appears only when the
   mistakes set is opened with an empty list.

**Exam**

9. **Leaving.** Confirming "leave" after the close button goes to Start. Confirming after browser Back goes to S7.
   Browser Back after hand-in goes to S7. Opening the result path directly or reloading it goes to Start (FR-50 is Future).
10. **Equal chance (FR-37).** Checked as ±10 % over 30,000 seeded draws.
11. **When statuses change.** Exam statuses change only on hand-in or time-out.

**Language and accessibility**

12. **Language button.** It appears on every main-shell screen (S2, S3, S5–S7, S9–S11a, and S12 after setup). It is
    absent on S0, S4, S8 and S8a–c, and on S12 opened before setup. This reads FR-14's "main screens" through the design.
13. **S11c keyboard behaviour.** Arrow keys move the selection, Enter applies and closes, Escape cancels. A click or
    tap applies at once. **This differs from the prototype**, which applies the language on the first arrow key.
14. **Touch targets (NFR-25).** Checked at the six design viewports × 3 languages, labelled "sampled". A measurement
    within 2 px of the minimum triggers a 1-px sweep.

**About and README**

15. **About (S12).** It is reachable before setup from S1 only, not from S0.
16. **NFR-41 check** (`npm run check:attribution`). It reads `README.md` and the About message strings, but not
    `docs/` or `openspec/`. It flags claims using a maintained de/en/ru pattern list that skips negated sentences.
17. **README wording (FR-80).** The headings and exact sentences for parts (a)–(d) were drafted by the spec-writer.
    **Please approve the wording.**

## Open owner questions

1. **Browser Back during practice** is not specified in any row; F-6 covers the exam only. Should it act like "Üben beenden"?
2. **F-4 acceptance:** should official names in en/ru UI text carry `lang="de"`? This is currently not required (A-36).
3. **NFR-27 vs the design's About copy.** The en/ru text spells out "Federal Office for Migration and Refugees (BAMF)".
   The specs allow this as long as "BAMF" appears. Confirm?
4. **Copy:**
   - The German singular hand-in text "1 Frage ist noch nicht beantwortet. Sie zählen als falsch." is ungrammatical.
   - The S9 progress note after a time-out with 0 answers is misleading.
5. **FR-82:** may review entries stay undecided? The spec requires a decision for every flagged entry before the
   content scope is claimed done.
6. **Delete all data (FR-61):** the app language returns to German. Saving an unchanged Bundesland shows no notice.
7. **README wording** (decision 17) and **S11c keyboard rule** (decision 13).

## Owner decisions on this record (2026-12-01)

> Approve the UX recommendations, except the README legal wording, which I want to review separately.

From the project owner, in chat, 2026-12-01 (Europe/Berlin). Applied as follows:

| Item | Status |
|---|---|
| UX decisions 7–9, 12–15 above (numbering shown to learners, mistakes set, exam leaving, language-button placement, S11c keyboard rule, touch-target sampling, About reachability) | **Approved** (UX recommendations) |
| Technical decisions 1–6, 10, 11, 16 above (content file locations, fixture shape, incomplete-dataset definition, commit-guard scope, stored-data shape, storage-failure handling, equal-chance tolerance, status timing, NFR-41 check scope) | **Not covered by the UX approval** (PR #1 review). They are spec-authoring decisions inside the owner-approved requirements and stay open for owner review, and the specs mark them "(derived)". |
| Open question 2 (`lang="de"` on official names in en/ru UI text) | **Approved as recommended:** not required (A-36) |
| Open question 3 (en/ru About may spell out the BAMF name as long as "BAMF" appears) | **Approved as recommended.** The PR #1 review asked to require the German name instead (NFR-27). The owner's explicit decision stands; the review point is recorded here for the owner, not applied. |
| Open question 5 (every flagged FR-82 entry needs an owner decision before the content scope is claimed done) | **Approved as recommended** |
| Open question 6 (after deleting all data the app language returns to German; saving an unchanged Bundesland shows no notice) | **Approved as recommended** |
| Decision 17 and open question 7a: README legal wording (FR-80) | **Not approved. The owner will review it separately.** The `information-and-legal` scenarios that pin README headings and sentences stay provisional until then |
| Open question 1: browser Back during practice | **Still open.** The record gave no recommendation. Proposal: Back acts like "Üben beenden" (leave without a dialog, checked answers kept, FR-21), consistent with F-6 covering only the exam |
| Open question 4: copy fixes | **Partly applied.** The singular "1 Frage ist noch nicht beantwortet. Sie zählt als falsch." is now in the exam spec: the PR #1 review flagged the spec as requiring a grammatical error. The Russian singular needs the same fix when the strings are ported. **Still open:** hiding the S9 progress note when the exam had 0 given answers |

## G2

| Criterion (`.project-factory/checklists/quality-gates.md` § G2) | Status | Evidence |
|---|---|---|
| One spec per capability under `openspec/specs/`; commands green | PASS: 9 specs, 97 requirements, 425 scenarios; `openspec validate --all --strict` 9/9; traceability 0 failures, every MVP FR cited by a spec | `docs/qa/phase-2/g2-battery-2026-12-01.txt` |
| Every MVP FR in exactly one spec; no contradictions; error-path scenarios present | PASS: ownership check in the battery. The fresh cross-check found 0 gaps and 0 duplicates; its 9 contradictions and overlaps were fixed and re-validated. Error paths were added in the critique round | this record; battery |

**G2 earned 2026-12-01.** `gate-status` prints "G2 PASS", but that is computed from traceability alone (F-02), so the
evidence above is what counts. It also now prints "G8 PASS" with no UAT run. That is another vacuous pass of the same
kind and must not be cited.

## Next

Phase 3, the capability plan (`docs/mvp-capability-plan.md`) → G3. Its open G3 items are:

- the `vision-verify` mechanism;
- the F-14 waiver or fix for `deploy-gated` Future rows;
- the A-35 screenshot guard;
- the mechanisms the specs name: `check:attribution`, `check:audit`, `content:check`, the pseudo-locale test.

Creating the plan turns on CI release mode (`scripts/check-release-mode.mjs`).
