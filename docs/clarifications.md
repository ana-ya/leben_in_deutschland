Status: DRAFT, open for Checkpoint 1 (amended 2026-11-30 with the owner's first answers; open questions still need answers or "use defaults")

# Clarifications: Checkpoint 1 batch

> Every open question has a recommended default, so **"use defaults"** is a valid answer for
> everything still **Open**. You can also answer by number ("Q-10: always Einbürgerungstest",
> rest defaults). The defaults are already written into `docs/requirements.md` and marked
> `(Q-n)`. Answers are applied as amendments (BC-6). Only questions that change scope,
> behaviour, effort or risk are listed.
>
> **Owner's first answers (2026-11-30):** 9 questions answered (Q-1, Q-2, Q-3, Q-4, Q-9, Q-25,
> Q-26, Q-27, Q-31). The MVP is now a non-commercial, **locally runnable portfolio project**
> published as source code on GitHub, not a publicly deployed app (BC-10). Legal pages,
> hosting and the live NFRs move to a Future public-deployment milestone (BC-3). 25 questions
> are still open (Q-5 to Q-8, Q-10 to Q-24, Q-28 to Q-30, Q-32 to Q-34).

## A. Content, rights and accuracy

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-1 | Answer key | Who builds the 460-entry answer key, and who verifies it? | The catalogue PDF has no answers. A wrong key teaches wrong facts to people facing a legal exam. | The key is drafted from the third-party answer PDF (lid-einbuergerung.de): 414 entries by automated matching, 46 by hand. Every entry is verified against the BAMF Online-Testcenter, which stays the authority. A verification log records who checked each entry and when. | FR-3, NFR-33, BC-8, TC-8 | **Answered (owner 2026-11-30):** as the default stated here. |
| Q-2 | Text reuse | BAMF states no reuse terms for the question texts. Ask BAMF, or get a legal view? | Legal risk of publishing. | (superseded by answer) | FR-1, FR-2, BC-3, BC-11 | **Answered (owner 2026-11-30):** texts may be used for the non-commercial study project, with attribution, licensing information and a non-affiliation disclaimer in the README. Rights are re-checked before any public deployment (BC-3). |
| Q-3 | Image questions | 21 questions depend on BAMF-owned images. Use them? | Without images these questions cannot be answered. | (superseded by answer) | FR-4, FR-5 | **Answered (owner 2026-11-30):** the 21 catalogue images are used, with attribution. FR-4 stays MVP; FR-5 (leave them out) moves to Future, for the public-deployment milestone only. |
| Q-4 | Dataset in a public repo | Where does the real dataset live? | Committing it to a public repo is a form of publication. | (superseded by answer) | TC-9, NFR-37 | **Answered (owner 2026-11-30):** in the repository, with attribution (FR-80). The source PDFs stay out of git. |
| Q-5 | Explanations | You excluded AI explanations. Should the MVP show any explanation or background text after an answer? Klar's tone principle says "the right answer and a reason". | BAMF has no per-question explanations (only the sample sheet has short background info). Writing 460 explanations is a large content and accuracy job. | No explanations in the MVP. Feedback shows correct/incorrect and the correct option only (FR-19). Explanations are Future (FR-69), source to be decided. | FR-19, FR-69 | Open |
| Q-6 | Catalogue updates | BAMF updates the catalogue (current: Stand 07.05.2025). Who watches for new versions, and what happens to a learner's progress when questions change? | A stale catalogue means wrong exam prep. Changed questions can make stored progress wrong. | The owner checks the BAMF page every 3 months. The MVP shows the Stand (FR-6) and stores it with learner data (FR-63). Carrying progress over to a new version is Future (FR-78); until then, an update resets progress for changed questions only, done as a planned change. | FR-6, FR-63, FR-78, BC-8 | Open |
| Q-7 | Accuracy method | How is content accuracy proven? Should texts stay word for word as in the PDF, typos included? | The input requires verified accuracy but names no method. | (a) Automated dataset check (NFR-32). (b) Local word-for-word comparison against the PDF text (NFR-34); no editorial changes. (c) Online-Testcenter verification of all 460 answers, with a log (NFR-33, per Q-1). (d) A second person spot-checks 10% of the key. | NFR-32, NFR-33, NFR-34 | Open (part (c) fixed by Q-1) |
| Q-34 | Code licence | FR-80 requires licensing information in the README. Which licence applies to the source code? | Without a licence, others may not legally reuse the code. Catalogue content must be excluded from it. | MIT for the source code. The README states that BAMF texts and images are not covered by it and are used non-commercially for study purposes. | FR-80, BC-11 | Open (new 2026-11-30) |

## B. Topics

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-8 | Topic mapping | BAMF does not assign questions to topics. Who maps the 300 general questions to the three topics, and who reviews it? | "Practice by topic" cannot exist without it. Borderline questions (e.g. history of the Basic Law) need a rule. | The agent drafts the mapping (each question in exactly one topic); the owner reviews it. The app presents topics as its own grouping, not as BAMF's. | FR-7, FR-28, FR-29, NFR-32 | Open |
| Q-9 | Topic names | Which topic names? | Learners see BAMF's names in official material and courses. | (superseded by answer) | FR-7, FR-8, FR-28 | **Answered (owner 2026-11-30):** official BAMF names. German / English: "Leben in der Demokratie" / "Life in a democracy"; "Geschichte und Verantwortung" / "History and responsibility"; "Mensch und Gesellschaft" / "People and society"; "Bundesland" / "Federal state". |

## C. Target test and exam simulation

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-10 | Target test | Which pass mark does the result use: 15 of 33 (Leben in Deutschland test) or 17 of 33 (Einbürgerungstest)? | A score of 16 is a pass for one test and a fail for the other. | The learner chooses the target test at setup (FR-11) and can change it (FR-13). Results use that pass mark. | FR-11, FR-13, FR-48, FR-57 | Open |
| Q-11 | Question draw | How are the 33 exam questions picked? | Equal-chance random is simple and close to the real test. Weighting adds logic and tests. | 30 of the general questions and 3 of the 10 Bundesland questions, random with equal chance, no repeats within one exam, no topic balancing. Weighting is Future (FR-76). | FR-37, FR-76 | Open |
| Q-12 | Timer and WCAG 2.2.1 | A "realistic" exam has a fixed 60 minutes. Klar (WCAG 2.2.1) says a timer must be pausable or switched off. Which wins? | This is an accessibility gate versus realism. It changes the exam screens. | Both: the 60-minute countdown runs by default; the learner can pause it (questions hidden while paused) and can choose "without time limit" before starting. Such results are labelled. | FR-38, FR-43, FR-44, NFR-23 | Open |
| Q-13 | Time-out | What happens when time runs out? | It defines scoring and the end of the exam. | The exam ends and is scored at once; unanswered questions count as incorrect. | FR-45 | Open |
| Q-14 | Navigation in exam | During the exam, can the learner go back, skip and change answers? | It decides the exam navigation design. | Yes, as in the real paper test: free movement between questions, answers can change until submit, unanswered is allowed; the submit step warns about unanswered questions. | FR-40, FR-41, FR-42 | Open |
| Q-15 | Leaving mid-exam | What happens if the learner closes the tab or the phone locks during an exam? | On mobile this happens often; losing a half-done exam is frustrating. | The unfinished exam is kept on the device. On return: continue (time stopped while away) or discard. One unfinished exam at a time. The learner can also abandon an exam on purpose (not scored). | FR-46, FR-47 | Open |
| Q-16 | Result detail | Besides the score and pass/fail, what does the result show? | "Identify knowledge gaps" suggests more than a number; each extra view costs effort. | MVP: score, pass mark, pass/fail, and a list of all 33 questions with your answer and the correct one. Breakdown by topic is Future (FR-51). | FR-48, FR-49, FR-51 | Open |

## D. Practice, mistakes and progress

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-17 | "All questions" | Does "practice all available questions" mean the 310 relevant to the learner (300 general + 10 of their Bundesland), or all 460? | The other states' 150 questions are not in the learner's exam. | 310, as in the BAMF Testcenter. Other Bundesländer are Future (FR-79). | FR-24, FR-79 | Open |
| Q-18 | Order and resume | In practice, which order, and does the app remember where the learner stopped? | Random order and resume rules change behaviour and progress logic. | Catalogue order; answer options in catalogue order; re-entering continues at the first unanswered question; "start from question 1" is possible. Shuffling is Future (FR-77). | FR-25, FR-26, FR-27, FR-31, FR-77 | Open |
| Q-19 | Mistakes list | Which wrong answers go into "review mistakes", and when does a question leave the list? | It defines the whole mistakes mode. | Wrong answers from practice and from scored exams both go in. A question leaves the list after one correct answer in any mode. | FR-32, FR-34 | Open |
| Q-20 | Progress and readiness | What do "learning progress" and "exam readiness" mean concretely? | The input names them but gives no measure; the design pause needs a definition. | Per question: not answered / latest correct / latest incorrect. Progress: these counts for the 310 questions and per topic. Readiness: share of the 310 with latest answer correct, plus the last 3 exam results against your pass mark. No predicted pass chance, no streaks. | FR-52 to FR-57 | Open |

## E. Data on the device

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-21 | Device-only storage | Without accounts, progress lives in the browser only. Clearing browser data or changing phone loses it. Accept this? Export/import? | It sets expectations and the privacy story. | Accept it. Store only in the browser, explain it in settings and the README (FR-60), offer "delete all my data" (FR-61). Export/import is Future (FR-67). | FR-59, FR-60, FR-61, FR-67 | Open |
| Q-22 | Bundesland change | If the learner moves or picks the wrong Bundesland, what happens to progress? | It decides whether progress is lost and what views count. | General-question progress is kept. Each Bundesland's progress is kept separately. Views, mistakes and exams use the general questions plus the current Bundesland only. Past exam results keep their Bundesland. | FR-12, FR-56 | Open |

## F. Languages

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-23 | Language set and review | MVP app languages are German, English and Russian. Klar also ships Ukrainian strings: in or out? Who reviews the English and Russian copy (including the Russian topic names)? | Each language needs full translation and native review; Ukrainian speakers are a large learner group. | Ukrainian is Future (FR-75). The agent drafts English and Russian. The owner arranges a native-speaker review of the Russian copy before the MVP sign-off; the owner reviews English. | FR-14, FR-28, FR-75, NFR-26, NFR-28 | Open |
| Q-24 | Choosing the language | Which language does a first-time visitor see, and does the language show in the URL (/en/...)? | URL locales add routing work; they matter mostly for search engines and shared links, which a local MVP does not need. | First visit uses the browser language if it is de/en/ru, else German. The switch is always reachable and is stored on the device. No locale in the URL for the MVP. | FR-14, FR-15 | Open |

## G. Legal, privacy and hosting

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-25 | Legal pages | Impressum and privacy policy for a public German website? | Required only for a public site. | (superseded by answer) | FR-64, FR-65, FR-66, FR-80, BC-3 | **Answered (owner 2026-11-30):** Impressum and privacy policy are deferred to the public-deployment milestone, subject to legal review (FR-64, FR-65 Future). The in-app "not an official BAMF offering" note stays MVP (FR-66, Klar brand rule). New MVP FR-80: attribution, licensing and disclaimer in the README. |
| Q-26 | Analytics and cookies | Any analytics, error tracking or cookies? | Tracking needs consent and changes the privacy story. | (superseded by answer) | NFR-3, NFR-35 | **Answered (owner 2026-11-30):** keep privacy by design: no analytics, no tracking, no cookies; device-only storage; delete-all-data. |
| Q-27 | Hosting and domain | Hosting provider, domain, first deploy? | Deploy needs the owner's approval. | (superseded by answer) | TC-6, BC-3, BC-4, BC-10 | **Answered (owner 2026-11-30):** no hosting in the MVP. The MVP runs locally from source (BC-10). Hosting (TC-6) is decided at the public-deployment milestone. |
| Q-28 | Offline use | Learners may be on the move with a weak connection. Should the MVP work offline or be installable (PWA)? | Offline support adds a service worker, caching and update handling, and mainly pays off once the app is deployed. | Not in the MVP. Future (FR-68). | FR-68, NFR-14 | Open |

## H. Non-functional budgets

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-29 | Performance | The input has no performance targets. Accept these local budgets? | They become release checks. | Measured on the local production build: feedback ≤ 100 ms, next question ≤ 200 ms, result ≤ 500 ms (4x CPU throttle); first-load JS ≤ 200 KB gzip per route. (Live budgets moved to Future with the deployment: NFR-11, NFR-12.) | NFR-7 to NFR-10 | Open (live part deferred by owner 2026-11-30) |
| Q-30 | Browsers and devices | Which browsers and devices are supported? | It sets the test matrix. Older Android phones are likely among learners. | Last 2 major versions of Chrome, Edge, Firefox, Safari, Samsung Internet; iOS 16+, Android 10+; 320–1440 px. Automated tests in Chromium and WebKit; manual smoke test on the others against the local build before release. | NFR-15, NFR-16 | Open |
| Q-31 | Availability | Is there an availability target? | Only meaningful for a deployed app. | (superseded by answer) | NFR-13 | **Answered (owner 2026-11-30, via the no-deployment decision):** no availability target in the MVP; NFR-13 moves to the public-deployment milestone. |
| Q-32 | Accessibility testing | How is WCAG 2.2 AA proven? External audit? | Automated scans find only part of the issues. | Automated axe scan of every screen in de/en/ru in CI (zero violations), keyboard flows in e2e tests, and the Klar manual checklist (VoiceOver iOS, TalkBack Android) on the core flows by the owner against the local build before sign-off. No external audit in the MVP. | NFR-18 to NFR-22 | Open |

## I. Delivery

| Q | Topic | Question | Why it matters | Recommended default | Affects | Status |
|---|---|---|---|---|---|---|
| Q-33 | Timeline and cut order | "Short development timeline": is there a target date? If time runs short, what goes first? | It decides what we cut without asking again. | No fixed date. If time is short, cut in this order: resume of unfinished exam (FR-46), exam-readiness view (FR-57; progress counts stay), restart from question 1 (FR-27). Content work (answer-key verification, topic mapping) is never cut. | BC-2, FR-46, FR-57, FR-27 | Open |
