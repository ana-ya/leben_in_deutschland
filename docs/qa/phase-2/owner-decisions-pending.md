# Owner decisions before Phase 3 (2026-12-01)

The specs already carry these decisions, marked "(derived)". The UX approval did not cover them
(`docs/qa/phase-2/baseline-specs.md` § Owner decisions). Each is a reading inside the approved requirements; none adds scope.

## Owner decision (verbatim, 2026-12-01, Europe/Berlin)

> PD-12 is accepted. Approve technical decisions T-1 through T-9 and record COR-2 as resolved with evidence.
> Additional decisions:
>
> * Browser Back during practice exits without confirmation and preserves checked answers.
> * Hide the progress note when an exam times out with zero submitted answers.
> * Approve the failed-deletion notice: “Die gespeicherten Daten konnten nicht gelöscht werden. Bitte versuche es erneut.”
> * Accept KP-1 to KP-7 as acceptance checks for the relevant implementation slices.
> * Leave README legal wording pending my separate review.

| Item | Status | Applied in |
|---|---|---|
| T-1 to T-9 | **Approved** | the specs (each was already in the specs; the "(derived)" marks stay as provenance) |
| COR-2 | **Resolved with evidence** | `retro/corrections/002-…correction.json` (disposition) |
| Browser Back during practice | **Decided:** leaves like "Üben beenden" (no confirmation, checked answers kept) | `practice-session` FR-21 requirement and scenario |
| Progress note after a time-out with zero answers | **Decided:** hidden | `exam-simulation`, scenario "No progress note after a time-out with zero answers" |
| Failed-deletion notice copy | **Approved:** "Die gespeicherten Daten konnten nicht gelöscht werden. Bitte versuche es erneut." | `onboarding-and-settings`, scenario "Deletion that cannot remove the stored record" (manual retry; no automatic retry) |
| Deletion when the app cannot tell whether stored data exists (PR #1 review, owner decision 2026-12-01: "If the application cannot determine whether stored data exists, treat it as a failed deletion and display the already approved error notice. Do not claim successful deletion.") | **Decided:** treated as a failed deletion; S11 stays open with the approved notice, and nothing is reported as deleted | `onboarding-and-settings`, FR-61 requirement and scenario "Deletion when the stored data state is unknown" (replaces the earlier in-memory scenario that showed S1) |
| KP-1 to KP-7 | **Accepted** as acceptance checks for the implementation slices | `docs/qa/phase-2/klar-port-acceptance-checks.md` |
| README legal wording (FR-80) | **Approved 2026-12-01 with amendments** | `docs/qa/phase-3/readme-legal-approved.md`; `information-and-legal` README scenarios pinned |

## Technical decisions (recommendation: approve all; approved 2026-12-01)

| # | Decision | Where | Recommendation and reason |
|---|---|---|---|
| T-1 | Content file locations: `content/generated/` (git-ignored, read only by `lib/content/loader.ts` via `CONTENT_DIR`), `content/local/answer-resolutions.json` (git-ignored), `content/schema/`, `content/fixture/`, `content/topic-mapping.json`, `content/topic-review.md`, `docs/qa/content-check-report.md` | content-ingestion, question-catalogue | **Approve.** One loader is the only reader, so third-party content has a single entry point, and the guard (FR-87) can key on fixed paths. |
| T-2 | The synthetic fixture has the full real structure (300 general in 3 topics, 16 × 10 Bundesland, 21 image questions with project-owned images); all text matches `^Synthetische (Frage\|Antwort\|Bildbeschreibung) …$` | content-ingestion, question-catalogue | **Approve.** CI then exercises real counts and shapes, and the pattern makes "no BAMF text" checkable. |
| T-3 | "Incomplete dataset" (FR-86) = fails the NFR-32 structural checks → S0 setup screen | content-ingestion, question-catalogue | **Approve.** One definition, shared by the loader and `content:check`. |
| T-4 | Commit guard: when the local dataset is present, staged files outside the content folders are also scanned for catalogue text. CI applies path rules only (it has no dataset). The hand-resolution file is always blocked | content-ingestion | **Approve.** This is the strongest guard possible without committing the restricted text. |
| T-5 | Stored data `{schema, prefs:{land: one of 16 \| null, lang: de\|en\|ru}, status:{id: correct\|incorrect}}`. Anything else, or another schema version → full reset + notice on S1. Missing → quiet first run. Status ids not in the dataset are ignored | learning-progress | **Approve.** It survives catalogue updates and never crashes. `land: null` keeps a language chosen on S1 (PR #1 review). |
| T-6 | A storage write that fails mid-visit → in-memory mode plus the warning for the rest of the visit, no retry. A deletion that cannot remove the stored record is never reported as done (S11 shows an error notice; its copy will be shown to you at implementation) | learning-progress, onboarding-and-settings | **Approve.** AGENTS.md: external calls never fail silently. This deliberately departs from the prototype's silent catch. |
| T-7 | Exam "equal chance" (FR-37) is tested as ±10 % over 30,000 seeded draws; a fresh draw per start, and an identical set is allowed | exam-simulation | **Approve.** It's a test tolerance only and changes no behaviour. |
| T-8 | Exam answers change question statuses only on hand-in or time-out, never while the exam runs | learning-progress, exam-simulation | **Approve.** This follows from FR-47/FR-81: an abandoned or reloaded exam changes nothing. |
| T-9 | NFR-41 check (`npm run check:attribution`): reads `README.md` and the About strings (de/en/ru), not `docs/` or `openspec/`. Its claim patterns include "verified/geprüft/проверен" and "checked" when the project is the subject. Negated sentences pass | information-and-legal | **Approve.** It catches false verification claims without failing on the required "not verified" sentence. |

Decided on 2026-12-01 (table above): browser Back during practice, the S9 progress note after a time-out with no
answers, and the failed-deletion notice copy. The README legal wording (FR-80) was approved on 2026-12-01 (`docs/qa/phase-3/readme-legal-approved.md`).

## COR-2: evidence and recommended disposition

- **The correction:** `retro/corrections/002-claim-corrected-pr-1-review-release-mode-timing-.correction.json`
  (failure mode `wrong-claim`, source: the PR #1 CodeRabbit review).
- **Contradicted claims:**
  - `docs/qa/phase-2/release-mode-timing.md` said turning release mode on at Phase 3 "closes the delete-the-plan
    loophole".
  - The selector's own comment (`scripts/check-release-mode.mjs`, from the F-12 work) said release mode is "never
    switched back off".
- **Why both were false:** the selector was stateless. With no OpenSpec change and no Phase ≥ 4 record, deleting the
  plan turned release mode OFF and CI stayed green.
- **Evidence the claim was wrong:** the PD-12 RED run in `docs/qa/improvements/PD-12/proposal.md`. Scenario "plan
  committed, then deleted" gave an empty flag, and traceability passed.
- **What was done:**
  1. **Doc corrected:** `release-mode-timing.md` (finding 1 and recommendation) and the handoff gotcha now state the
     truth (commit `1901bba`).
  2. **Root cause fixed as PD-12** (commit `c86087f`, `Refs: PD-12`): release mode stays ON once a trigger was ever
     committed in the ancestry of HEAD, and it fails closed when history is unreadable. Two independent review rounds
     were run, and the integrity lock is re-sealed.
  3. **Regressions:** 20 scenarios run in every CI build (`npm run test:gates`):
     - the plan deleted;
     - the plan **and** the phase record deleted;
     - a phase-only record lowered;
     - a change-only record deleted;
     - a history over 1 MiB;
     - a merge-only claim;
     - an unmerged branch (stays OFF);
     - a shallow clone and a non-git directory (fail closed).

     Red 9 of 20 on the locked files, green 20 of 20.
- **Disposition: `resolved` (owner, 2026-12-01)**, fixed by evidence, not waived. COR-1 used the same pattern.
- **Gate that should have caught it:** none existed. It was a narrative claim in a QA report, the class
  `done-claims-need-evidence` covers. The lesson applied: the claim now cites executable evidence (the regression
  scenarios) instead of reasoning.
