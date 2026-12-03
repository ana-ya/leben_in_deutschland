Status: APPROVED by the owner on 2026-11-30 (G1), with the redistribution condition applied (see docs/qa/phase-1/g1-signoff.md); reconciled with owner design decisions F-1..F-8 on 2026-11-30 (docs/qa/phase-1/design-reconciliation.md); amended 2026-12-01 after the slice 1 spike (FR-4 image counts and picture options, COR-4; docs/qa/phase-4/slice-1-owner-decisions.md); amended 2026-12-01 after the slice 1 review gate (FR-3, FR-87, FR-89, A-24; S1-11 to S1-16, COR-5)

# Requirements: Leben in Deutschland

> Canonical numbered requirements. IDs are assigned once and are **never renumbered**. Later
> changes append new IDs or mark changed rows (BC-6). Rows changed by an owner answer carry an
> "(owner 2026-11-30: …)" note. Deferred or superseded rows keep their ID and move to `Future`.
> A `(Q-n)` reference points to the clarification that decided the row. All 34 questions in
> `docs/clarifications.md` are answered (final round 2026-11-30: recommended defaults approved,
> with amendments to Q-6, Q-8, Q-23 and Q-34).
>
> Sources: owner input `docs/input/product-input.md` (2026-11-30); owner answers of 2026-11-30
> (recorded in `docs/clarifications.md`); verified source facts and owner reuse decisions in
> `docs/input/sources/README.md`; Klar guidelines `design/klar/docs/`; ADR-0001, ADR-0003;
> `docs/workflow-extensions.md`. Narrative: `docs/product-brief.md`.

## 1 How to read this document

- **MVP scope boundary (BC-10):** the MVP is a non-commercial, locally runnable portfolio project
  published as source code on GitHub. It runs from source (`npm run dev`, or `npm run build`
  then `npm run start`). It is **not** a publicly deployed application. Everything that
  needs a live deployment belongs to the Future **public-deployment milestone**, which needs
  legal review first (BC-3).
- **Phase:** `MVP` = the locally runnable portfolio release. `Future` = recorded, not built in
  the MVP.
- **Verification** (closed vocabulary, written as `verify: <tags>`): `local-verifiable`
  (unit/integration test with `@trace <id>`), `e2e` (Playwright flow), `a11y` (axe report plus
  the Klar manual checklist), `vision-verify` (screenshot review), `recording` (demo clip),
  `eval` (rubric-based review), `deploy-gated` (needs a live URL; only on Future rows now,
  because the MVP has no deployment).
- **UI wording and layout** are not fixed here. After G1 the owner designs the screens (WX-3).
  In Phase 2 the approved designs refine the acceptance criteria of these rows (WX-4). The
  behaviour stays as written here unless a row is amended.
- **Vocabulary:** "learner" = the person preparing. "Bundesland" = the learner's federal state.
  "Relevant questions" = the 300 general questions plus the 10 questions of the chosen
  Bundesland (310 in total). "Pass thresholds" = *Leben in Deutschland* test (integration
  course, pass at 15 of 33) and *Einbürgerungstest* (naturalization, pass at 17 of 33); the
  result shows both, and the learner does not choose a target test in the MVP (owner
  2026-11-30, Q-10). Topic names
  are BAMF's official names (owner 2026-11-30, Q-9): "Leben in der Demokratie" / "Life in a
  democracy", "Geschichte und Verantwortung" / "History and responsibility", "Mensch und
  Gesellschaft" / "People and society", plus "Bundesland" / "Federal state".

## 2 Functional Requirements (FR)

### 2.1 Content and catalogue

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-1 | MVP | Content | The app contains all 300 general questions (Teil I) of the BAMF Gesamtfragenkatalog, Stand 07.05.2025, each with its catalogue number, German question text and 4 answer options in catalogue wording and order. The texts are **not committed**: the app reads them from the locally generated, git-ignored dataset produced by the ingestion mechanism (FR-83) (Q-7). (owner 2026-11-30: reuse allowed for this non-commercial study project, Q-2; G1 condition: redistribution rights not established, so the content stays out of the public repository, Q-4) | verify: local-verifiable |
| FR-2 | MVP | Content | The app contains all 160 Bundesland questions (Teil II), 10 for each of the 16 Bundesländer, with catalogue number, German text and 4 answer options in catalogue wording and order. As in FR-1, the texts are not committed and come from the locally generated dataset (FR-83) (Q-7). (owner 2026-11-30: as FR-1; G1 condition: not committed) | verify: local-verifiable |
| FR-3 | MVP | Content | Every question has exactly one correct answer, taken from the third-party answer PDF (lid-einbuergerung.de). The ingestion matches entries automatically where the match is unambiguous; this includes a deterministic numeric-answer rule (all 4 options are a single digit and the marked answer ends in exactly one of them), which must never pick an option when more than one could match. The remaining entries are resolved by hand from the same PDF (FR-89). At present (measured 2026-12-01, see the slice 1 smoke evidence) 1 of 460 entries needs hand resolution (G-014). This key is the accepted MVP content baseline. It is **not** independently verified against the BAMF Online-Testcenter (accepted risk, BC-12); that verification is part of the public-deployment gate (NFR-33, BC-3). The answer key is **not committed**; the ingestion mechanism generates it locally from the third-party PDF (FR-83, FR-89). (owner 2026-11-30: Q-1 answered; round 2: baseline accepted without independent verification; G1 condition: the compilation's terms are unknown, so the key stays out of the public repository) (owner 2026-12-01: S1-14, S1-15, COR-5; counts were 414 automatic / 46 by hand; measured 441 / 19 by plain matching, 459 / 1 measured with the numeric-answer rule (17 questions: G-130 and `<Land>-08`) and typographic folding (G-239); the expected 458 / 2 was superseded by that measurement; exact counts moved out of the requirement) | verify: local-verifiable |
| FR-4 | MVP | Content | The catalogue has 43 image questions with 100 images in total. (a) 24 questions show one question image: general G-055, G-070, G-130, G-176, G-181, G-187, G-216, G-235, and `<Land>-08` for all 16 Bundesländer. (b) 19 questions have four answer options that are images, labelled "Bild 1" to "Bild 4": general G-021, G-209, G-226, and `<Land>-01` for all 16 Bundesländer. Each image, whether question image or option image, has its own German text alternative based on the catalogue's image description. Where the ingestion cannot take a text alternative from the catalogue automatically, it comes from the local hand-resolution file (FR-89). Picture options are selectable like text options and are announced by their text alternative. The images and descriptions are **not committed**; the ingestion mechanism extracts them locally from the catalogue PDF (FR-83). (owner 2026-11-30: catalogue images may be used locally, with attribution, Q-3; G1 condition: BAMF states exclusive image rights, so images stay out of the public repository) (owner 2026-12-01: amended after the slice 1 spike, COR-4; 43 not 21; picture options; S1-5, evidence `openspec/changes/add-content-foundation/spike-evidence.txt`) | verify: local-verifiable, vision-verify, a11y |
| FR-5 | Future | Content | If image use is not granted before a public deployment, the 43 image questions (FR-4) are left out of every mode (practice, topics, mistakes, exam), and the app says that these questions are not included. (owner 2026-11-30: deferred; only relevant if rights are refused at the public-deployment milestone, BC-3) (owner 2026-12-01: count corrected from 21 to 43 with FR-4, COR-4) | verify: local-verifiable, e2e |
| FR-6 | MVP | Content | An About section in the app states the catalogue version shown (Stand 07.05.2025), names BAMF as the source, states that the answers come from a third-party compilation (FR-80), and links to the public catalogue PDF (https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile) and to the Online-Testcenter (https://oet.bamf.de/ords/oetut/f?p=534:1). (owner 2026-11-30: public source URL added; round 2: an About section, not a dedicated sources page) | verify: local-verifiable, e2e |
| FR-7 | MVP | Content | Each general question belongs to exactly one of the three BAMF topics "Leben in der Demokratie", "Geschichte und Verantwortung" and "Mensch und Gesellschaft". The mapping is made by AI-assisted classification during content preparation; it is the project's own grouping, not official BAMF data, and is described that way wherever it is shown (Q-8). The classification runs locally on the generated dataset. Its result is committed as a project-owned file that maps question IDs to a topic and a confidence flag, **without any question text**. (owner 2026-11-30: official BAMF names, Q-9 answered; final round: AI-assisted classification, Q-8 answered; G1 condition: committed by ID only) | verify: local-verifiable |
| FR-8 | MVP | Content | Each Bundesland question belongs to the topic "Bundesland" ("Federal state" in English) of its own Bundesland. (owner 2026-11-30: topic name, Q-9) | verify: local-verifiable |
| FR-82 | MVP | Content | Each topic assignment of FR-7 records a confidence or ambiguity flag. All flagged assignments are listed in one review file in the repository for the owner's review, and the owner's decision is recorded there. The review file identifies questions by ID only and contains no question or option text. (owner 2026-11-30: new, final round, Q-8; G1 condition: by ID only) | verify: local-verifiable |
| FR-9 | MVP | Content | Exam content (question text, answer options, image text alternatives) is always shown in German and marked `lang="de"`, whatever the app language. It is never translated. | verify: local-verifiable, a11y |

### 2.2 Setup and settings

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-10 | MVP | Setup | On first use, before any practice or exam, the learner chooses their Bundesland from a list of all 16 Bundesländer. | verify: e2e, local-verifiable |
| FR-11 | Future | Setup | On first use, the learner chooses their target test: *Leben in Deutschland* test (pass at 15 of 33) or *Einbürgerungstest* (pass at 17 of 33). (owner 2026-11-30: deferred; the result shows both thresholds instead, FR-48; Q-10 answered) | verify: e2e, local-verifiable |
| FR-12 | MVP | Setup | The learner can change their Bundesland at any time in settings; effects on progress follow FR-56 (Q-22). | verify: e2e, local-verifiable |
| FR-13 | Future | Setup | The learner can change their target test at any time in settings; later exam results use the new pass mark. (owner 2026-11-30: deferred with FR-11; no exam history exists in the MVP, FR-50; Q-10 answered) | verify: e2e, local-verifiable |
| FR-14 | MVP | Setup | The app language is German by default. The learner can switch it manually between German, English and Russian at any time from the main screens (Start, Topics, Progress, Settings) and the first-run screen; not during a practice session or a running exam. The change applies at once without losing progress and is stored on the device (FR-59). The language is not part of the URL (Q-23). (owner 2026-11-30: German default, manual switch; Q-24 answered) (owner 2026-11-30: F-3, "at any time" restricted to the main screens and the first-run screen) | verify: e2e, local-verifiable |
| FR-15 | Future | Setup | On the first visit, the app language is the browser's preferred language if it is German, English or Russian, otherwise German. (owner 2026-11-30: deferred; German default plus the manual switch in FR-14 is enough; Q-24 answered) | verify: local-verifiable |

### 2.3 Learning mode (shared by all practice modes)

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-16 | MVP | Learning mode | A practice question shows its position in the current set (e.g. "Frage 12 von 310"), its catalogue number, its topic, the German question text, the image if any, and the 4 answer options. | verify: e2e, vision-verify, local-verifiable |
| FR-17 | MVP | Learning mode | The learner selects one option and confirms with a check action ("Antwort prüfen"). | verify: e2e, local-verifiable |
| FR-18 | MVP | Learning mode | The check action is disabled until an option is selected. It uses `aria-disabled`, so it stays focusable and is announced as unavailable (Klar Button guidance). There is no inline empty-check error. (owner 2026-11-30: simplified; this deliberately departs from the inline-error pattern in Klar `accessibility.md` by owner decision) | verify: e2e, local-verifiable, a11y |
| FR-19 | MVP | Learning mode | Immediately after the check, the app shows whether the answer was correct and marks the correct option; correct and wrong are shown by icon and word, not by colour alone. No explanation text is shown in the MVP (Q-5). | verify: e2e, vision-verify, local-verifiable |
| FR-20 | MVP | Learning mode | After the check the answer is locked, and a next action ("Weiter") moves to the next question of the set. | verify: e2e, local-verifiable |
| FR-21 | MVP | Learning mode | The learner can leave a practice set at any time; every answer already checked is kept (FR-53). | verify: e2e, local-verifiable |
| FR-22 | MVP | Learning mode | After the last question of a set, the app tells the learner the set is complete and offers a way back to the overview. | verify: e2e, local-verifiable |
| FR-23 | MVP | Learning mode | Practice has no time limit. | verify: local-verifiable |

### 2.4 Practice all questions

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-24 | MVP | Practice all | "Practice all questions" covers the relevant questions: the 300 general questions plus the 10 questions of the chosen Bundesland, 310 in total, as in the Online-Testcenter (Q-17). | verify: e2e, local-verifiable |
| FR-25 | MVP | Practice all | Questions come in catalogue order (general questions 1–300, then the Bundesland questions 1–10); answer options keep catalogue order (Q-18). | verify: local-verifiable |
| FR-26 | MVP | Practice all | Re-entering "Practice all questions" continues at the first relevant question not yet answered (Q-18). | verify: e2e, local-verifiable |
| FR-27 | MVP | Practice all | The learner can restart "Practice all questions" from question 1; earlier answers stay in progress until new answers replace them (Q-18). (owner 2026-11-30: F-1, a restart is not stored. After leaving a restarted run, re-entry follows FR-26: it resumes at the first unanswered question, or shows "all answered". No restart position is persisted (FR-59 unchanged).) | verify: e2e, local-verifiable |

### 2.5 Practice by topic

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-28 | MVP | Topic practice | A topic overview lists four topics with their names and question counts: "Leben in der Demokratie" (Life in a democracy), "Geschichte und Verantwortung" (History and responsibility), "Mensch und Gesellschaft" (People and society), and "Bundesland" (Federal state) for the chosen Bundesland. Names appear in the app language; Russian names are translated from these. (owner 2026-11-30: official BAMF names, Q-9 answered) (owner 2026-11-30: F-4, topic names are UI labels and follow the app language. Exam content (question text, answer options, image descriptions) and institutional and official names are never translated: BAMF, Bundestag, Bundesrat, Bundesland names, "Leben in Deutschland", "Einbürgerungstest". Exam content is marked `lang="de"` (FR-9).) | verify: e2e, local-verifiable |
| FR-29 | MVP | Topic practice | Choosing a topic starts a practice set containing only that topic's relevant questions, in catalogue order, using the learning mode (2.3). | verify: e2e, local-verifiable |
| FR-30 | MVP | Topic practice | The "Bundesland" topic contains exactly the 10 questions of the chosen Bundesland. | verify: local-verifiable |
| FR-31 | MVP | Topic practice | Re-entering a topic continues at its first question not yet answered (Q-18). | verify: local-verifiable |
| FR-90 | MVP | Topic practice | When every relevant question of a topic has been answered (status "latest answer correct" or "latest answer incorrect", FR-52), the topic offers "Practise again from the start". It starts a topic session at the topic's first question in catalogue order. Existing statuses are kept and are only replaced, question by question, when the learner answers again (FR-53 rules apply). No status is cleared at the start. FR-31 still governs topics that have open questions. (owner 2026-11-30: F-2, new) | verify: e2e, local-verifiable |

### 2.6 Review mistakes

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-32 | MVP | Mistakes | The mistakes list is derived from question status (FR-52) and is not stored separately: it contains every relevant question whose latest answer, in practice or in a scored exam, was incorrect (Q-19). (owner 2026-11-30: mistakes list is a derived view) | verify: local-verifiable |
| FR-33 | MVP | Mistakes | "Repeat mistakes" starts a practice set containing only the questions in the mistakes list, using the learning mode (2.3). | verify: e2e, local-verifiable |
| FR-34 | MVP | Mistakes | A question leaves the mistakes list as soon as it is answered correctly in any mode, because its latest status is then "correct" (FR-32) (Q-19). (owner 2026-11-30: follows from the derived view) | verify: local-verifiable |
| FR-35 | MVP | Mistakes | The overview shows how many questions are in the mistakes list. | verify: e2e, local-verifiable |
| FR-36 | MVP | Mistakes | When the mistakes list is empty, the app says there is nothing to repeat and offers another practice mode. | verify: e2e, local-verifiable |

### 2.7 Exam simulation

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-37 | MVP | Exam | Starting an exam simulation creates 33 questions: 30 general questions and 3 questions of the chosen Bundesland, drawn at random with equal chance and without repeats (Q-11). | verify: local-verifiable, e2e |
| FR-38 | MVP | Exam | A 60-minute countdown is visible during the exam (Q-12). | verify: e2e, local-verifiable |
| FR-39 | MVP | Exam | The exam shows no correct/incorrect feedback before it is submitted. | verify: e2e, local-verifiable |
| FR-40 | MVP | Exam | During the exam the learner can move freely between the 33 questions, change any answer and leave questions unanswered until submitting (Q-14). | verify: e2e, local-verifiable |
| FR-41 | MVP | Exam | The learner can see which of the 33 questions are answered and which are not. | verify: e2e, local-verifiable |
| FR-42 | MVP | Exam | Submitting asks for confirmation and states how many questions are still unanswered (Q-14). | verify: e2e, local-verifiable |
| FR-43 | Future | Exam | The learner can pause the countdown; while paused, the questions are hidden. (owner 2026-11-30: deferred; FR-44 is the WCAG 2.2.1 measure; Q-12 answered) | verify: e2e, local-verifiable, a11y |
| FR-44 | MVP | Exam | Before starting, the learner can choose an exam without time limit; its result is labelled "without time limit". This is the MVP's WCAG 2.2.1 Timing Adjustable measure: turning the limit off before it starts is one of the allowed options. (owner 2026-11-30: sole timing measure in the MVP; Q-12 answered) | verify: e2e, local-verifiable |
| FR-45 | MVP | Exam | When the countdown reaches zero, the exam ends and is scored automatically; unanswered questions count as incorrect (Q-13). | verify: local-verifiable, e2e |
| FR-46 | Future | Exam | An unfinished exam is kept on the device. On return the learner can continue it, with the remaining time as it was when they left, or discard it. Only one unfinished exam exists at a time. (owner 2026-11-30: deferred, complex timer and session persistence; in the MVP an unfinished exam is not kept, FR-81; Q-15 answered) | verify: e2e, local-verifiable |
| FR-47 | MVP | Exam | The learner can abandon a running exam after a confirmation step. The same confirmation appears when the learner navigates away inside the app during an exam. An abandoned exam is not scored and changes no question status. (owner 2026-11-30: also covers in-app navigation away; exam history removed, FR-50 deferred) (owner 2026-11-30: F-6, browser Back counts as in-app navigation and opens the "Leave the exam?" dialog. Reload and tab close discard the exam without a prompt, per A-28 and FR-81.) | verify: e2e, local-verifiable |
| FR-81 | MVP | Exam | An unfinished exam is not persisted. Reloading or closing the page during an exam discards it; it is not scored and changes no question status. (owner 2026-11-30: new; replaces FR-46 for the MVP; Q-15 answered) | verify: e2e, local-verifiable |

### 2.8 Exam results

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-48 | MVP | Exam results | The result shows the number of correct answers out of 33 and both pass thresholds, with passed/not passed for each: *Leben in Deutschland* test (at least 15) and *Einbürgerungstest* (at least 17). (owner 2026-11-30: both thresholds instead of a chosen target test; Q-10 answered) | verify: e2e, local-verifiable |
| FR-49 | MVP | Exam results | The result lists all 33 questions with the learner's answer (or "not answered") and the correct answer (Q-16). | verify: e2e, local-verifiable |
| FR-50 | Future | Exam results | Each completed exam is saved in a persistent exam history with date, score, Bundesland, and whether it was timed. (owner 2026-11-30: deferred; the immediate result, FR-48 and FR-49, is enough) | verify: local-verifiable |
| FR-51 | Future | Exam results | The result breaks the score down by topic (Q-16). | verify: local-verifiable |

### 2.9 Learning progress

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-52 | MVP | Progress | For every relevant question the app records its status: not answered yet, latest answer correct, or latest answer incorrect (Q-20). | verify: local-verifiable |
| FR-53 | MVP | Progress | Every checked practice answer and every answer given in a scored exam updates the question's status (FR-52). Unanswered exam questions count as incorrect for the score (FR-45) but do not change their status and do not enter the mistakes list. (owner 2026-11-30: F-8) | verify: local-verifiable |
| FR-54 | MVP | Progress | A progress overview shows, for the 310 relevant questions, how many are not answered yet, latest correct and latest incorrect. | verify: e2e, local-verifiable |
| FR-55 | MVP | Progress | The progress overview shows the same three counts for each of the four topics. | verify: e2e, local-verifiable |
| FR-56 | MVP | Progress | After a Bundesland change, progress on general questions is kept, progress on each Bundesland's questions is kept per Bundesland, and all views show only the general questions plus the current Bundesland's questions (Q-22). | verify: local-verifiable, e2e |
| FR-57 | Future | Progress | An exam-readiness view shows the share of relevant questions whose latest answer is correct and the results of the last 3 exam simulations against the pass thresholds. It makes no pass prediction. (owner 2026-11-30: deferred; basic progress tracking, FR-54 and FR-55, is enough) | verify: e2e, local-verifiable |
| FR-58 | Future | Progress | An exam history lists completed exam simulations, newest first, with the data saved in FR-50. (owner 2026-11-30: deferred with FR-50) | verify: e2e, local-verifiable |

### 2.10 Device data and privacy

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-59 | MVP | Device data | Only the per-question status (FR-52) and the preferences (Bundesland, app language) are stored, only in the learner's browser on this device, and restored on the next visit. The mistakes list is derived from question status (FR-32). No exam history and no unfinished exam are stored (Q-21). (owner 2026-11-30: stored data reduced) | verify: e2e, local-verifiable |
| FR-60 | MVP | Device data | The app tells the learner in settings that their data stays on this device and browser and is lost if browser data is cleared; the repository README states the same (Q-21). (owner 2026-11-30: privacy page reference removed, FR-65 deferred) | verify: e2e, local-verifiable |
| FR-61 | MVP | Device data | The learner can delete all stored progress and preferences after a confirmation step; the app then starts again at setup (FR-10) (Q-21). | verify: e2e, local-verifiable |
| FR-62 | MVP | Device data | If browser storage is unavailable, the app keeps status and preferences in memory for the current visit and shows a warning that progress will not be saved. (owner 2026-11-30: simplified to a basic in-memory fallback) | verify: local-verifiable, e2e |
| FR-63 | Future | Device data | Stored data records the catalogue version it belongs to (Stand 07.05.2025), so a later catalogue change can be detected. (owner 2026-11-30: deferred; with no catalogue maintenance commitment there is no update to detect; returns together with FR-78; the displayed version stays MVP in FR-6; Q-6 answered) | verify: local-verifiable |

### 2.11 Information and legal

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-64 | Future | Legal | An Impressum page is reachable from every screen; its content is supplied by the owner. (owner 2026-11-30: deferred to the public-deployment milestone, subject to legal review, BC-3; Q-25 answered) | verify: e2e, local-verifiable |
| FR-65 | Future | Legal | A Datenschutzerklärung (privacy policy) page is reachable from every screen; its content is supplied by the owner and matches the actual data handling (FR-59, NFR-1 to NFR-3). (owner 2026-11-30: deferred to the public-deployment milestone, subject to legal review, BC-3; Q-25 answered) | verify: e2e, local-verifiable |
| FR-66 | MVP | Legal | The start screen and the About section (FR-6) state that the app is not an official BAMF offering and is not affiliated with BAMF. (owner 2026-11-30: stays MVP; Klar brand rule, the app must never look official, BC-5; round 2: About section instead of a sources page) | verify: e2e, local-verifiable |
| FR-80 | MVP | Legal | The repository README contains: (a) content attribution: BAMF Gesamtfragenkatalog, Stand 07.05.2025, and the public source URL; the answers come from the third-party compilation by lid-einbuergerung.de, which states it was checked against the BAMF Online-Testcenter on 02.11.2026; the answers were not independently verified by this project; the Online-Testcenter is named as the official reference; (b) licensing information: the MIT licence applies to this project's own source code only; third-party content (the BAMF catalogue texts and images, and the third-party answer compilation) is excluded from the MIT licence and is not contained in the repository, and its redistribution rights must be respected; this content is used locally, non-commercially, for study purposes (Q-34); (c) a BAMF non-affiliation disclaimer; (d) the known limitations: the English and Russian UI copy is machine-drafted and not native-speaker reviewed; exam content stays German; the topic mapping is the project's own AI-assisted classification (FR-7) (Q-23). (owner 2026-11-30: new; round 2: attribution of the answers changed, BC-12; final round: licence wording per Q-34, limitations per Q-23 and Q-8; G1 condition: third-party content is stated as not contained in the repository) | verify: local-verifiable |

### 2.12 Future phase

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-67 | Future | Future | The learner can export their progress to a file and import it on another device or browser (Q-21). | verify: local-verifiable, e2e |
| FR-68 | Future | Future | The app works offline after the first visit and can be installed to the home screen (PWA) (Q-28). | verify: e2e, deploy-gated |
| FR-69 | Future | Future | After a check, a short explanation or background information is shown for the question (Q-5). | verify: local-verifiable |
| FR-70 | Future | Future | Learning-language assistance: help in the learner's language beside the German content (translation, gloss or simplified German), kept separate from UI localization. | verify: local-verifiable, a11y |
| FR-71 | Future | Future | Read-aloud of question and answers. | verify: local-verifiable, a11y |
| FR-72 | Future | Future | The learner can bookmark questions and practice bookmarked questions. | verify: local-verifiable, e2e |
| FR-73 | Future | Future | Motivation features (streaks, achievements), as sketched in Klar's exploratory patterns. | verify: local-verifiable |
| FR-74 | Future | Future | User accounts and cross-device synchronization of progress. | verify: local-verifiable, e2e |
| FR-75 | Future | Future | Ukrainian as a fourth app language (Klar already ships Ukrainian component strings) (Q-23). | verify: local-verifiable |
| FR-76 | Future | Future | Exam selection weighted towards unseen or wrongly answered questions (Q-11). | verify: local-verifiable |
| FR-77 | Future | Future | Shuffled question order and shuffled answer options in practice (Q-18). | verify: local-verifiable |
| FR-78 | Future | Future | When a new catalogue version is loaded, progress on unchanged questions is carried over and progress on changed or removed questions is reset (Q-6). | verify: local-verifiable |
| FR-79 | Future | Future | The learner can practice the questions of a Bundesland other than their own. | verify: local-verifiable, e2e |

### 2.13 Local content ingestion

Added as the owner's G1 condition (2026-11-30): redistribution rights for the BAMF question texts,
the 100 BAMF images (43 image questions, FR-4; count corrected 2026-12-01, COR-4) and the third-party
answer compilation are **not established**, so none of this content goes into the public repository. It is
generated locally instead.

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-83 | MVP | Content ingestion | A documented command (`npm run content:ingest`) reads the locally downloaded BAMF catalogue PDF and the third-party answer PDF from a git-ignored source folder. It generates the dataset (460 questions with options, extracted images with text alternatives, answer key) into a git-ignored output folder that the app reads. (owner 2026-11-30, G1 condition: new) | verify: local-verifiable |
| FR-84 | MVP | Content ingestion | Before generating, the ingestion checks each source file against its expected SHA-256 hash (recorded in `docs/input/sources/README.md`) and checks that the catalogue reads "Stand 07.05.2025". If a file is missing or differs, it stops without writing a dataset and prints which file is affected, where to download it and where to place it. (owner 2026-11-30, G1 condition: new) | verify: local-verifiable |
| FR-85 | MVP | Content ingestion | The README documents the content setup: where to download the BAMF catalogue (public URL) and the third-party answer PDF, where to place them, how to run the ingestion, and that the source files and the generated content must not be committed. (owner 2026-11-30, G1 condition: new) | verify: local-verifiable |
| FR-86 | MVP | Content ingestion | If the locally generated dataset is missing or incomplete, the app does not crash. It shows a clear setup message that points to the README instructions (FR-85). (owner 2026-11-30, G1 condition: new) | verify: local-verifiable, e2e |
| FR-87 | MVP | Content ingestion | A commit guard (pre-commit hook plus a repository check that CI also runs) fails if source PDFs or generated content (question or option text, images, image descriptions, answer key) are staged or tracked. The generated and source folders are listed in `.gitignore`. The guard also fails on (a) any staged or tracked file whose content hash equals a source PDF hash recorded in `docs/input/sources/README.md` (needs no dataset, so CI runs it too) and, when a local dataset exists, (b) a binary equal to a generated image, or (c) text containing a catalogue string (normalised, at least 20 characters, OD-3) or a recognisable run of the real answer key. An absent local dataset is a visible skip; an existing but corrupt or unreadable one fails the guard. Reports show paths, IDs and counts only, never content. (owner 2026-11-30, G1 condition: new) (owner 2026-12-01: S1-12, S1-13, SEC-1 to SEC-4, CF-05, COR-5; checks kept proportionate to accidental disclosure, avoiding needless complexity and false positives; normalisation and thresholds are set in the slice 1 design) (owner 2026-12-02: exact canonical names from the existing 16-entry `LANDS` list are exempt from short-option text matching only; longer passages containing a name and PDF/image hash, path and answer-key checks remain enforced; see `docs/qa/phase-4/slice-1-owner-decisions.md`) | verify: local-verifiable |
| FR-88 | MVP | Content ingestion | CI and all automated tests use a committed synthetic fixture dataset with the same structure as the generated dataset (questions, options, answer key, image references with text alternatives, topic mapping by ID). It mirrors the real image structure (FR-4): it includes at least one question with a single question image and at least one question with four picture answer options. It contains no BAMF or third-party text or images. CI never needs the source PDFs. (owner 2026-11-30, G1 condition: new) (owner 2026-12-01: both image structures required, consequential to FR-4, S1-5, COR-4) | verify: local-verifiable |
| FR-89 | MVP | Content ingestion | The hand resolutions are stored in a git-ignored local file that the ingestion applies. They cover (a) the answer-key entries that do not match automatically (FR-3; historically 1, G-014 on 2026-12-01; the 2026-12-02 F9 fix yields 460 automatic matches and none unresolved, see the slice 1 smoke evidence) and (b) the image text alternatives that the ingestion cannot take from the catalogue automatically (FR-4). A hand description may only fill a text alternative the catalogue does not provide; a hand description for an image whose description the catalogue provides is an error, and the ingestion stops and lists the affected image IDs. If an answer-key entry remains unresolved, the ingestion stops and lists the affected question IDs. If an image still has no text alternative, the ingestion stops and lists the IDs of the affected images. (owner 2026-11-30, G1 condition: new; the resolutions derive from the third-party compilation and so cannot be committed) (owner 2026-12-01: extended to image text alternatives, consequential to FR-4, S1-5, COR-4) (owner 2026-12-01: S1-11, S1-15, CF-01, CF-06, COR-5; count was 46, now count-agnostic with the current figure; hand descriptions may not override catalogue descriptions) | verify: local-verifiable |

## 3 Non-Functional Requirements (NFR)

### 3.1 Privacy and security

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-1 | MVP | Privacy | The app collects no personal data: no account, name, email address or other identifier is requested. | verify: local-verifiable, e2e |
| NFR-2 | MVP | Privacy | Learner data (progress, history, preferences) never leaves the device: no network request carries it. | verify: local-verifiable, e2e |
| NFR-3 | MVP | Privacy | No analytics, tracking, advertising or other third-party requests at runtime, and no cookies; fonts and assets are served from the app's own origin. (owner 2026-11-30: privacy by design kept; Q-26 answered) | verify: local-verifiable, e2e |
| NFR-4 | MVP | Security | A local production build (`npm run build` then `npm run start`) sends security headers: a Content-Security-Policy limited to the app's own origin, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and framing denied. (owner 2026-11-30: live check moved to NFR-38) | verify: local-verifiable |
| NFR-5 | MVP | Security | A release has no known high or critical vulnerability in its production dependencies (`npm audit --omit=dev`). | verify: local-verifiable |
| NFR-6 | Future | Security | Not applicable in the MVP (no accounts, no email). Password policy, session timeout and link expiry must be defined as new NFRs before any account feature (FR-74) is planned. (owner 2026-11-30: not an MVP verification obligation) | verify: local-verifiable |
| NFR-38 | Future | Security | On the live site, the security headers of NFR-4 are present on every response. (owner 2026-11-30: new; public-deployment milestone, BC-3) | verify: deploy-gated |

### 3.2 Performance

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-7 | MVP | Performance | Responsiveness baseline: on a local production build with 4x CPU throttling, an e2e test measures that answer feedback after the check action and the move to the next question each complete within 1 s. (owner 2026-11-30: one baseline replaces the three budgets of NFR-7, NFR-8, NFR-9; Q-29 answered) | verify: e2e, local-verifiable |
| NFR-8 | Future | Performance | Moving to the next question renders within 200 ms, measured as in NFR-7. (owner 2026-11-30: merged into NFR-7) | verify: local-verifiable, e2e |
| NFR-9 | Future | Performance | Exam scoring and the result screen appear within 500 ms of submitting, measured as in NFR-7. (owner 2026-11-30: merged into NFR-7) | verify: local-verifiable, e2e |
| NFR-10 | MVP | Performance | First-load JavaScript per route is measured from the production build report and recorded as a baseline. No threshold is enforced in the MVP; the baseline may become a ratchet later. (owner 2026-11-30: measure and record only; Q-29 answered) | verify: local-verifiable |
| NFR-11 | Future | Performance | On the live site, Largest Contentful Paint is at most 2.5 s at the 75th percentile on a mobile profile, and the Lighthouse mobile performance score is at least 90. (owner 2026-11-30: no public deployment in the MVP; public-deployment milestone, BC-3) | verify: deploy-gated |
| NFR-12 | Future | Performance | On the live site, time to first byte is at most 800 ms at the 95th percentile. (owner 2026-11-30: as NFR-11) | verify: deploy-gated |

### 3.3 Availability

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-13 | Future | Availability | Best-effort monthly availability target of 99.5% on the free hosting tier, without paid monitoring; no SLA. (owner 2026-11-30: no hosting in the MVP; public-deployment milestone, BC-3; Q-31 answered) | verify: deploy-gated |
| NFR-14 | Future | Availability | The learning modes keep working without a network connection (FR-68). | verify: e2e, deploy-gated |

### 3.4 Compatibility

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-15 | MVP | Compatibility | The supported and tested browser matrix for the MVP is Chromium and WebKit, both run by Playwright. Other browser families come later (NFR-39). (owner 2026-11-30: matrix reduced; Q-30 answered) | verify: e2e, local-verifiable |
| NFR-16 | MVP | Compatibility | Layouts work from 320 px to 1440 px wide (phone, tablet, desktop), in portrait and landscape, with no horizontal scrolling, in all three app languages (Q-30). | verify: e2e, vision-verify |
| NFR-17 | MVP | Compatibility | Every flow works with touch, mouse and keyboard; nothing depends on hover or dragging. | verify: e2e, local-verifiable |
| NFR-39 | Future | Compatibility | Before an external release, also support and test the last 2 major versions of Chrome, Edge, Firefox, Safari and Samsung Internet, Safari on iOS 16+ and Chrome on Android 10+. (owner 2026-11-30: new; moved out of NFR-15) | verify: e2e, local-verifiable |

### 3.5 Accessibility

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-18 | MVP | Accessibility | Every screen meets WCAG 2.2 AA; the automated axe scan reports zero violations on every screen in German, English and Russian (Q-32). | verify: a11y, local-verifiable |
| NFR-19 | MVP | Accessibility | All flows are keyboard-operable with visible focus that sticky bars never hide; focus moves as defined in Klar `accessibility.md` (to "Weiter" after a check, to the page heading after navigation). | verify: e2e, a11y, local-verifiable |
| NFR-20 | MVP | Accessibility | At 320 px width and 200% zoom, and with WCAG text-spacing overrides, there is no horizontal scroll and no clipped or truncated exam content. | verify: vision-verify, local-verifiable |
| NFR-21 | MVP | Accessibility | Correct, wrong, selected and unselected states stay distinguishable in greyscale. | verify: vision-verify |
| NFR-22 | MVP | Accessibility | Page language follows the app language and exam content carries `lang="de"`, checked by automated tests and the automated accessibility scan. (owner 2026-11-30: the manual screen-reader check moves to NFR-40; Q-32 answered) | verify: a11y, local-verifiable |
| NFR-40 | Future | Accessibility | Before an external release, the core flows get a manual screen-reader check on real devices (VoiceOver on iOS, TalkBack on Android), as in the Klar testing checklist. (owner 2026-11-30: new; moved out of NFR-22) | verify: a11y |
| NFR-23 | MVP | Accessibility | Learning modes have no time limit; the exam time limit can be switched off before the exam starts (FR-44; WCAG 2.2.1 Timing Adjustable). (owner 2026-11-30: pause deferred, FR-43; Q-12 answered) | verify: local-verifiable, e2e |
| NFR-24 | MVP | Accessibility | With `prefers-reduced-motion`, all transitions are instant; nothing flashes. | verify: local-verifiable |
| NFR-25 | MVP | Accessibility | Every interactive target is at least 48 px, and answer options are at least 56 px tall. Interactive chips (filters, toggles) have a target of at least 48 × 48 px. Non-interactive chips and badges (status, counts) may be smaller. (owner 2026-11-30: F-5) | verify: local-verifiable, vision-verify |

### 3.6 Usability

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-26 | MVP | Usability | UI copy follows the Klar voice: plain language at about A2–B1, *du* in German and polite *вы* in Russian, sentence case, verb-first button labels, digits for numbers, no emoji. The automated part (no emoji, digits) is a string test; the rest is a rubric review (Q-23). | verify: eval, local-verifiable |
| NFR-27 | MVP | Usability | Official terms (e.g. *Bundestag*, *Grundgesetz*) and the product name *Leben in Deutschland* are never translated or paraphrased in any app language. (owner 2026-11-30: F-4, topic names are UI labels and follow the app language (FR-28). Exam content (question text, answer options, image descriptions) and institutional and official names are never translated: BAMF, Bundestag, Bundesrat, Bundesland names, "Leben in Deutschland", "Einbürgerungstest". Exam content is marked `lang="de"` (FR-9).) | verify: local-verifiable |

### 3.7 Localization

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-28 | MVP | Localization | Every UI string exists in German, English and Russian; a missing key fails the build or test run. | verify: local-verifiable |
| NFR-29 | MVP | Localization | Numbers, plurals and dates are formatted with the app language's rules (`Intl`), including Russian plural forms. | verify: local-verifiable |
| NFR-30 | MVP | Localization | Labels wrap and never truncate; Russian strings up to 40% longer than German do not break any layout. | verify: vision-verify, e2e |
| NFR-31 | MVP | Localization | Right-to-left layout is not required; layouts still use logical properties as Klar requires. | verify: local-verifiable |

### 3.8 Content accuracy

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-32 | MVP | Content accuracy | An automated dataset check passes. **Locally**, a documented command (`npm run content:check`) runs it on the generated dataset: 460 questions; 300 general; 16 × 10 Bundesland; 4 options each; exactly one correct answer each; a topic for every general question; for each of the 24 single-image questions, one question image with a text alternative; for each of the 19 picture-option questions, an image with a text alternative on each of its 4 options; 100 images and 100 text alternatives in total (FR-4). It writes a summary report with counts and pass/fail only, no content text, which may be committed as evidence. **In CI**, the same structural checks run on the synthetic fixture (FR-88) with the fixture's own expected counts. (owner 2026-11-30, G1 condition: split into a local run and a CI run) (owner 2026-12-01: image checks made per question and per option with 100 images expected, consequential to FR-4, S1-5, COR-4) | verify: local-verifiable |
| NFR-33 | Future | Content accuracy | Before any public deployment, all 460 answer-key entries are independently verified against the BAMF Online-Testcenter, and a verification log in the repo records who checked each entry and when. (owner 2026-11-30: not required for MVP sign-off; part of the public-deployment gate, BC-3; Q-1, Q-7 answered) | verify: local-verifiable |
| NFR-34 | MVP | Content accuracy | Question and option texts match the official catalogue PDF (Stand 07.05.2025) word for word. An automated comparison checks them against the git-ignored PDF, which can be downloaded again from the public BAMF URL (FR-6). It runs **locally only**, as part of `npm run content:check` (NFR-32), because it needs the source PDF; it is not run in CI. (owner 2026-11-30: one of the MVP's automated content checks; Q-7 answered; G1 condition: local only) | verify: local-verifiable |
| NFR-41 | MVP | Content accuracy | An automated check confirms that the README (FR-80) and the in-app About section (FR-6) contain the required source attribution. No text in the app, README or docs claims that the answers were independently verified by this project (BC-12). It needs no third-party content, so it runs **in CI** and locally. (owner 2026-11-30: new; automated content check; G1 condition: runs in CI) | verify: local-verifiable |

### 3.9 Data and maintainability

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-35 | MVP | Data | Learner data is kept only on the device, until the learner deletes it (FR-61) or clears browser data. The MVP has no server that stores anything; server-side logs only become relevant at the public-deployment milestone (FR-65). (owner 2026-11-30: reference to host logs and the privacy page removed) | verify: local-verifiable |
| NFR-36 | MVP | Data | Stored data has a schema version; missing, outdated or corrupt stored data never crashes the app; it is reset with a message to the learner. | verify: local-verifiable |
| NFR-37 | MVP | Maintainability | Content is data, separate from UI code, so a catalogue update needs no component change. The generated dataset (questions, options, images, image descriptions, answer key) lives only in the git-ignored output folder (FR-83). Only project-owned data is versioned in the repository: the topic mapping and the review file by question ID (FR-7, FR-82), the dataset schema, and the synthetic fixture (FR-88). (owner 2026-11-30: dataset in repo; round 2: no verification log in the MVP; G1 condition: third-party content not committed) | verify: local-verifiable |

## 4 Constraints

### 4.1 Technical constraints (TC)

| ID | Phase | Constraint |
|---|---|---|
| TC-1 | MVP | Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Vitest, Playwright, per ADR-0001. |
| TC-2 | MVP | No database, authentication or email service in the MVP: no MVP FR needs Postgres, Better Auth or Resend. Learner data uses browser storage only (FR-59). |
| TC-3 | MVP | No server-side processing of learner data. The app reads catalogue content from the locally generated dataset (FR-83); there is no runtime connection to BAMF systems or to any other content source. (owner 2026-11-30, G1 condition: local dataset instead of bundled static data) |
| TC-4 | MVP | UI uses the approved Klar design system (ADR-0003, `docs/design-system.md`): tokens via Tailwind utilities, components ported per slice, light theme only. Klar's exploratory patterns (streaks, achievements, segmented exam tracker, read-aloud, translation, bookmarks) are not built unless a numbered MVP requirement asks for them. (owner 2026-11-30: F-7, Klar 1.2 adds TabBar, SideNav, Dialog (dialog and sheet), RadioList, StatusBreakdown, QuestionNavigator, Countdown, 8 icons and 35 message keys. Tokens are unchanged. The product uses these instead of app-local versions. Practice composes AnswerGroup, Button and Feedback; QuestionCard remains a learn-mode reference and is not used for the FR-18/FR-19 flow.) |
| TC-5 | MVP | Mobile-first responsive web application from 320 px width, with tablet and desktop support. No native mobile apps. |
| TC-6 | Future | Hosting: Vercel free tier (ADR-0001) for a public deployment. (owner 2026-11-30: no hosting in the MVP; this applies only at the public-deployment milestone, BC-3; Q-27 answered) |
| TC-7 | MVP | No paid services or paid infrastructure. |
| TC-8 | MVP | Content sources: the BAMF Gesamtfragenkatalog (Stand 07.05.2025) for questions, options and images. The MVP answer key comes from the third-party answer PDF (lid-einbuergerung.de) and is not independently verified (FR-3, BC-12). The BAMF Online-Testcenter stays the official reference, used for the verification at the public-deployment gate (NFR-33, BC-3). No other question collections. (owner 2026-11-30: drafting aid added; round 2: third-party key accepted as the MVP baseline) |
| TC-9 | MVP | The repository is public. No third-party content is committed: not the source PDFs, not the question or option texts, not the images or image descriptions, and not the answer key or its hand resolutions. These exist only in git-ignored local folders (FR-83, FR-89), protected by the commit guard (FR-87). Committed are only project-owned artifacts: code, dataset schema, the synthetic fixture (FR-88), and the topic mapping and review file by question ID (FR-7, FR-82). (owner 2026-11-30: dataset in repo, Q-4; round 2: no verification log in the MVP; G1 condition: replaced, because redistribution rights are not established) |
| TC-10 | MVP | Explicitly out of scope (owner input § 4): user registration and authentication; cross-device sync; AI-generated explanations; question and answer translations; read-aloud; advanced gamification, achievements and leaderboards; native mobile apps; payments and subscriptions; administration interface. |
| TC-11 | MVP | Fonts are self-hosted through `next/font`; the browser makes no requests to Google Fonts or other font CDNs. |
| TC-12 | MVP | Project Factory foundation and quality gates (G0–G8) apply: tests first, `@trace` annotations, OpenSpec specs per capability. |
| TC-13 | MVP | App languages are German, English and Russian, all left-to-right. Content language is always German. |

### 4.2 Business constraints (BC)

| ID | Phase | Constraint |
|---|---|---|
| BC-1 | MVP | Small MVP: anything not in the owner's MVP list is Future or a question; when in doubt, Future (`docs/workflow-extensions.md`). |
| BC-2 | MVP | Short development timeline; no fixed date. There are no further pre-agreed cuts; if the Phase 3 plan shows the scope does not fit, the owner is asked again (Q-33). (owner 2026-11-30: final round, default accepted) |
| BC-3 | Future | Public-deployment gate: before any public deployment, (a) establish redistribution rights for the texts, the BAMF-owned images and the answer key, because a deployed app distributes them (until then they stay local only, BC-11), (b) complete a legal review, (c) supply the Impressum and privacy policy (FR-64, FR-65), (d) decide hosting (TC-6), (e) measure the live NFRs (NFR-11, NFR-12, NFR-13, NFR-38), (f) independently verify all 460 answers against the BAMF Online-Testcenter, with records (NFR-33), (g) complete the browser matrix and the manual screen-reader check (NFR-39, NFR-40), and (h) check BAMF for a newer catalogue version and decide on version handling (FR-63, FR-78). Owner input § 6 ("must be verified before publication") is met here: the MVP is not published (BC-10). (owner 2026-11-30: rewritten; the earlier gate blocked the MVP on rights clearance and now applies only to a future public deployment; round 2: items f and g added; final round: item h added; G1 condition: item a now requires redistribution rights) |
| BC-4 | MVP | No push to GitHub and no deploy without the owner's explicit approval for that action. |
| BC-5 | MVP | The app must not look official: no federal eagle, federal colours or state symbols combined with the brand (Klar `brand.md`), plus the in-app disclaimer (FR-66). Coats of arms appear only as exam content inside image questions (FR-4). |
| BC-6 | MVP | Change control: IDs are never renumbered. Changes append new IDs or mark changed rows. Checkpoint 1 answers are applied as amendments to this document. |
| BC-7 | MVP | Phase order: G1, then the design pause (WX-3), then Phase 2. The approved designs refine acceptance criteria (WX-4); this document fixes behaviour, not layout. |
| BC-8 | MVP | The owner is accountable for content accuracy and has accepted the accuracy risk of the MVP baseline (BC-12). There is no recurring catalogue maintenance commitment for the portfolio project: the app shows the catalogue version it contains (Stand 07.05.2025, FR-6) (Q-6). (owner 2026-11-30: Testcenter verification moved to the public-deployment gate, NFR-33; final round: 3-monthly check removed) |
| BC-9 | MVP | Discovery process: these requirements come from the owner's input, the owner's answers and the verified source facts; open points are batched in `docs/clarifications.md` for Checkpoint 1. |
| BC-10 | MVP | MVP scope boundary: a non-commercial, locally runnable portfolio project published as source code on GitHub. It runs from source (`npm run dev`, or `npm run build` then `npm run start`). There is no public deployment in the MVP, and no deploy of any kind without the owner's explicit approval (BC-4). (owner 2026-11-30: new) |
| BC-11 | MVP | Content reuse basis: the question texts, answer key and 100 catalogue images (43 image questions, FR-4) are used **locally only**, for non-commercial study purposes, with content attribution, licensing information and a BAMF non-affiliation disclaimer in the README (FR-80). Redistribution rights are not established for any of them, so none is committed to the public repository (TC-9); each user generates them locally (FR-83). Rights are re-checked before any public deployment or wider distribution (BC-3). (owner 2026-11-30: new; G1 condition: local use only, no redistribution) (owner 2026-12-01: image count corrected from 21 to 100 with FR-4, COR-4) |
| BC-12 | MVP | Accepted content-accuracy risk: the owner accepts the existing answer dataset (FR-3) as the MVP content baseline. Question-by-question verification against the BAMF Online-Testcenter, with individual records, is not required for MVP sign-off. The project must not claim anywhere (app, README, docs) that it verified the answers itself. Attribution states that the answers come from the third-party compilation by lid-einbuergerung.de, which states it was checked against the BAMF Online-Testcenter on 02.11.2026 (FR-80, NFR-41). (owner 2026-11-30: new) |

## 5 Assumptions & Notes

Each item is an inference, not a stated owner requirement, unless marked as an owner decision.
Checkpoint 1 confirms or corrects it.

- **A-1** "Practice all available questions" means the 310 questions relevant to the learner (as in the Online-Testcenter), not all 460 (FR-24, Q-17).
- **A-2** *Amended (owner 2026-11-30, final round, Q-8):* the four topics are BAMF's three areas plus the Bundesland questions. BAMF publishes no per-question assignment, so the mapping is the project's own AI-assisted classification. Ambiguous cases are flagged for the owner's review (FR-7, FR-82). The classification is a build-time content task; it adds no AI feature to the app (TC-10 still excludes AI-generated explanations).
- **A-3** "Immediate answer validation" means: the learner picks an option and checks it, then sees correct/incorrect and the correct option. It does not include explanations (FR-19, Q-5).
- **A-4** *Resolved (owner 2026-11-30, Q-10):* "Exam results and scoring" shows both BAMF pass thresholds (15 and 17 of 33) with pass/fail for each; there is no target-test choice in the MVP (FR-48; FR-11, FR-13 Future).
- **A-5** "Persist progress and preferences between sessions" with no registration means device-local browser storage. Data does not move between devices or browsers (FR-59, TC-10).
- **A-6** *Superseded (owner 2026-11-30):* the exam-readiness view is deferred (FR-57 Future). In the MVP, "track their exam readiness" is covered by basic progress tracking (FR-54, FR-55) and the immediate exam result against both thresholds (FR-48).
- **A-7** *Resolved (owner 2026-11-30, Q-12):* the realistic 60-minute countdown runs by default. The WCAG 2.2.1 Timing Adjustable measure is the option to switch the time limit off before starting (FR-44). Pausing (FR-43) is Future.
- **A-8** The real test lets candidates move between questions and change answers before handing in, so the simulation does too (FR-40, Q-14).
- **A-9** *Superseded (owner 2026-11-30):* Impressum and privacy policy are no longer MVP. They are only legally required for a public website, and the MVP is not publicly deployed (BC-10). They move to the public-deployment milestone (FR-64, FR-65, BC-3).
- **A-10** "Privacy by design" means no analytics, no cookies and no third-party requests (NFR-3). Owner confirmed 2026-11-30.
- **A-11** Ukrainian is not an MVP app language, although Klar ships Ukrainian component strings (FR-75, Q-23).
- **A-12** Offline use and installation as an app are not in the input and are Future (FR-68, Q-28).
- **A-13** *Resolved (owner 2026-11-30, Q-9):* topic names follow BAMF. Klar's "Politik" category label and the owner's earlier "Politics and democracy" are replaced by "Leben in der Demokratie" / "Life in a democracy". Klar keeps its category colour and icon; the label text is updated in the design pause (WX-3).
- **A-14** Auth-related NFRs (password policy, session timeout, link expiry) do not apply while there are no accounts (NFR-6).
- **A-15** The 4 answer options keep catalogue order in practice and exam (FR-25). The real test's option order is not documented in the sources.
- **A-16** The catalogue cover notes that the real test wording "can differ slightly". The app shows the catalogue wording and does not claim to match the real test word for word (NFR-34).
- **A-17** BAMF's Testcenter shows short background information only for the sample test sheet, not per catalogue question. So there is no official explanation source for all 460 questions (Q-5).
- **A-18** *Superseded (owner 2026-11-30):* the owner decided on reuse for the non-commercial study project (BC-11). The § 5 UrhG question returns only at the public-deployment milestone (BC-3).
- **A-19** *Superseded (owner 2026-11-30):* there are no legal pages in the MVP. When they come (FR-64, FR-65), German only is the expected default.
- **A-20** *Resolved (owner 2026-11-30, Q-29, Q-30):* the MVP has one responsiveness baseline (NFR-7, 1 s), records first-load JS without a threshold (NFR-10), and tests Chromium and WebKit only (NFR-15). Stricter budgets (NFR-8, NFR-9), the wider browser matrix (NFR-39) and the live budgets (NFR-11 to NFR-13) are Future.
- **A-21 (tooling note)** Verification cells use the form `verify: <tags>`, so `scripts/check-acceptance-methods.mjs` recognises every tag (`e2e`, `a11y`, `eval`, `recording` are only parsed after a `verify:`/`verification:` keyword). `deploy-gated` now appears only on Future rows.
- **A-22** *Amended (owner 2026-11-30, G1 condition):* a public GitHub repository redistributes what it contains. Redistribution rights for the BAMF texts, the BAMF-owned images and the third-party answer compilation are not established, so none of them is committed (TC-9). The owner did not accept that risk; content is generated locally instead (FR-83 to FR-89).
- **A-23** *Amended (owner 2026-11-30, round 2):* the third-party answer PDF is the source of the MVP answer key but not an authority. The README (FR-80) and the in-app About section (FR-6) both say that the answers come from this compilation. The PDF is not committed.
- **A-24** *Amended (owner 2026-11-30, round 2; owner 2026-12-01: S1-14, S1-15, COR-5):* the answer-key entries that do not match automatically are resolved by hand from the same third-party PDF (FR-89). Historically (measured 2026-12-01, see the slice 1 smoke evidence) plain matching gives 441 automatic and 19 by hand; with the deterministic numeric-answer rule (FR-3; 17 questions, G-130 and `<Land>-08`) the measured result is 459 automatic and 1 by hand (G-014); G-239 matches through the typographic folding of the matching key (smoke evidence, task 7.5). The earlier figure of 414 / 46 was wrong (COR-5). Neither the hand resolutions nor the automatic matches are independently verified in the MVP (FR-3, BC-12); verification happens at the public-deployment gate (NFR-33, BC-3).
- **A-25** "Licensing information" (FR-80) needs a licence choice for the source code; the catalogue content is excluded from that licence (Q-34).
- **A-26 (owner 2026-11-30)** Owner input § 6 says answers "must be verified before publication". This still holds: the MVP is not published (BC-10), and independent verification is part of the public-deployment gate (BC-3, NFR-33).
- **A-27 (owner 2026-11-30)** FR-18 (check action disabled until an option is selected, using `aria-disabled`) deliberately departs from the inline empty-check error pattern in Klar `accessibility.md`. It is an owner decision, not an oversight. The Phase 2 specs should cite it, so the design pause (WX-3) uses the disabled-button pattern.
- **A-28 (owner 2026-11-30)** Leaving a running exam discards it: in-app navigation asks first (FR-47); a reload or tab close does not (FR-81). The MVP adds no browser "leave page?" prompt.
- **A-29 (owner principle, 2026-11-30)** "Do not weaken the existing Project Factory quality gates. Simplify the product-specific verification obligations that those gates enforce." Round 2 changed requirement wording and obligations only; gate mechanics are untouched.
- **A-30 (owner 2026-11-30, known localization limitation, Q-23)** The English and Russian UI copy is machine-drafted. Native-speaker review of the Russian copy and owner review of the English copy are desirable but not MVP blockers. The README states this limitation (FR-80). Exam content stays German in every app language (FR-9).
- **A-31 (owner 2026-11-30, Q-6)** There is no recurring catalogue maintenance commitment. If BAMF publishes a new catalogue, the app keeps showing Stand 07.05.2025 until someone updates it, so its content can fall behind the real exam. The displayed version (FR-6) makes this visible. A version check is part of the public-deployment gate (BC-3).
- **A-32 (owner 2026-11-30, final round)** All remaining recommended defaults are approved as written: Q-5, Q-11, Q-13, Q-14, Q-16, Q-17, Q-18, Q-19, Q-20, Q-21, Q-22, Q-28, Q-33. The rows that cite them (e.g. FR-19, FR-24 to FR-27, FR-32 to FR-34, FR-37, FR-40 to FR-42, FR-45, FR-49, FR-52 to FR-56, FR-60, FR-61, FR-12, FR-68) are confirmed unchanged.
- **A-33 (owner 2026-11-30, G1 condition; reproducibility)** Each person who runs the project must download both source PDFs and run the ingestion. The hand resolutions (FR-89) live only in a local git-ignored file, so on a new machine the unmatched entries must be resolved again, or the file copied privately, before a complete dataset exists. The third-party PDF must also stay available under its recorded hash (FR-84); if it changes, ingestion stops.
- **A-34 (owner 2026-11-30, G1 condition; evidence location)** CI proves the app, the tests and the structural checks on the synthetic fixture only. Checks on the real content (NFR-32 counts on the generated dataset, NFR-34 text comparison) run only locally; their evidence is the committed summary report without content text (NFR-32). The gate mechanics are unchanged; only where the product-specific checks run is defined here.
- **A-35 (owner 2026-11-30, G1 condition)** The AI-assisted topic classification (FR-7) runs locally on the generated text. Only its result is committed, by question ID. Screenshots, recordings and vision-verify evidence taken against the real local dataset would show BAMF content, so committed UI evidence should use the synthetic fixture.
- **A-36 (owner 2026-11-30, design reconciliation F-1..F-8; wording adaptations)** The F-1..F-8 amendments follow the owner's reconciliation brief; where its proposed wording did not fit the current rows, the intent was kept and the wording adapted: (a) FR-90: the brief's "every question of a topic has an answer status" reads as "every relevant question has been answered (latest correct or latest incorrect)", because FR-52 also counts "not answered yet" as a status; the brief's "Priority: MVP. Verify: e2e, local-verifiable" is expressed through the Phase and Verification columns; (b) FR-53: the brief's single replacement clause is split into a second sentence so the row stays grammatical; (c) F-4 notes on FR-28 and NFR-27 cite FR-9 for the `lang="de"` marking instead of restating it as a new obligation. "Bundesland names" in the F-4 note means the names of the 16 Bundesländer; the topic label "Bundesland" / "Federal state" stays a UI label (FR-28). FR-26, FR-29, FR-31, FR-45, FR-59 and A-28 are unchanged.

### 5.1 Design-derived acceptance criteria (WX-4)

Decided in the approved design within the existing requirements (owner 2026-11-30). These are
**acceptance criteria for the covering rows, not new requirements**; Phase 2 specs and tests cite
the covering IDs.

| Area | Criterion | Covering requirement |
|---|---|---|
| Time warning | At 5:00 left, the countdown switches to the warning style and makes one polite screen-reader announcement. | FR-38 |
| First run | One screen: language, Bundesland, "not official" note. | FR-10 (Bundesland), FR-14 (language on the first-run screen, F-3), FR-66 (not an official BAMF offering) |
| Exam start | The exam always opens at question 1. | FR-37, FR-40 |
| Time-out result | The result is labelled "time ran out". | FR-48, FR-49 (time-out per FR-45) |
| Dialog at 0:00 | An open dialog closes, and the exam submits (FR-45 wins). | FR-45, FR-47 |
| Check action | Disabled with `aria-disabled` until an option is chosen; no inline empty-check error. | FR-18, A-27 |

## 6 Change history

| Date | Change |
|---|---|
| 2026-11-30 | Initial DRAFT (FR-1 to FR-79, NFR-1 to NFR-37, TC-1 to TC-13, BC-1 to BC-9). |
| 2026-11-30 | Owner's first answers applied: Q-1, Q-2, Q-3, Q-4, Q-9, Q-25, Q-26, Q-27, Q-31 answered. MVP redefined as a locally runnable portfolio project (BC-10). Changed: FR-1, FR-2, FR-3, FR-4, FR-6, FR-7, FR-8, FR-28, FR-60, FR-66 (note only), NFR-3, NFR-4, NFR-33, NFR-35, NFR-37, TC-8, TC-9. Moved to Future: FR-5, FR-64, FR-65, NFR-11, NFR-12, NFR-13, TC-6, BC-3 (rewritten as the public-deployment gate). Added: FR-80, NFR-38, BC-10, BC-11, A-22 to A-25, Q-34. Phase column added to the TC and BC tables. All Verification cells now use the `verify:` prefix. |
| 2026-11-30 | Owner's second round applied (principle A-29): Q-7, Q-10, Q-12, Q-15, Q-24, Q-29, Q-30, Q-32 answered; Q-1 revised; Q-16, Q-20, Q-21 partly answered. Moved to Future: FR-11, FR-13, FR-15, FR-43, FR-46, FR-50, FR-57, FR-58, NFR-6 (N/A), NFR-8, NFR-9 (merged into NFR-7), NFR-33 (now part of the public-deployment gate). Changed: FR-3 (third-party key accepted as baseline, not independently verified), FR-6 (About section), FR-14 (German default, manual switch), FR-18 (disabled check, no inline error), FR-32, FR-34 (mistakes list derived), FR-44 (WCAG 2.2.1 measure), FR-47 (covers in-app navigation away), FR-48 (both thresholds), FR-59 (stores status and preferences only), FR-62 (in-memory fallback), FR-66 (About section), FR-80 (answer attribution), NFR-7 (single 1 s baseline), NFR-10 (record, no threshold), NFR-15 (Chromium and WebKit), NFR-22 (automated only), NFR-23, NFR-34, NFR-37, TC-8, TC-9, BC-3 (items f and g), BC-8; A-4, A-6, A-7, A-20, A-23, A-24 amended. Added: FR-81 (unfinished exam not persisted), NFR-39 (wider browser matrix, Future), NFR-40 (manual screen-reader check, Future), NFR-41 (attribution and no-verification-claim check), BC-12 (accepted content-accuracy risk), A-26 to A-29. |
| 2026-11-30 | Final Checkpoint 1 round: the owner approved all recommended defaults, with amendments to Q-6, Q-8, Q-23 and Q-34. All 34 questions are answered. Changed: FR-7 (AI-assisted topic classification, not official BAMF data), FR-80 (MIT for own code only, third-party content excluded; known limitations), BC-2 (Q-33 default), BC-3 (item h, catalogue version check), BC-8 (no recurring maintenance), A-2. Moved to Future: FR-63 (catalogue version stored with data). Added: FR-82 (confidence/ambiguity flag and owner review list for topic assignments), A-30 to A-32. Status set to COMPLETE, pending owner sign-off (G1). |
| 2026-11-30 | Owner's G1 condition: redistribution rights for the BAMF texts, the BAMF images and the third-party answer compilation are not established, so all such content stays out of the public repository and is generated locally. Changed: FR-1, FR-2, FR-3, FR-4 (not committed; generated locally), FR-7, FR-82 (committed by question ID only), FR-80 (third-party content not in the repository), NFR-32 (local run on the dataset plus CI run on the fixture), NFR-34 (local only), NFR-37 (only project-owned data versioned), NFR-41 (runs in CI), TC-3, TC-9, BC-3 (item a), BC-11 (local use only), A-22. Added: section 2.13 with FR-83 (ingestion command), FR-84 (hash and version validation), FR-85 (README setup), FR-86 (setup message when the dataset is missing), FR-87 (commit guard), FR-88 (synthetic fixture for CI and tests), FR-89 (local hand-resolution file), and A-33 to A-35. Status unchanged: COMPLETE, pending owner sign-off (G1). |
| 2026-11-30 | Design reconciliation F-1..F-8 (owner design decisions after the Klar 1.2 product design; docs/qa/phase-1/design-reconciliation.md). Notes added: FR-27 (F-1, restart not stored), FR-28 and NFR-27 (F-4, topic labels localized; exam content and official names stay German), FR-47 (F-6, browser Back opens the leave dialog), TC-4 (F-7, Klar 1.2 components). Changed: FR-14 (F-3, language switch on main screens and the first-run screen only), FR-53 (F-8, unanswered exam questions change no status and do not enter the mistakes list), NFR-25 (F-5, interactive chips at least 48 × 48 px; badges excluded). Added: FR-90 (F-2, practise a completed topic again, MVP), A-36 (wording adaptations), section 5.1 (WX-4 design-derived acceptance criteria mapped to FR-10, FR-14, FR-18, FR-37, FR-38, FR-40, FR-45, FR-47, FR-48, FR-49, FR-66, A-27). Unchanged by decision: FR-26, FR-29, FR-31, FR-45, FR-59, A-28. Nothing moved between MVP and Future. Counts after this change: FR 90 (64 MVP, 26 Future); NFR 41 (30 MVP, 11 Future); TC 13 (12 MVP, 1 Future); BC 12 (11 MVP, 1 Future). Status unchanged: APPROVED (G1). |
| 2026-12-01 | Slice 1 spike amendment (owner decisions S1-5, S1-6 in docs/qa/phase-4/slice-1-owner-decisions.md; evidence `openspec/changes/add-content-foundation/spike-evidence.txt`; correction COR-4). The Phase 1 claim of 21 image questions was wrong: the catalogue has 43 image questions with 100 images. Changed: FR-4 (rewritten: 24 questions with one question image, 19 questions with four picture answer options "Bild 1" to "Bild 4", listed by ID; a German text alternative for every image, falling back to the local hand-resolution file, FR-89; picture options selectable and announced by their text alternative; earlier owner notes kept). Count corrected from 21 to 43 image questions / 100 images, no other change: FR-5 (Future), section 2.13 introduction, BC-11. Consequential amendments (follow from S1-5, S1-6; coordinator-applied recommended defaults): FR-89 (hand-resolution file also covers missing image text alternatives; ingestion stops and lists the IDs of images still without one), NFR-32 (per-question image check for the 24 single-image questions, per-option check for the 19 picture-option questions, 100 images and 100 text alternatives expected), FR-88 (synthetic fixture includes at least one single-image question and one four-picture-option question). FR-16 and FR-17 reviewed: unchanged. Outside this document: `docs/product-brief.md` counts corrected; `docs/clarifications.md` Q-3 carries a dated correction note (answer unchanged). No IDs added, removed or renumbered; nothing moved between MVP and Future. Counts unchanged: FR 90 (64 MVP, 26 Future); NFR 41 (30 MVP, 11 Future); TC 13 (12 MVP, 1 Future); BC 12 (11 MVP, 1 Future). Status unchanged: APPROVED (G1). |
| 2026-12-01 | Slice 1 review-gate amendment (owner decisions S1-11 to S1-16 in docs/qa/phase-4/slice-1-owner-decisions.md; findings CF-01, CF-05, CF-06, SEC-1 to SEC-4 in `openspec/changes/add-content-foundation/review-findings.json`; correction COR-5). The claim of 414 automatic / 46 hand-resolved answer-key entries was wrong: measured on 2026-12-01, plain matching gives 441 / 19; with the approved deterministic numeric-answer rule (S1-14; 17 questions: G-130 and `<Land>-08`) the expected result is 458 / 2 (G-014, G-239). Changed: FR-3 (automatic matching defined, including the numeric-answer rule, which must be unambiguous; counts given as the current measured figure, so the requirement is count-agnostic), FR-89 (current figure 2 instead of 46; a hand description may only fill a text alternative the catalogue does not provide, an override is an error, CF-06), FR-87 (guard also checks source-PDF hashes without a dataset and in CI, and, with a local dataset, generated image binaries, catalogue strings of at least 20 normalised characters (OD-3, CF-05) and runs of the real answer key; absent dataset is a visible skip, corrupt or unreadable fails closed, S1-13; reports by path, ID and count only; kept proportionate, S1-12), A-24 (measured counts), status line. Outside this document (not changed here): the slice 1 spec delta, design D5 and task 6.10 carry the same counts (S1-15). No IDs added, removed or renumbered; nothing moved between MVP and Future. Counts unchanged: FR 90 (64 MVP, 26 Future); NFR 41 (30 MVP, 11 Future); TC 13 (12 MVP, 1 Future); BC 12 (11 MVP, 1 Future). Status unchanged: APPROVED (G1). |

| 2026-12-02 | Owner-approved exact-name exemption: FR-87 short-option scan excludes only exact canonical names in the existing 16-entry `LANDS` list; the local source-string check applies the same narrow exception. No other guard thresholds or protection mechanisms changed. Approval: `docs/qa/phase-4/slice-1-owner-decisions.md`. |
