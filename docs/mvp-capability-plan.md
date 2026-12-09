# MVP Capability Change Plan

Status: APPROVED by the owner on 2026-12-01 (Checkpoint 2). Phase 3.

> Owner decision (verbatim, excerpt): "Approve the eight-slice capability plan and dependency order. Approve the G3
> vision-verify mechanism, implemented test-first. Ensure verdicts are tied to the current screenshot and
> implementation, and enforce synthetic-data-only screenshot generation. Missing evidence must never produce a false
> PASS. Approve the deployment waiver for the six Future requirements only, expiring at the public-deployment
> milestone. Follow the native Project Factory test-first workflow for every implementation slice, including executed
> RED evidence before implementation. Execute slices 1–3 sequentially. For later parallel implementation, use isolated
> Git worktrees and branches, with explicit shared-file ownership." 

> Inputs: `docs/product-brief.md`, `docs/requirements.md` (G1-approved, reconciled F-1..F-8, owner decisions of
> 2026-12-01), the 9 baseline specs under `openspec/specs/` (G2), the approved design
> (`design/product/`, Klar 1.2) and the Klar port acceptance checks KP-1 to KP-7
> (`docs/qa/phase-2/klar-port-acceptance-checks.md`).

## 1. Slicing principles

1. One slice ≈ one cohesive capability, sized to design, build, test and archive as a unit.
2. Dependency-respecting order: foundations first. No slice depends on a sibling that ships after it.
3. One owner per requirement: every MVP FR is assigned to exactly one slice (§ 5 proves no gaps and no
   duplicates). Domain NFRs travel with their domain. Cross-cutting NFRs are set up once by `add-app-shell` and honored
   by every later slice.
4. Aligned with the baseline specs. A slice touches other specs only where noted (FR-86 and FR-9, see § 4).
5. Naming: kebab-case `add-<capability>` under `openspec/changes/`.
6. **Branch policy (release hygiene, PD-1/PD-12):** one branch and one PR per slice. A slice merges into `main`
   only after `openspec archive`, the review gate and green CI. `main` never holds an unarchived change. Merging this
   plan turns release mode ON for `main` and for every PR into it, permanently.
7. **Test-first (AGENTS.md, owner 2026-12-01):** each slice writes its unit tests and smoke flow from the spec first,
   **runs them and records the executed RED output** in the change folder (`openspec/changes/add-<x>/red-evidence.txt`)
   before any implementation, then implements to green. Tests and CI use the synthetic fixture only (FR-88).
8. **Execution mode (owner 2026-12-01):** slices 1–3 run **sequentially** in this checkout. Parallel slices (4 ∥ 5,
   6 ∥ 7, 8) each run in an **isolated git worktree on its own branch**, with the shared-file ownership in § 3.1.

## 2. The capability changes

<!-- slice-table:start -->
| # | Change name | Baseline specs touched | MVP FRs | NFRs travelled | Depends on | Parallel |
|---|---|---|---|---|---|---|
| 1 | `add-content-foundation` | content-ingestion, question-catalogue | FR-1, FR-2, FR-3, FR-4, FR-7, FR-8, FR-82, FR-83, FR-84, FR-85, FR-87, FR-88, FR-89 | NFR-32, NFR-34, NFR-37 | — | serialize (creates `content/`, `lib/content/`) |
| 2 | `add-app-shell` | app-shell (+ content-ingestion S0) | FR-14, FR-86 | cross-cutting baseline: NFR-3, 4, 5, 10, 15–20, 22, 24, 26–31 | 1 | serialize (shared shell, i18n, Klar base) |
| 3 | `add-learning-progress` | learning-progress | FR-52, FR-53, FR-54, FR-55, FR-56, FR-59, FR-62 | NFR-2, NFR-35, NFR-36 | 1, 2 | serialize (storage module everyone reads) |
| 4 | `add-onboarding-and-settings` | onboarding-and-settings | FR-10, FR-12, FR-60, FR-61 | NFR-1 | 2, 3 | parallel-safe with 5 |
| 5 | `add-practice-session` | practice-session (+ question-catalogue FR-9) | FR-9, FR-16, FR-17, FR-18, FR-19, FR-20, FR-21, FR-22, FR-23 | NFR-7, NFR-21, NFR-23 (learning), NFR-25 | 2, 3 | parallel-safe with 4 |
| 6 | `add-practice-modes` | practice-modes | FR-24, FR-25, FR-26, FR-27, FR-28, FR-29, FR-30, FR-31, FR-32, FR-33, FR-34, FR-35, FR-36, FR-90 | — | 5 | parallel-safe with 7 |
| 7 | `add-exam-simulation` | exam-simulation | FR-37, FR-38, FR-39, FR-40, FR-41, FR-42, FR-44, FR-45, FR-47, FR-48, FR-49, FR-81 | NFR-23 (exam) | 3, 5 | parallel-safe with 6 |
| 8 | `add-information-and-legal` | information-and-legal | FR-6, FR-66, FR-80 | NFR-41 | 2 | parallel-safe after 2 |
<!-- slice-table:end -->


**Cross-cutting NFRs every change MUST honor** (baseline set up by slice 2, then checked in every UI slice):

- **Privacy:** NFR-3 (no third-party requests or cookies).
- **Security:** NFR-4 (security headers), NFR-5 (no high or critical vulnerability).
- **Performance:** NFR-10 starts with the shell in slice 2. NFR-7 starts with the practice interactions in slice 5.
- **Compatibility:** NFR-15 (Chromium and WebKit), NFR-16 (320–1440 px), NFR-17 (touch, mouse and keyboard).
- **Accessibility:** NFR-18 (axe 0 violations in de, en and ru), NFR-19 (keyboard, focus), NFR-20 (reflow), NFR-22
  (page language plus `lang="de"`), NFR-24 (reduced motion).
- **Copy and localization:** NFR-26 (Klar voice), NFR-27 (official names), NFR-28 to NFR-31 (strings, `Intl`,
  wrapping, logical properties).

## 3. Dependency graph

```mermaid
flowchart LR
    s1["1. add-content-foundation"] --> s2["2. add-app-shell"]
    s1 --> s3["3. add-learning-progress"]
    s2 --> s3
    s2 --> s4["4. add-onboarding-and-settings"]
    s3 --> s4
    s2 --> s5["5. add-practice-session"]
    s3 --> s5
    s5 --> s6["6. add-practice-modes"]
    s3 --> s7["7. add-exam-simulation"]
    s5 --> s7
    s2 --> s8["8. add-information-and-legal"]
```

The graph is acyclic.

**Critical path:** 1 → 2 → 3 → 5 → 6 (or 7).

**Parallelizable**, in isolated worktrees, only where modules are disjoint:

- 4 alongside 5, after 3;
- 6 alongside 7, after 5;
- 8 at any point after 2.

Each slice keeps its UI strings in its own message module, so the parallel pairs don't share files. Slices 1, 2 and 3
stay serialized: they create the content, shell and storage modules every later slice reads.

### 3.1 Shared-file ownership for parallel worktrees

One owner per shared file. A parallel slice that needs a change in a file it does not own does **not** edit it: it
records the need in its change's `tasks.md`, and the owner slice, or a follow-up after both merge, applies it.

| Shared file / module | Owner | Rule for other slices |
|---|---|---|
| `lib/content/**`, `content/schema/**`, `content/fixture/**` | 1 | read-only |
| `app/layout.tsx`, the navigation shell, `lib/i18n/**` core, `lib/klar/**` base ports | 2 | read-only; new routes go in the slice's own route folder |
| `lib/progress/**` (stored record, status rules) | 3 | read-only; call its public API |
| `messages/<domain>.{{de,en,ru}}.ts` | the slice named by `<domain>` | each slice adds only its own domain file |
| `package.json` / `package-lock.json` | serialized: one slice at a time | a dependency added in a worktree is merged only after rebasing on `main` |
| `docs/qa/vision-report.json` | each slice appends its own entries | merge conflicts resolved by keeping both slices' entries; then `npm run check:vision` |
| `docs/current-state.md`, `docs/mvp-capability-plan.md` | orchestrator (this session) | slices don't edit them |

Worktrees: `git worktree add ../lid-<slice> -b slice/<n>-<name> main`. Each worktree runs its own `npm ci` and tests,
and a slice merges only after archive, review and green CI (principle 6).

## 4. Per-change scope and exit criteria

Every UI slice's **definition of done** (WX-5) also includes:

- `check-a11y` with axe at 0 violations on its screens in de, en and ru, light theme (the harness may emulate dark;
  the app stays light, TC-4);
- `vision-verify` verdicts for its declared screens in `docs/qa/vision-report.json`, captured on the synthetic fixture
  (A-35);
- the KP checks listed for the slice;
- `@trace` on every test;
- review gate clean;
- `openspec validate --all --strict`, traceability and trajectory green.

There is no pixel-fidelity requirement, so `check-visual-fidelity` is not used (D-05).

### 4.1 `add-content-foundation`

- **Scope in:**
  - the dataset schema (`content/schema/`);
  - the committed synthetic fixture with its full structure and synthetic images (`content/fixture/`, FR-88);
  - `lib/content/loader.ts` as the only reader (`CONTENT_DIR`, NFR-37);
  - `npm run content:ingest` with source hash and version checks, answer matching, the hand-resolution file and image
    extraction (FR-83, FR-84, FR-89);
  - `npm run content:check`, the structural and word-for-word checks (NFR-32, NFR-34);
  - the topic mapping and review file by ID (FR-7, FR-8, FR-82);
  - the commit guard: pre-commit plus the CI repository check (FR-87);
  - the README content-setup section (FR-85);
  - the data rules of FR-1 to FR-4.
- **Scope out:** any UI (S0 is slice 2); the AI classification run itself, which is a local content-preparation step.
  Its output, the mapping file, is in scope.
- **Baseline spec impact:** content-ingestion and question-catalogue (data level).
- **Definition of done:**
  - the CI fixture check and `content:check` on the fixture pass;
  - the guard blocks a staged PDF, generated content and the hand-resolution file (red/green fixtures);
  - locally, ingestion reproduces 460 questions, 43 image questions (100 images) and all 460 resolved answers (automatic + hand; current 460 + 0, `openspec/changes/add-content-foundation/smoke-evidence.txt`, 2026-12-02). This run is local only; its
    report has counts only, no content.
- **Risks (ADR-worthy):**
  - the PDF text-extraction library (Node, dev-only, no network);
  - the image-extraction approach;
  - extraction robustness on the BAMF layout. The feasibility parse (414/460 matched) was done ad hoc.

### 4.2 `add-app-shell`

- **Scope in:**
  - the Next.js App Router shell with the four destinations and focus mode;
  - TabBar below 1024 px and SideNav from 1024 px;
  - i18n de/en/ru with no locale in the URL, `<html lang>` following the app language, and the language button plus
    S11c (FR-14 as amended by F-3);
  - S0 "Setup needed" (FR-86);
  - Klar base ports: KlarProvider, messages, Button, Icon, TabBar, SideNav, Dialog, RadioList;
  - security headers (NFR-4) and `npm run check:audit` (NFR-5);
  - the cross-cutting test harness: axe in 3 languages and both engines, a reflow and text-spacing sweep at the six
    sampled widths, reduced motion, the pseudo-locale (+40 %), a static logical-properties and hover check, the
    first-load JavaScript baseline (NFR-10), and the missing-key test (NFR-28).
  - NFR-20 and NFR-30 evidence for the shell and S0 delivered here, per the vision schedule below.
- **KP checks:** **KP-1** (Dialog focus trap), **KP-3** (link Button without `href` while disabled or loading),
  **KP-7** (static spinner under reduced motion).
- **Scope out:** screen content beyond placeholders for later slices.
- **Definition of done:**
  - CI's build and e2e run on the synthetic fixture (`CONTENT_DIR=content/fixture`, wired through the test scripts or
    the Playwright webServer env, since workflows are integrity-locked), with a test pinning that wiring (slice 1
    review CF-07, deferred here; owner 2026-12-01, S1-16);
  - `npm run vision:capture` (fixture-only capture writing bound `docs/qa/vision-report.json` entries, PD-6) works,
    and `npm run check:vision` passes for slice 2's due evidence;
  - **the live check is a mandatory, blocking CI check** (owner 2026-12-01). It runs in its own workflow,
    `.github/workflows/vision.yml`, byte-for-byte the canonical text in `tests/ci-vision-wiring.test.mjs`. That text
    runs `node scripts/check-vision.mjs`, exactly the body of `npm run check:vision`, without npm, so no npm hooks,
    `.npmrc` or dependency binaries can alter it. The workflow is integrity-locked, so it is added through the
    improvement procedure (`Refs: PD-6` follow-up, executed red→green, re-seal). The wiring test fails CI once
    slice 2 is archived without it. The owner makes it a **required status check** in the GitHub ruleset (a
    repository setting, outside the code);
  - **freshness overhead measured** (owner 2026-12-01: the conservative policy stays). Record in
    `docs/qa/vision-overhead.md`: `check:vision` wall time in CI, and the re-capture plus re-judge time and screenshot
    count per merge. Every product change stales all verdicts, so this is the cost to watch;
  - the harness runs in CI and is green on S0 and the shell in de, en and ru;
  - S11c's keyboard rule works (arrows move, Enter applies, Escape cancels);
  - the language never appears in the URL;
  - the security headers are present on `npm run start`.
- **Risks (ADR-worthy):** the i18n approach (Klar `messages.ts` pattern plus app catalogues, versus a library), and how
  the locale is persisted without a URL segment.

### 4.3 `add-learning-progress`

- **Scope in:**
  - the stored record `{schema, prefs, status}` (T-5) and its validation, reset and notice;
  - corrupt-removal failure, which falls back to storage-unavailable (owner 2026-12-01);
  - the in-memory fallback and warning (FR-62, T-6);
  - the status update rules (FR-53 with F-8 and T-8);
  - derived counts (FR-54, FR-55);
  - Bundesland-change effects (FR-56);
  - S10 Progress with StatusBreakdown;
  - no-network checks (NFR-2, NFR-35).
- **KP checks:** **KP-2** (Card with description only), **KP-4** (Feedback `live={false}`, used by the storage and
  reset banners).
- **Scope out:** the delete flow UI (slice 4).
- **Definition of done:**
  - storage shape tests (valid, corrupt, outdated, `land: null`, wrong `status` type, failed removal);
  - a Playwright network recording with no learner data in structured fields;
  - S10 axe-clean and vision-verified.
- **Risks:** none ADR-worthy. The schema version policy is fixed (reset, no migration; FR-63 is Future).

### 4.4 `add-onboarding-and-settings`

- **Scope in:** S1 first run (language, Bundesland, the "Los geht's" gate, the § 5.1 first-run criterion), S11
  Settings, S11a Bundesland change, S11b delete with all its outcomes: success → S1, a record that cannot be removed,
  and unknown state → the approved notice (FR-61, owner 2026-12-01). Also the device-data note (FR-60) and no
  identifier inputs anywhere (NFR-1).
- **KP checks:** inherits KP-1 (S11b).
- **Definition of done:** the deletion outcome matrix is tested; the 559/560 px breakpoint; no identifier inputs on
  any screen.
- **Risks:** none.

### 4.5 `add-practice-session`

- **Scope in:** S4 learning mode (AnswerGroup radio model, "Antwort prüfen" with `aria-disabled`, feedback by icon plus
  word, lock and "Weiter", leaving by "Üben beenden" and browser Back as decided by the owner), S5 generic content,
  German exam-content marking (FR-9), no timer, touch targets (NFR-25, sampled with near-floor escalation).
- **KP checks:** inherits KP-4 (answer Feedback).
- **Definition of done:** the keyboard model tests; a greyscale vision check (NFR-21); the NFR-25 sweep green;
  and both NFR-7 interactions measured on a production build in Chromium under 4× CPU throttling,
  with feedback after "Antwort prüfen" and navigation after "Weiter" each within 1 second.
- **Risks:** none.

### 4.6 `add-practice-modes`

- **Scope in:**
  - S2 Start: resume and restart, F-1;
  - S3 Topics, with localized labels (F-4) and topic restart (FR-90, F-2: `behave.mjs` checks 19–22 re-implemented in
    Playwright);
  - the mistakes list and set (catalogue order);
  - S6.
- **KP checks:** inherits KP-2 (cards).
- **Definition of done:** the F-1 and F-2 acceptance flows are green; the mistakes list is never stored.
- **Risks:** none.

### 4.7 `add-exam-simulation`

- **Scope in:** S7 to S9 (draw 30 + 3, countdown with the 5:00 warning, untimed option, navigator sheet and panel,
  submit and leave dialogs, browser Back (F-6), time-out scoring with dialogs closing, results with both thresholds),
  the progress-note rules (owner 2026-12-01), never persisted (FR-81).
- **KP checks:** **KP-5** (Countdown re-announcement); inherits KP-1.
- **Definition of done:** a controlled-clock suite (5:00, 0:00 with an open dialog, the hand-in race); the F-8 flow
  (5 answers, time-out, exactly 5 status changes); the equal-chance test (T-7).
- **Risks:** none.

### 4.8 `add-information-and-legal`

- **Scope in:** S12 About (before and after setup), the non-affiliation notice on S1, S2 and S12, the README parts
  (a)–(d), `npm run check:attribution` (NFR-41).
- **README text:** approved by the owner on 2026-12-01 with amendments (`docs/qa/phase-3/readme-legal-approved.md`).
  The README is written with exactly that text; the `information-and-legal` scenarios pin its sentences.
- **Definition of done:** the attribution check passes on the README and the About strings and fails on its fixtures;
  external links are stubbed in tests.
- **Risks:** none open. Any later change to the approved legal wording needs the owner.

## 5. FR coverage check

| FR | Slice | FR | Slice | FR | Slice | FR | Slice |
|---|---|---|---|---|---|---|---|
| FR-1 | 1 | FR-2 | 1 | FR-3 | 1 | FR-4 | 1 |
| FR-6 | 8 | FR-7 | 1 | FR-8 | 1 | FR-9 | 5 |
| FR-10 | 4 | FR-12 | 4 | FR-14 | 2 | FR-16 | 5 |
| FR-17 | 5 | FR-18 | 5 | FR-19 | 5 | FR-20 | 5 |
| FR-21 | 5 | FR-22 | 5 | FR-23 | 5 | FR-24 | 6 |
| FR-25 | 6 | FR-26 | 6 | FR-27 | 6 | FR-28 | 6 |
| FR-29 | 6 | FR-30 | 6 | FR-31 | 6 | FR-32 | 6 |
| FR-33 | 6 | FR-34 | 6 | FR-35 | 6 | FR-36 | 6 |
| FR-37 | 7 | FR-38 | 7 | FR-39 | 7 | FR-40 | 7 |
| FR-41 | 7 | FR-42 | 7 | FR-44 | 7 | FR-45 | 7 |
| FR-47 | 7 | FR-48 | 7 | FR-49 | 7 | FR-52 | 3 |
| FR-53 | 3 | FR-54 | 3 | FR-55 | 3 | FR-56 | 3 |
| FR-59 | 3 | FR-60 | 4 | FR-61 | 4 | FR-62 | 3 |
| FR-66 | 8 | FR-80 | 8 | FR-81 | 7 | FR-82 | 1 |
| FR-83 | 1 | FR-84 | 1 | FR-85 | 1 | FR-86 | 2 |
| FR-87 | 1 | FR-88 | 1 | FR-89 | 1 | FR-90 | 6 |

Total: **64 MVP FRs across 8 slices** (no gaps, no duplicates; checked by script on 2026-12-01).

KP placement: KP-1 → 2 (inherited by 4 and 7), KP-2 → 3 (inherited by 6), KP-3 → 2, KP-4 → 3 (inherited by 5),
KP-5 → 7, KP-6 → only if a slice uses ProgressRing (the approved screens don't), KP-7 → 2.

## 6. Before Phase 4: G3 prerequisites (owner decisions at Checkpoint 2)

`check-acceptance-methods --mode=existence` is red on two declared methods that have no mechanism yet:

| Method | Declared by | Proposal |
|---|---|---|
| `vision-verify` | FR-4, FR-16, FR-19, NFR-16, NFR-20, NFR-21, NFR-25, NFR-30. A prose line in the content-ingestion spec had also attributed it to FR-7, FR-80, FR-82, FR-87, NFR-33, TC-3 and BC-12; reworded, so it no longer does | **Approved and built in Phase 3** (PD-6, `docs/qa/improvements/PD-6/`): `npm run check:vision` → `scripts/check-vision.mjs` verifies `docs/qa/vision-report.json` live (also in the qa-verify battery). It enforces four things. (1) Every verdict is bound to the current screenshot: the file hash and the hash the `vision-judge` recorded for the image it judged. (2) Every verdict is bound to the current implementation: a digest of the entry's declared sources. (3) Screenshots come from the synthetic fixture only, the **A-35** guard: the dataset is the fixture, the fixture digest matches, the files sit inside `docs/qa/vision/` with no symlinks or strays. (4) There is never a false PASS: FAIL / NOT-EARNED / PASS, and SKIP-pending only before any product code. Until a slice owes evidence it reports NOT-EARNED [no-evidence-due]. The capture tool that writes the bound entries (`npm run vision:capture`: fixture-only app start, screenshots, digests) is built in slice 2, the first UI slice, and is part of its definition of done. 60 regression scenarios (`tests/check-vision.test.mjs`) run in CI via `npm run test:gates`. From slice 2 on, the live check is also a **mandatory, blocking CI workflow** (`.github/workflows/vision.yml`, canonical text pinned by `tests/ci-vision-wiring.test.mjs`; owner 2026-12-01). |
| `deploy-gated` | FR-68, NFR-11 to NFR-14, NFR-38, all **Future** (public-deployment milestone) | **Approved waiver** `docs/qa/waivers/deploy-gated-future-rows.md`, scoped to these Future rows and expiring at the public-deployment milestone (F-14: the checker ignores phase). |

Also tracked: the mechanisms the specs name are built inside their slices (`content:check` in 1; `check:audit` and
the pseudo-locale test in 2; `check:attribution` in 8).

## 6.1 Vision-verify evidence schedule

`npm run check:vision` reads this table. Evidence for a requirement is due with each listed slice once that slice is
archived. It must be a `vision-judge` verdict on a screenshot of that slice's screens, captured from the synthetic
fixture and bound to the current screenshot and implementation. Every MVP requirement that declares `vision-verify`
must be listed here; an unlisted one fails the check.

<!-- vision-schedule:start -->
| Requirement | Due with slice(s) | Screens |
|---|---|---|
| FR-4 | 5 | S4 image question with visible description |
| FR-16 | 5 | S4 question screen (position, number, topic, text, options) |
| FR-19 | 5 | S4 feedback after the check (correct and wrong) |
| NFR-21 | 5 | S4 states in greyscale |
| NFR-25 | 5 | S4/S5 targets at the sampled viewports |
| NFR-16 | 2, 3, 4, 5, 6, 7, 8 | each slice's screens at 320–1440 px |
| NFR-20 | 2, 3, 4, 5, 6, 7, 8 | slice 2 checks shell and S0 reflow at 320 px, 200 % zoom and with text-spacing overrides; later slices check their delivered screens, including practice question content in slice 5 and exam question and review content in slice 7 |
| NFR-30 | 2, 3, 4, 5, 6, 7, 8 | slice 2 checks shell and S0 labels, including Russian and the +40 % pseudo-locale; later slices check the labels and layouts they deliver under the same conditions |
<!-- vision-schedule:end -->

Schedule amendment approved by the owner on 2026-12-08. NFR-7 starts in slice 5, and NFR-20
and NFR-30 remain due on the screens each slice delivers. See
`docs/qa/phase-4/nfr7-schedule-amendment-proposal.md`.

## 7. Sequencing

Implement in dependency order. After each archive, run `npx openspec validate --all --strict` before starting the next
slice. Future-phase work is NOT in this plan. Framework backlog PD-2 to PD-13 stays out of scope.
