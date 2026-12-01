# Design reconciliation (F-1 to F-8) and WX-3 close

- **Date:** 2026-11-30 (Europe/Berlin)
- **Checkpoint:** WX-3, the design pause after G1 (`docs/workflow-extensions.md`). This record closes it.
- **Approved by:** the project owner, in chat
- **Branch:** `docs/reconcile-f1-f8`. Under BC-4 the owner pushes and opens the PR (title below).
- **Brief applied:** `design/product/docs/07-phase2-reconciliation.md`

## Owner's approval (verbatim)

> The product design, interactive prototype and Klar 1.2 are approved.
>
> Integrate the design handoff and reconcile the eight approved findings against the actual requirements, following docs/07-phase2-reconciliation.md.
>
> Verify requirement IDs, preserve existing approvals and rerun affected G1 checks. Record any reusable Project Factory improvements.
>
> Close WX-3 and proceed to Phase 2.

## 1. Design handoff integrated

| What | Where | Evidence |
|---|---|---|
| Klar 1.2 design system | `design/klar/`. Tokens unchanged (sha256 `085585794eeae0e0…`). 1.2 docs, 23-component guidelines, API contract, updated `messages.ts` port and reference bundle | `design/klar/README.md` (file mapping); `npm run check:tokens` passes |
| Official `favicon.ico`, logos in 1.2 bytes | `app/favicon.ico`, `app/icon.svg`, `public/brand/*.svg` | `next build` serves `/favicon.ico` and `/icon.svg` |
| Product design spec, prototype, validation, brief | `design/product/` | `design/product/README.md` (approval note, provenance, import checks) |
| Package provenance | zip sha256 `5ffa4c95e976e1b0…` | `design/product/README.md` |
| No third-party content | 0 eight-word sequences shared with the BAMF catalogue | `design/product/README.md` § Checks at import |

The repo had already referenced the snapshot paths (`docs/design-system.md`, requirements, ADR-0003), so they were
kept. 1.2's numbered doc names are mapped onto them.

## 2. Requirements reconciled

The requirements-analyst agent applied the amendments (WX-2). They were verified here (maker ≠ checker).

| Decision | Requirement | Kind |
|---|---|---|
| F-1 restarted "all questions" run is not stored | FR-27 | note (FR-26, FR-59 unchanged) |
| F-2 practise a completed topic again | **FR-90** (new, MVP, Topic practice) | new requirement. FR-90 was the next free ID (highest before was FR-89) |
| F-3 language switch on main screens and first run only | FR-14 (+ product brief § 3) | amended |
| F-4 localized topic labels, German exam content | FR-28, NFR-27 | notes |
| F-5 interactive chips at least 48 px | NFR-25 | amended |
| F-6 browser Back during an exam opens the leave dialog | FR-47 | note (A-28 unchanged) |
| F-7 Klar 1.2 reusable patterns | TC-4 | note |
| F-8 unanswered exam questions change no status | FR-53 | amended (FR-45 unchanged) |
| Design-derived acceptance criteria (WX-4) | § 5.1 table, mapped to FR-10, FR-14, FR-18, FR-37, FR-38, FR-40, FR-45, FR-47, FR-48, FR-49, FR-66, A-27 | acceptance criteria, **not** new requirements |
| Wording adaptations | A-36 | assumption |

Differences from the brief's proposed wording (intent kept; recorded in A-36):

- **FR-90:** "every question has an answer status" became "every relevant question has been answered (latest
  correct or latest incorrect, FR-52)". FR-52 also counts "not answered yet" as a status, so the literal wording
  would match every topic.
- **FR-53:** the replacement clause was split into a second sentence so the row stays grammatical.
- **F-4 notes:** these cite FR-9 for `lang="de"` instead of restating it.
- **FR-14:** "; the change applies" became ". The change applies".

New scope: one MVP requirement (FR-90), which the owner decided (F-2). Nothing moved from Future into the MVP.
Counts: FR 64 MVP / 26 Future (was 63 / 26). NFR 30 / 11, TC 12 / 1 and BC 11 / 1 are unchanged.

### Open points for the owner (they do not block Phase 2)

1. **F-4 acceptance vs. requirement.** The brief's acceptance line says official names "carry `lang="de"`" in the
   en/ru UI. No requirement asks for `lang="de"` on official names outside exam content (FR-9 covers exam content
   only), so this was not added as an obligation, since that would be new scope. Should it become a note on NFR-27?
   The Phase 2 spec treats it as recommended, not required, until the owner decides.
2. **"Bundesland names" (F-4)** is read as the names of the 16 states, which stay German. The topic label
   "Bundesland" is still translated ("Federal state") under FR-28. A-36 records this reading.
3. **FR-66** places the non-affiliation notice on the "start screen" and in About. The design also shows it on the
   first-run screen (S1). § 5.1 maps the first-run criterion to FR-66. This is a reading, not a change.

## 3. Approvals preserved and G1 checks re-run

Evidence: `docs/qa/phase-1/design-reconciliation-battery-2026-11-30.txt`.

| Check | Result |
|---|---|
| No approved ID removed or renumbered (155 approved rows vs commit `b6696e6`) | PASS |
| No approved row changed phase | PASS |
| Every changed approved row carries an `(owner 2026-11-30: F-n …)` mark (FR-14, FR-27, FR-28, FR-47, FR-53, NFR-25, NFR-27, TC-4) | PASS. Approved wording removed: only "of" in FR-53 ("of" → "given in") |
| G1 document criteria: IDs unique and contiguous (FR 1–90, NFR 1–41, TC 1–13, BC 1–12), phase tags, closed verify vocabulary, no MVP `deploy-gated`, Q-1–Q-34 answered, no "answers verified by us" claim | PASS |
| `check-traceability` (+ `--check-fresh`) | exit 0: 64 MVP FRs, 0 failures. FR-90 warns like every FR does before specs and tests exist |
| `check-acceptance-methods --mode=existence` | exit 1, **unchanged from G1**: the same 14 failures (no vision-verify mechanism yet; `deploy-gated` on Future rows, F-14). These are G3 items |
| `check-factory-integrity`, `correct --check`, `check:tokens`, `lint`, `typecheck`, `openspec validate --all --strict` | all exit 0 |

The G1 approval (`docs/qa/phase-1/g1-signoff.md`) stands. This record adds the owner-approved reconciliation on top of it.

## 4. Cross-references

- Spec screen table: "FR-90 (proposed)" became "FR-90" (`design/product/spec/product-design-specification.md`, S3 and S5).
- Traceability matrix: none exists yet. FR-90 enters it with the Phase 2 specs and the topic-practice slice's e2e test
  (prototype `behave.mjs` checks 19–22 are the executable reference).
- Component contract for the 7 new components: `design/klar/components/README.md` and `design/klar/reference/index.d.ts.txt`.

## 5. PR for the owner

Title: `docs(requirements): reconcile owner decisions F-1..F-8 (2026-11-30)`. Body: sections 1–4 of this file.

## 6. WX-3 exit criteria

| Criterion (`docs/workflow-extensions.md`) | Status |
|---|---|
| The user explicitly says Phase 2 may start | Met: "Close WX-3 and proceed to Phase 2." (above) |
| The approved artifacts are in the repo with an approval note | Met: `design/product/README.md`, `design/klar/README.md` |

**WX-3 closed 2026-11-30.** Next: Phase 2, design-aware baseline specs (WX-4) → G2.
