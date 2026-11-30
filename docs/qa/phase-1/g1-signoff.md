# G1 sign-off: Product framing

- **Gate:** G1 (`.project-factory/checklists/quality-gates.md` § G1), Checkpoint 1
- **Date:** 2026-11-30 (Europe/Berlin)
- **Approved by:** the project owner, in chat
- **Scope approved:** `docs/requirements.md`, `docs/product-brief.md`, `docs/clarifications.md` as of the commit that adds this file

## Owner's approval (verbatim)

> I accept the documented residual risks for the locally runnable portfolio MVP, except for unresolved content redistribution rights.
>
> Where redistribution rights cannot be established, keep the affected content outside the public repository and provide a documented local ingestion mechanism.
>
> Record my approval, close G1 and proceed to the product design checkpoint WX-3. Do not start Phase 2 implementation yet.

## Condition and how it was applied (before this sign-off was recorded)

Redistribution rights are not established for any third-party content:

- BAMF question texts: no reuse terms.
- The 21 catalogue images: BAMF states exclusive rights.
- The third-party answer compilation: terms unknown.

All of it therefore stays out of the public repository:

- **FR-83 to FR-89 (MVP), local content ingestion:**
  - FR-83: `npm run content:ingest` builds the dataset from the locally downloaded PDFs into a git-ignored folder.
  - FR-84: the source files are checked by hash and catalogue version before use.
  - FR-85: the README documents the process.
  - FR-86: the app shows a setup message instead of crashing when the dataset is missing.
  - FR-87: a commit guard blocks committing source or generated content.
  - FR-88: CI and tests use a synthetic fixture.
  - FR-89: the 46 hand resolutions stay local.
- **Amended:** FR-1–4, FR-7, FR-80, FR-82, NFR-32/34/37/41, TC-3, TC-9, BC-3, BC-11, A-22, Q-1–Q-4, Q-8.
- **May be committed (project-owned only):** schema, synthetic fixture, topic mapping and review file by question ID.

## Accepted residual risks (from the Checkpoint 1 presentation)

1. Answer accuracy: the third-party answer key is not independently verified (FR-3, BC-12, NFR-41).
2. Topic mapping: only flagged AI-classified cases get owner review (FR-7, FR-82).
3. Stale content: there is no maintenance commitment, and only the displayed "Stand 07.05.2025" signals the version (A-31).
4. Reduced assurance for the local MVP:
   - no manual screen-reader tests;
   - no native-speaker review;
   - Chromium and WebKit only;
   - a 1-second responsiveness baseline.

   All of these are restored before any external release (BC-3, NFR-39, NFR-40, A-30).
5. **Not accepted:** redistribution of third-party content. Resolved by the condition above.

New consequences of the condition, recorded for later phases:

- A-33: each clone needs its own source PDFs and its own hand resolutions of the 46 entries.
- A-35: committed screenshots, recordings and vision evidence must use the synthetic fixture. FR-87's guard covers PDFs and generated data, not images of the UI; Phase 3 planning must close that gap.

## Evidence

| G1 criterion | Status | Evidence |
|---|---|---|
| Product brief and requirements exist | PASS | `docs/product-brief.md`, `docs/requirements.md` |
| Every requirement numbered and phase-tagged | PASS | FR-1–89 (63 MVP / 26 Future), NFR-1–41 (30 / 11), TC-1–13 (12 / 1), BC-1–12 (11 / 1); unique, contiguous, closed-vocabulary verification tags; `docs/qa/phase-1/g1-battery-2026-11-30.txt` |
| All clarification questions answered or defaulted with user consent | PASS | `docs/clarifications.md`: Q-1–Q-34 all "Answered" (defaults approved by the owner with amendments) |
| User signed off on scope | PASS | This record |

`gate-status` computes G1 as "needs sign-off" whenever `docs/requirements.md` exists. This record is the sign-off.

## Next

WX-3 (`docs/workflow-extensions.md`): **pause**. The owner does the product design and the interactive prototype in Claude Design. Phase 2 (baseline specs) starts only when the owner says so, using the approved design artifacts (WX-4).
