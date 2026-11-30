Status: DRAFT, open for Checkpoint 1 (amended 2026-11-30 with the owner's first and second rounds of answers; open and partly answered questions still need answers or "use defaults")

# Clarifications: Checkpoint 1 batch

> Every open question has a recommended default, so **"use defaults"** is a valid answer for
> everything still **Open** or **Partly answered**. You can also answer by number. The defaults
> are already written into `docs/requirements.md` and marked `(Q-n)`. Answers are applied as
> amendments (BC-6). Only questions that change scope, behaviour, effort or risk are listed.
>
> **Round 1 (2026-11-30):** 9 answered (Q-1, Q-2, Q-3, Q-4, Q-9, Q-25, Q-26, Q-27, Q-31). The MVP
> is a non-commercial, **locally runnable portfolio project**, not a publicly deployed app
> (BC-10).
>
> **Round 2 (2026-11-30):** 8 more answered (Q-7, Q-10, Q-12, Q-15, Q-24, Q-29, Q-30, Q-32), Q-1
> revised, and 5 partly answered (Q-16, Q-18, Q-19, Q-20, Q-21). Owner principle: "Do not
> weaken the existing Project Factory quality gates. Simplify the product-specific verification
> obligations that those gates enforce." Content decision: the existing answer dataset is the
> accepted MVP baseline, without independent verification (BC-12).
>
> **Totals:** 17 answered, 5 partly answered, 12 open (Q-5, Q-6, Q-8, Q-11, Q-13, Q-14, Q-17,
> Q-22, Q-23, Q-28, Q-33, Q-34).

## A. Content, rights and accuracy

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-1 | Answer key | Who builds the 460-entry answer key, and who verifies it? | The catalogue PDF has no answers. | (superseded by answer) | FR-3, NFR-33, BC-12, TC-8 | **Answered (owner 2026-11-30, revised in round 2):** the key is taken from the third-party answer PDF (lid-einbuergerung.de): 414 entries by automated matching, 46 resolved by hand from the same PDF. It is the accepted MVP baseline and is **not** independently verified. Online-Testcenter verification with records moves to the public-deployment gate (NFR-33, BC-3). Nothing may claim the answers were verified by this project (BC-12). |
| Q-2 | Text reuse | BAMF states no reuse terms for the question texts. Ask BAMF, or get a legal view? | Legal risk of publishing. | (superseded by answer) | FR-1, FR-2, BC-3, BC-11 | **Answered (owner 2026-11-30):** texts may be used for the non-commercial study project, with attribution, licensing information and a non-affiliation disclaimer in the README. Rights are re-checked before any public deployment (BC-3). |
| Q-3 | Image questions | 21 questions depend on BAMF-owned images. Use them? | Without images these questions cannot be answered. | (superseded by answer) | FR-4, FR-5 | **Answered (owner 2026-11-30):** the 21 catalogue images are used, with attribution. FR-4 stays MVP; FR-5 (leave them out) is Future, for the public-deployment milestone only. |
| Q-4 | Dataset in a public repo | Where does the real dataset live? | Committing it to a public repo is a form of publication. | (superseded by answer) | TC-9, NFR-37 | **Answered (owner 2026-11-30):** in the repository, with attribution (FR-80). The source PDFs stay out of git. |
| Q-5 | Explanations | You excluded AI explanations. Should the MVP show any explanation or background text after an answer? Klar's tone principle says "the right answer and a reason". | BAMF has no per-question explanations (only the sample sheet has short background info). Writing 460 explanations is a large content and accuracy job. | No explanations in the MVP. Feedback shows correct/incorrect and the correct option only (FR-19). Explanations are Future (FR-69), source to be decided. | FR-19, FR-69 | Open |
| Q-6 | Catalogue updates | BAMF updates the catalogue (current: Stand 07.05.2025). Who watches for new versions, and what happens to a learner's progress when questions change? | A stale catalogue means wrong exam prep. Changed questions can make stored progress wrong. | The owner checks the BAMF page every 3 months. The MVP shows the Stand (FR-6) and stores it with learner data (FR-63). Carrying progress over to a new version is Future (FR-78); until then, an update resets progress for changed questions only, done as a planned change. | FR-6, FR-63, FR-78, BC-8 | Open |
| Q-7 | Accuracy method | How is content accuracy proven? | The input requires accuracy but names no method. | (superseded by answer) | NFR-32, NFR-33, NFR-34, NFR-41 | **Answered (owner 2026-11-30, round 2):** automated checks only in the MVP: dataset completeness (460; 300 + 16 × 10), exactly one correct answer and 4 options per question (NFR-32), word-for-word consistency with the official catalogue (NFR-34), attribution present in README and About and no claim of independent verification (NFR-41). No manual Testcenter check, no spot check, no verification log in the MVP (NFR-33 Future). |
| Q-34 | Code licence | FR-80 requires licensing information in the README. Which licence applies to the source code? | Without a licence, others may not legally reuse the code. Catalogue content must be excluded from it. | MIT for the source code. The README states that BAMF texts and images are not covered by it and are used non-commercially for study purposes. | FR-80, BC-11 | Open |

## B. Topics

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-8 | Topic mapping | BAMF does not assign questions to topics. Who maps the 300 general questions to the three topics, and who reviews it? | "Practice by topic" cannot exist without it. Borderline questions (e.g. history of the Basic Law) need a rule. | The agent drafts the mapping (each question in exactly one topic); the owner reviews it. The app presents topics as its own grouping, not as BAMF's. | FR-7, FR-28, FR-29, NFR-32 | Open |
| Q-9 | Topic names | Which topic names? | Learners see BAMF's names in official material and courses. | (superseded by answer) | FR-7, FR-8, FR-28 | **Answered (owner 2026-11-30):** official BAMF names. German / English: "Leben in der Demokratie" / "Life in a democracy"; "Geschichte und Verantwortung" / "History and responsibility"; "Mensch und Gesellschaft" / "People and society"; "Bundesland" / "Federal state". |

## C. Exam simulation

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-10 | Pass mark | Which pass mark does the result use: 15 of 33 or 17 of 33? | A score of 16 is a pass for one test and a fail for the other. | (superseded by answer) | FR-11, FR-13, FR-48 | **Answered (owner 2026-11-30, round 2):** no target-test choice (FR-11, FR-13 Future). The result shows the score and both thresholds with pass/fail for each: Leben in Deutschland test at least 15, Einbürgerungstest at least 17 (FR-48). |
| Q-11 | Question draw | How are the 33 exam questions picked? | Equal-chance random is simple and close to the real test. Weighting adds logic and tests. | 30 of the general questions and 3 of the 10 Bundesland questions, random with equal chance, no repeats within one exam, no topic balancing. Weighting is Future (FR-76). | FR-37, FR-76 | Open |
| Q-12 | Timer and WCAG 2.2.1 | Realistic fixed 60 minutes versus a pausable or switch-off timer? | Accessibility versus realism. | (superseded by answer) | FR-38, FR-43, FR-44, NFR-23 | **Answered (owner 2026-11-30, round 2):** the 60-minute countdown runs by default. Choosing "without time limit" before starting (FR-44) is the WCAG 2.2.1 measure. Pausing (FR-43) is Future. |
| Q-13 | Time-out | What happens when time runs out? | It defines scoring and the end of the exam. | The exam ends and is scored at once; unanswered questions count as incorrect. | FR-45 | Open |
| Q-14 | Navigation in exam | During the exam, can the learner go back, skip and change answers? | It decides the exam navigation design. | Yes, as in the real paper test: free movement between questions, answers can change until submit, unanswered is allowed; the submit step warns about unanswered questions. | FR-40, FR-41, FR-42 | Open |
| Q-15 | Leaving mid-exam | What happens if the learner leaves during an exam? | Persistence of a running exam is complex. | (superseded by answer) | FR-46, FR-47, FR-81 | **Answered (owner 2026-11-30, round 2):** an unfinished exam is not persisted. Reload or close discards it (FR-81); in-app navigation away asks for confirmation through the abandon flow (FR-47). Resume (FR-46) is Future. |
| Q-16 | Result detail | Besides the score, what does the result show? | "Identify knowledge gaps" suggests more than a number; each extra view costs effort. | Still open: a list of all 33 questions with your answer and the correct one (FR-49). Breakdown by topic stays Future (FR-51). | FR-48, FR-49, FR-51 | **Partly answered (owner 2026-11-30, round 2):** score plus both thresholds (FR-48); results are immediate only, with no persistent exam history (FR-50, FR-58 Future). The per-question list (FR-49) is still the default. |

## D. Practice, mistakes and progress

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-17 | "All questions" | Does "practice all available questions" mean the 310 relevant to the learner (300 general + 10 of their Bundesland), or all 460? | The other states' 150 questions are not in the learner's exam. | 310, as in the BAMF Testcenter. Other Bundesländer are Future (FR-79). | FR-24, FR-79 | Open |
| Q-18 | Order and resume | In practice, which order, and does the app remember where the learner stopped? | Random order and resume rules change behaviour and progress logic. | Still open: catalogue order; answer options in catalogue order; re-entering continues at the first unanswered question. Shuffling is Future (FR-77). | FR-25, FR-26, FR-27, FR-31, FR-77 | **Partly answered (owner 2026-11-30, round 2):** "start from question 1" (FR-27) stays MVP ("inexpensive and useful"). Order and resume are still the defaults. |
| Q-19 | Mistakes list | Which wrong answers go into "review mistakes", and when does a question leave the list? | It defines the whole mistakes mode. | Still open: wrong answers from practice and from scored exams both count. | FR-32, FR-34 | **Partly answered (owner 2026-11-30, round 2):** the mistakes list is derived from question status (latest answer incorrect) and not stored separately (FR-32, FR-59). A question therefore leaves the list after one correct answer (FR-34). |
| Q-20 | Progress and readiness | What do "learning progress" and "exam readiness" mean concretely? | The design pause needs a definition. | Still open: per question, not answered / latest correct / latest incorrect; progress shows these counts for the 310 questions and per topic. | FR-52 to FR-56 | **Partly answered (owner 2026-11-30, round 2):** basic progress tracking is enough; the exam-readiness view (FR-57) is Future. The status definition is still the default. |

## E. Data on the device

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-21 | Device-only storage | Without accounts, progress lives in the browser only. Accept the loss when browser data is cleared? Export/import? | It sets expectations and the privacy story. | Still open: accept it, explain it in settings and the README (FR-60), offer "delete all my data" (FR-61). Export/import is Future (FR-67). | FR-59, FR-60, FR-61, FR-62, FR-67 | **Partly answered (owner 2026-11-30, round 2):** only per-question status and preferences (Bundesland, app language) are stored (FR-59); basic in-memory fallback with a warning (FR-62). |
| Q-22 | Bundesland change | If the learner moves or picks the wrong Bundesland, what happens to progress? | It decides whether progress is lost and what views count. | General-question progress is kept. Each Bundesland's progress is kept separately. Views, mistakes and exams use the general questions plus the current Bundesland only. | FR-12, FR-56 | Open |

## F. Languages

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-23 | Language set and review | MVP app languages are German, English and Russian. Klar also ships Ukrainian strings: in or out? Who reviews the English and Russian copy (including the Russian topic names)? | Each language needs full translation and native review; Ukrainian speakers are a large learner group. | Ukrainian is Future (FR-75). The agent drafts English and Russian. The owner arranges a native-speaker review of the Russian copy before MVP sign-off; the owner reviews English. | FR-14, FR-28, FR-75, NFR-26, NFR-28 | Open |
| Q-24 | Choosing the language | Which language does a first-time visitor see, and does the language show in the URL? | URL locales add routing work. | (superseded by answer) | FR-14, FR-15 | **Answered (owner 2026-11-30, round 2):** German by default; manual switch, stored on the device; no language in the URL. Browser-language detection (FR-15) is Future. |

## G. Legal, privacy and hosting

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-25 | Legal pages | Impressum and privacy policy for a public German website? | Required only for a public site. | (superseded by answer) | FR-64, FR-65, FR-66, FR-80, BC-3 | **Answered (owner 2026-11-30):** deferred to the public-deployment milestone, subject to legal review (FR-64, FR-65 Future). The in-app non-affiliation note stays MVP (FR-66, now in the About section). README attribution, licensing and disclaimer are MVP (FR-80). |
| Q-26 | Analytics and cookies | Any analytics, error tracking or cookies? | Tracking needs consent and changes the privacy story. | (superseded by answer) | NFR-3, NFR-35 | **Answered (owner 2026-11-30):** privacy by design: no analytics, no tracking, no cookies; device-only storage; delete-all-data. |
| Q-27 | Hosting and domain | Hosting provider, domain, first deploy? | Deploy needs the owner's approval. | (superseded by answer) | TC-6, BC-3, BC-4, BC-10 | **Answered (owner 2026-11-30):** no hosting in the MVP; it runs locally from source (BC-10). Hosting (TC-6) is decided at the public-deployment milestone. |
| Q-28 | Offline use | Learners may be on the move with a weak connection. Should the MVP work offline or be installable (PWA)? | Offline support adds a service worker, caching and update handling, and mainly pays off once the app is deployed. | Not in the MVP. Future (FR-68). | FR-68, NFR-14 | Open |

## H. Non-functional budgets

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-29 | Performance | Which performance targets? | They become release checks. | (superseded by answer) | NFR-7 to NFR-10 | **Answered (owner 2026-11-30, round 2):** one responsiveness baseline: answer feedback and next question each within 1 s on a local production build at 4x CPU throttle, measured by e2e (NFR-7; NFR-8, NFR-9 merged into it and Future). First-load JS per route is measured and recorded, with no threshold (NFR-10). Live budgets stay Future. |
| Q-30 | Browsers and devices | Which browsers and devices are supported? | It sets the test matrix. | (superseded by answer) | NFR-15, NFR-39 | **Answered (owner 2026-11-30, round 2):** MVP matrix is Chromium and WebKit via Playwright (NFR-15). Other browser families are Future, before an external release (NFR-39). |
| Q-31 | Availability | Is there an availability target? | Only meaningful for a deployed app. | (superseded by answer) | NFR-13 | **Answered (owner 2026-11-30):** none in the MVP; NFR-13 moves to the public-deployment milestone. |
| Q-32 | Accessibility testing | How is WCAG 2.2 AA proven? | Automated scans find only part of the issues. | (superseded by answer) | NFR-18 to NFR-22, NFR-40 | **Answered (owner 2026-11-30, round 2):** automated checks in the MVP: axe scan of every screen in de/en/ru, keyboard flows in e2e, page and content language checks (NFR-18, NFR-19, NFR-22). Manual real-device screen-reader testing (VoiceOver, TalkBack) is Future, before an external release (NFR-40). |

## I. Delivery

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-33 | Timeline and cut order | "Short development timeline": is there a target date? If time runs short, what goes first? | It decides what we cut without asking again. | No fixed date. The round-2 deferrals already took the earlier cut candidates (FR-46, FR-57; FR-27 stays MVP by owner decision). Make no further pre-agreed cuts; ask the owner again if the plan (Phase 3) shows the scope does not fit. | BC-2 | Open (default updated after round 2) |
