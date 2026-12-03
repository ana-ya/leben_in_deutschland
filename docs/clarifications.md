Status: APPROVED by the owner on 2026-11-30 (G1), with the redistribution condition applied (see docs/qa/phase-1/g1-signoff.md)

# Clarifications: Checkpoint 1 batch

> All 34 questions are answered. Answers are applied to `docs/requirements.md` as amendments
> (BC-6), with "(owner 2026-11-30: …)" notes on the affected rows.
>
> - **Round 1 (2026-11-30):** Q-1, Q-2, Q-3, Q-4, Q-9, Q-25, Q-26, Q-27, Q-31. The MVP is a
>   non-commercial, **locally runnable portfolio project**, not a publicly deployed app (BC-10).
> - **Round 2 (2026-11-30):** Q-7, Q-10, Q-12, Q-15, Q-24, Q-29, Q-30, Q-32; Q-1 revised. Owner
>   principle: "Do not weaken the existing Project Factory quality gates. Simplify the
>   product-specific verification obligations that those gates enforce." The existing answer
>   dataset is the accepted MVP baseline, without independent verification (BC-12).
> - **Final round (2026-11-30):** "Approve all recommended defaults with the following
>   amendments." Defaults accepted for Q-5, Q-11, Q-13, Q-14, Q-16, Q-17, Q-18, Q-19, Q-20, Q-21,
>   Q-22, Q-28, Q-33. Amended answers for Q-6, Q-8, Q-23, Q-34.
> - **Sign-off condition (2026-11-30):** "I accept the documented residual risks for the locally
>   runnable portfolio MVP, except for unresolved content redistribution rights. Where
>   redistribution rights cannot be established, keep the affected content outside the public
>   repository and provide a documented local ingestion mechanism." Rights are not established
>   for the BAMF texts, the BAMF images or the third-party answer compilation. Q-4 is
>   re-answered, and Q-1, Q-2, Q-3 and Q-8 are clarified (local use only; by-ID artifacts only).

## A. Content, rights and accuracy

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-1 | Answer key | Who builds the 460-entry answer key, and who verifies it? | The catalogue PDF has no answers. | (superseded by answer) | FR-3, NFR-33, BC-12, TC-8 | **Answered (owner 2026-11-30, revised in round 2):** the key is taken from the third-party answer PDF (lid-einbuergerung.de): 414 entries by automated matching, 46 resolved by hand from the same PDF. It is the accepted MVP baseline and is **not** independently verified. Online-Testcenter verification with records is part of the public-deployment gate (NFR-33, BC-3). Nothing may claim the answers were verified by this project (BC-12). **G1 condition:** the key and its hand resolutions are generated and kept locally and never committed (FR-3, FR-89). |
| Q-2 | Text reuse | BAMF states no reuse terms for the question texts. Ask BAMF, or get a legal view? | Legal risk of publishing. | (superseded by answer) | FR-1, FR-2, BC-3, BC-11 | **Answered (owner 2026-11-30):** texts may be used for the non-commercial study project, with attribution, licensing information and a non-affiliation disclaimer in the README. Rights are re-checked before any public deployment (BC-3). **G1 condition:** this covers **local use only**. Redistribution rights are not established, so the texts are not committed (Q-4, BC-11). |
| Q-3 | Image questions | 21 questions depend on BAMF-owned images. Use them? | Without images these questions cannot be answered. | (superseded by answer) | FR-4, FR-5 | **Answered (owner 2026-11-30):** the 21 catalogue images are used, with attribution. FR-4 is MVP; FR-5 (leave them out) is Future, for the public-deployment milestone only. **G1 condition:** this covers **local use only**. BAMF states exclusive rights, so the images and their descriptions are extracted locally by the ingestion and never committed (FR-4, FR-83). **Correction (2026-12-01, COR-4):** the count of 21 in this row was wrong. The slice 1 spike (`openspec/changes/add-content-foundation/spike-evidence.txt`) found 43 image questions with 100 images: 24 with one question image and 19 whose four answer options are pictures. The answer itself is unchanged; FR-4, FR-5 and BC-11 carry the corrected counts (owner decisions S1-5, S1-6, `docs/qa/phase-4/slice-1-owner-decisions.md`). |
| Q-4 | Dataset in a public repo | Where does the real dataset live? | Committing it to a public repo is a form of publication. | (superseded by answer) | TC-9, NFR-32, NFR-37, FR-83 to FR-89 | **Answered (owner 2026-11-30, G1 condition, replaces the round-1 answer "in the repository"):** the dataset is **not** in the repository, because redistribution rights are not established for the BAMF texts, the BAMF images or the third-party answer compilation. A documented local ingestion (`npm run content:ingest`) generates it from locally downloaded PDFs into a git-ignored folder (FR-83 to FR-86, FR-89). A commit guard prevents committing it (FR-87). CI and automated tests use a synthetic fixture with the same structure (FR-88). Only project-owned artifacts are committed: code, schema, fixture, and the topic mapping and review file by question ID (FR-7, FR-82). |
| Q-5 | Explanations | Should the MVP show any explanation or background text after an answer? | BAMF has no per-question explanations; writing 460 is a large content job. | No explanations in the MVP. Feedback shows correct/incorrect and the correct option only (FR-19). Explanations are Future (FR-69). | FR-19, FR-69 | **Answered (owner 2026-11-30, final round):** default accepted. |
| Q-6 | Catalogue updates | Who watches for new catalogue versions, and what happens to progress when questions change? | A stale catalogue means outdated exam prep. | (amended by answer) | FR-6, FR-63, FR-78, BC-8, BC-3 | **Answered (owner 2026-11-30, final round, amended):** no recurring catalogue maintenance commitment for the portfolio project; the 3-monthly check is removed. The app displays the catalogue version (Stand 07.05.2025, FR-6). Storing the version with learner data (FR-63) moves to Future with FR-78. A version check is part of the public-deployment gate (BC-3, item h). |
| Q-7 | Accuracy method | How is content accuracy proven? | The input requires accuracy but names no method. | (superseded by answer) | NFR-32, NFR-33, NFR-34, NFR-41 | **Answered (owner 2026-11-30, round 2):** automated checks only in the MVP: dataset completeness and structure (NFR-32), word-for-word consistency with the official catalogue (NFR-34), attribution present and no claim of independent verification (NFR-41). Independent Testcenter verification is Future (NFR-33). |
| Q-34 | Code licence | Which licence applies to the source code? | Others need a licence to reuse the code; third-party content must be excluded. | (amended by answer) | FR-80, BC-11 | **Answered (owner 2026-11-30, final round, amended):** the MIT licence applies to this project's own source code only. Third-party content (BAMF catalogue texts and images, the third-party answer compilation) is excluded from the MIT licence, and its redistribution rights must be respected. FR-80 states exactly this. |

## B. Topics

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-8 | Topic mapping | Who maps the 300 general questions to the three topics, and who reviews it? | "Practice by topic" cannot exist without it. | (amended by answer) | FR-7, FR-82, FR-28, FR-29, NFR-32 | **Answered (owner 2026-11-30, final round, amended):** AI-assisted classification; each question gets exactly one topic (FR-7). Each assignment records a confidence/ambiguity flag, and flagged items are listed for the owner's review (FR-82). The mapping is the project's own grouping, never presented as official BAMF data. **G1 condition:** the classification runs locally; the mapping and the review file are committed by question ID only, with no question text. |
| Q-9 | Topic names | Which topic names? | Learners see BAMF's names in official material. | (superseded by answer) | FR-7, FR-8, FR-28 | **Answered (owner 2026-11-30):** official BAMF names. German / English: "Leben in der Demokratie" / "Life in a democracy"; "Geschichte und Verantwortung" / "History and responsibility"; "Mensch und Gesellschaft" / "People and society"; "Bundesland" / "Federal state". |

## C. Exam simulation

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-10 | Pass mark | Which pass mark does the result use: 15 or 17 of 33? | A score of 16 passes one test and fails the other. | (superseded by answer) | FR-11, FR-13, FR-48 | **Answered (owner 2026-11-30, round 2):** no target-test choice (FR-11, FR-13 Future). The result shows the score and both thresholds with pass/fail for each (FR-48). |
| Q-11 | Question draw | How are the 33 exam questions picked? | Weighting adds logic and tests. | 30 general and 3 Bundesland questions, random with equal chance, no repeats within one exam, no topic balancing. Weighting is Future (FR-76). | FR-37, FR-76 | **Answered (owner 2026-11-30, final round):** default accepted. |
| Q-12 | Timer and WCAG 2.2.1 | Realistic fixed 60 minutes versus a pausable or switch-off timer? | Accessibility versus realism. | (superseded by answer) | FR-38, FR-43, FR-44, NFR-23 | **Answered (owner 2026-11-30, round 2):** 60-minute countdown by default; "without time limit" before starting is the WCAG 2.2.1 measure (FR-44). Pausing is Future (FR-43). |
| Q-13 | Time-out | What happens when time runs out? | It defines scoring and the end of the exam. | The exam ends and is scored at once; unanswered questions count as incorrect. | FR-45 | **Answered (owner 2026-11-30, final round):** default accepted. |
| Q-14 | Navigation in exam | Can the learner go back, skip and change answers? | It decides the exam navigation design. | Yes: free movement, answers changeable until submit, unanswered allowed; submit warns about unanswered questions. | FR-40, FR-41, FR-42 | **Answered (owner 2026-11-30, final round):** default accepted. |
| Q-15 | Leaving mid-exam | What happens if the learner leaves during an exam? | Persistence of a running exam is complex. | (superseded by answer) | FR-46, FR-47, FR-81 | **Answered (owner 2026-11-30, round 2):** not persisted. Reload or close discards it (FR-81); in-app navigation away asks for confirmation (FR-47). Resume is Future (FR-46). |
| Q-16 | Result detail | Besides the score, what does the result show? | Each extra view costs effort. | A list of all 33 questions with the learner's answer and the correct one (FR-49). Breakdown by topic is Future (FR-51). | FR-48, FR-49, FR-51 | **Answered (owner 2026-11-30):** round 2 set the score plus both thresholds and no exam history; final round accepted the per-question list default (FR-49). |

## D. Practice, mistakes and progress

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-17 | "All questions" | 310 relevant questions or all 460? | The other states' 150 questions are not in the learner's exam. | 310, as in the BAMF Testcenter. Other Bundesländer are Future (FR-79). | FR-24, FR-79 | **Answered (owner 2026-11-30, final round):** default accepted. |
| Q-18 | Order and resume | Which order, and does the app remember where the learner stopped? | Changes behaviour and progress logic. | Catalogue order for questions and options; re-entering continues at the first unanswered question; restart from question 1. Shuffling is Future (FR-77). | FR-25, FR-26, FR-27, FR-31, FR-77 | **Answered (owner 2026-11-30):** round 2 kept FR-27; final round accepted the order and resume defaults. |
| Q-19 | Mistakes list | Which wrong answers count, and when does a question leave the list? | It defines the mistakes mode. | Wrong answers from practice and from scored exams both count. | FR-32, FR-34 | **Answered (owner 2026-11-30):** round 2 made the list a view derived from question status (a question leaves after one correct answer); final round accepted the default. |
| Q-20 | Progress | What does "learning progress" mean concretely? | The design pause needs a definition. | Per question: not answered / latest correct / latest incorrect; counts for the 310 questions and per topic. | FR-52 to FR-56 | **Answered (owner 2026-11-30):** round 2 deferred the readiness view (FR-57); final round accepted the status definition. |

## E. Data on the device

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-21 | Device-only storage | Accept data loss when browser data is cleared? Export/import? | It sets expectations and the privacy story. | Accept it; explain it in settings and the README (FR-60); offer "delete all my data" (FR-61). Export/import is Future (FR-67). | FR-59 to FR-62, FR-67 | **Answered (owner 2026-11-30):** round 2 limited storage to question status and preferences, with an in-memory fallback; final round accepted the default. |
| Q-22 | Bundesland change | What happens to progress after a Bundesland change? | Whether progress is lost and what views count. | General progress kept; each Bundesland's progress kept separately; views, mistakes and exams use the current Bundesland only. | FR-12, FR-56 | **Answered (owner 2026-11-30, final round):** default accepted. |

## F. Languages

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-23 | Language set and review | Ukrainian in or out? Who reviews the English and Russian copy? | Each language needs translation and review. | (amended by answer) | FR-14, FR-28, FR-75, FR-80, NFR-26, NFR-28 | **Answered (owner 2026-11-30, final round, amended):** Ukrainian is Future (FR-75). English and Russian UI copy is machine-drafted. Native-speaker review of the Russian copy and owner review of the English copy are desirable but not MVP blockers. The limitation is recorded explicitly (A-30) and in the README (FR-80 d). Exam content stays German. |
| Q-24 | Choosing the language | First-visit language, and language in the URL? | URL locales add routing work. | (superseded by answer) | FR-14, FR-15 | **Answered (owner 2026-11-30, round 2):** German by default; manual switch stored on the device; no language in the URL. Browser detection is Future (FR-15). |

## G. Legal, privacy and hosting

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-25 | Legal pages | Impressum and privacy policy? | Required only for a public site. | (superseded by answer) | FR-64, FR-65, FR-66, FR-80, BC-3 | **Answered (owner 2026-11-30):** deferred to the public-deployment milestone, subject to legal review (FR-64, FR-65 Future). The in-app non-affiliation note is MVP (FR-66, in the About section). README attribution, licensing and disclaimer are MVP (FR-80). |
| Q-26 | Analytics and cookies | Any analytics, error tracking or cookies? | Tracking needs consent. | (superseded by answer) | NFR-3, NFR-35 | **Answered (owner 2026-11-30):** none; privacy by design; device-only storage; delete-all-data. |
| Q-27 | Hosting and domain | Hosting provider, domain, first deploy? | Deploy needs the owner's approval. | (superseded by answer) | TC-6, BC-3, BC-4, BC-10 | **Answered (owner 2026-11-30):** no hosting in the MVP; it runs locally from source (BC-10). Hosting is decided at the public-deployment milestone (TC-6). |
| Q-28 | Offline use | Should the MVP work offline or be installable (PWA)? | Service worker, caching and update handling. | Not in the MVP. Future (FR-68). | FR-68, NFR-14 | **Answered (owner 2026-11-30, final round):** default accepted. |

## H. Non-functional budgets

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-29 | Performance | Which performance targets? | They become release checks. | (superseded by answer) | NFR-7 to NFR-10 | **Answered (owner 2026-11-30, round 2):** one 1-second responsiveness baseline (NFR-7; NFR-8, NFR-9 merged and Future); first-load JS measured and recorded without a threshold (NFR-10). |
| Q-30 | Browsers and devices | Which browsers and devices? | It sets the test matrix. | (superseded by answer) | NFR-15, NFR-39 | **Answered (owner 2026-11-30, round 2):** Chromium and WebKit via Playwright (NFR-15); other families are Future (NFR-39). |
| Q-31 | Availability | Is there an availability target? | Only meaningful for a deployed app. | (superseded by answer) | NFR-13 | **Answered (owner 2026-11-30):** none in the MVP; NFR-13 is Future. |
| Q-32 | Accessibility testing | How is WCAG 2.2 AA proven? | Automated scans find only part of the issues. | (superseded by answer) | NFR-18 to NFR-22, NFR-40 | **Answered (owner 2026-11-30, round 2):** automated axe, keyboard e2e and language checks in the MVP; manual real-device screen-reader testing is Future (NFR-40). |

## I. Delivery

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-33 | Timeline and cut order | Target date? What goes first if time runs short? | It decides what we cut without asking again. | No fixed date. No further pre-agreed cuts (round 2 already deferred the earlier candidates; FR-27 stays MVP); ask the owner again if the Phase 3 plan does not fit. | BC-2 | **Answered (owner 2026-11-30, final round):** default accepted. |
