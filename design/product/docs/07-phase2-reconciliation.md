# Phase 2 reconciliation brief: owner decisions F-1 to F-8

**For:** Claude Code, before Phase 2 implementation starts
**Source:** owner decisions of 2026-11-30 on the eight points flagged in the MVP product design specification
**Applies to:** `requirements.md` (APPROVED, G1, 2026-11-30)
**Design reference:** [`spec/product-design-specification.md`](../spec/product-design-specification.md) (complete spec) and [`prototype/index.html`](../prototype/index.html)

The design spec (`spec/`), the prototype (`prototype/`) and Klar 1.2 already follow these decisions. `requirements.md` does not yet, so implementation could drift from the approved design. Reconcile the requirements first, then build.

## How to apply this

1. Work on a branch. Under BC-4, do not push or deploy without the owner's approval.
2. Under BC-6, IDs are never renumbered. A changed row keeps its ID and gets an inline mark: `(owner 2026-11-30: …)`. A new requirement is appended with the next free ID.
3. The wording below is proposed. The requirement text quoted here comes from the design review, not from a fresh copy of the file. If the current text differs, keep the intent of the decision, adapt the wording, and list the difference in the PR description. **Do not silently change scope.**
4. Check that **FR-90** is still the next free ID. If it is not, use the next free one and update the references listed under *Cross-references*.
5. Add or extend the acceptance tests listed per item. The prototype's `prototype/src/` shows the reference behaviour; it is not production code.
6. Open one PR titled `docs(requirements): reconcile owner decisions F-1..F-8 (2026-11-30)` and request owner review.

## Decisions and amendments

### F-1: restarted "all questions" run (keep current behaviour)

- **Decision:** keep the current behaviour.
- **Requirements:** FR-27 gets a clarifying note. FR-26 and FR-59 are unchanged.
- **Proposed note on FR-27:** `(owner 2026-11-30: a restart is not stored. After leaving a restarted run, re-entry follows FR-26: it resumes at the first unanswered question, or shows "all answered". No restart position is persisted (FR-59 unchanged).)`
- **Acceptance:** restart, answer 2 questions, leave, re-enter. The start card offers "Weiter bei Frage N" (the first unanswered question) and "Von vorn beginnen".

### F-2: practise a completed topic again (new requirement)

- **Decision:** learners can practise a completed topic again from the beginning. Previous progress is kept until new answers replace it.
- **Requirements:** new FR-90, MVP. FR-29 and FR-31 are unchanged; FR-31 still governs topics that have open questions.
- **Proposed FR-90:** `When every question of a topic has an answer status, the topic offers "Practise again from the start". It starts a topic session at the topic's first question in catalogue order. Existing statuses are kept and are only replaced, question by question, when the learner answers again (FR-53 rules apply). No status is cleared at the start. Priority: MVP. Verify: e2e, local-verifiable.`
- **UI (already in the design):**
  - **S3 Topics:** a completed topic card shows "Alle Fragen beantwortet" and a secondary button. The button label is de "Von vorn üben", en "Practise again from the start", ru «Начать тему сначала». The topic name is in its accessible name.
  - **S5 topic complete:** the same button, plus a note that earlier results stay saved until replaced.
- **Acceptance:**
  1. With all questions of a topic answered (mixed correct and wrong), the topic card shows the restart button and no "Üben" button.
  2. Restart opens question 1 of the topic, and storage is unchanged.
  3. Answering one question changes only that question's status.
  4. Topics with open questions still show "Üben" and resume per FR-31.
- **Prototype test:** `behave.mjs` checks 19–22.

### F-3: language switching on main screens only

- **Decision:** restrict language switching to the main screens.
- **Requirement:** amend FR-14.
- **Proposed amendment:** replace "at any time" with `at any time from the main screens (Start, Topics, Progress, Settings) and the first-run screen; not during a practice session or a running exam` and mark it `(owner 2026-11-30: F-3)`.
- **Acceptance:** no language control is rendered in practice or exam focus mode. Switching on a main screen applies at once and keeps progress.

### F-4: localized topic labels, German exam content

- **Decision:** topic labels may be localized. Official German exam content and institutional names stay German.
- **Requirements:** clarifying notes on FR-28 and NFR-27.
- **Proposed note on both:** `(owner 2026-11-30: topic names are UI labels and follow the app language. Exam content (question text, answer options, image descriptions) and institutional and official names are never translated: BAMF, Bundestag, Bundesrat, Bundesland names, "Leben in Deutschland", "Einbürgerungstest". Exam content is marked lang="de".)`
- **Acceptance:** in en and ru, topic names are translated, while question text, options and the listed names are German and carry `lang="de"`.

### F-5: interactive chips at least 48 px

- **Decision:** interactive chips have a touch target of at least 48 px. Non-interactive chips may be smaller.
- **Requirement:** amend NFR-25.
- **Proposed amendment:** add `Interactive chips (filters, toggles) have a target of at least 48 × 48 px. Non-interactive chips and badges (status, counts) may be smaller. (owner 2026-11-30: F-5)`
- **Klar:** fixed in 1.2. `.k-chip` has `min-block-size: var(--target-min)`. Badge is unchanged.
- **Acceptance:** the target-size check covers every interactive chip; badges are excluded.

### F-6: browser Back during an exam (approved)

- **Decision:** approved as designed.
- **Requirement:** clarifying note on FR-47. A-28 is unchanged.
- **Proposed note:** `(owner 2026-11-30: browser Back counts as in-app navigation and opens the "Leave the exam?" dialog. Reload and tab close discard the exam without a prompt, per A-28.)`
- **Acceptance:** Back during an exam opens the dialog. Cancel keeps the exam at the same question; Confirm leaves and discards it.

### F-7: reusable patterns in Klar

- **Decision:** add the required reusable patterns to Klar without redesigning the existing foundation.
- **Requirement:** a note on TC-4 / ADR-0003 (Klar as the UI foundation).
- **Proposed note:** `(owner 2026-11-30: Klar 1.2 adds TabBar, SideNav, Dialog (dialog and sheet), RadioList, StatusBreakdown, QuestionNavigator, Countdown, 8 icons and 35 message keys. Tokens are unchanged. The product uses these instead of app-local versions. Practice composes AnswerGroup, Button and Feedback; QuestionCard remains a learn-mode reference and is not used for the FR-18/FR-19 flow.)`
- **Port:** the Next.js port of the 7 components follows `reference/index.d.ts` and the boundaries in `docs/02-components.md`:
  - StatusBreakdown is server-safe.
  - TabBar, SideNav and RadioList are shared.
  - Dialog, QuestionNavigator and Countdown are client components.

### F-8: unanswered exam questions and progress

- **Decision:** unanswered exam questions count as incorrect for exam scoring but do not change existing learning progress.
- **Requirements:** amend FR-53. FR-45 is unchanged.
- **Proposed amendment:** replace "every answer of a scored exam" with `every answer given in a scored exam; unanswered questions count as incorrect for the score (FR-45) but do not change their status and do not enter the mistakes list` and mark it `(owner 2026-11-30: F-8)`.
- **Acceptance:** time out after answering 5 questions. The score counts 28 as wrong, and exactly 5 statuses change.

## Design-derived acceptance refinements (WX-4)

These were decided in the design within the existing requirements. Add them as acceptance criteria, not as new requirements:

| Area | Criterion | Requirement |
| --- | --- | --- |
| Time warning | At 5:00 left, the countdown switches to the warning style and makes one polite screen-reader announcement. | map to the covering FR |
| First run | One screen: language, Bundesland, "not official" note. | map to the covering FR |
| Exam start | The exam always opens at question 1. | map to the covering FR |
| Time-out result | The result is labelled "time ran out". | FR-48, FR-49 |
| Dialog at 0:00 | An open dialog closes, and the exam submits (FR-45 wins). | FR-45, FR-47 |
| Check action | Disabled with `aria-disabled` until an option is chosen; no inline empty-check error. | FR-18, A-27 |

Where the table says "map to the covering FR", or an ID does not match the current file, map each criterion to the requirement that covers the behaviour, and note the mapping in the PR.

## Cross-references to update after the amendments

- The traceability matrix (if any): add FR-90 against the e2e test.
- The screen table in `spec/product-design-specification.md` cites "FR-90 (proposed)" for S3 and S5. Drop "(proposed)" once the PR merges.
- `docs/02-components.md` and `reference/index.d.ts` are the contract for the 7 new components.

## Out of scope

No other requirement changes and no new screens. Nothing in this brief moves a Future item into the MVP.
