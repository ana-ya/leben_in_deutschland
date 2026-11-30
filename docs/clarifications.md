Status: DRAFT, open for Checkpoint 1

# Clarifications: Checkpoint 1 batch

> Every question has a recommended default, so **"use defaults"** is a valid answer to the whole
> batch. You can also answer by number ("Q-10: always Einbürgerungstest", rest defaults). The
> defaults are already written into `docs/requirements.md` and marked `(Q-n)`. Answers are
> applied as amendments (BC-6). Only questions that change scope, behaviour, effort or risk
> are listed.

## A. Content, rights and accuracy

| Q | Topic | Question | Why it matters | Recommended default | Affects |
|---|---|---|---|---|---|
| Q-1 | Answer key | Who builds the 460-entry answer key from the Online-Testcenter, and who verifies it? | The PDF has no answers. A wrong key teaches wrong facts to people facing a legal exam. This is the biggest content task in the MVP. | The agent drafts the key by going through the Testcenter (300 general once, plus 10 per Bundesland × 16). The owner verifies all 460 entries against the Testcenter. A verification log records checker and date per entry. No publication before 100% is verified. | FR-3, NFR-33, BC-3, BC-8 |
| Q-2 | Text reuse | BAMF states no reuse terms for the question texts. Will you ask BAMF (press office) for written permission, or get a legal view (e.g. § 5 UrhG, official works) before going public? | Publishing without clear rights is a legal risk for a public site and a public repo. | Send a written request to BAMF now; development continues in parallel; public deploy waits for the answer or a documented legal view (BC-3). Attribute BAMF and the Stand on the sources page in any case (FR-6). | FR-1, FR-2, FR-6, BC-3 |
| Q-3 | Image questions | 21 questions depend on images (5 general + 1 coat-of-arms question per Bundesland). BAMF owns uncredited images exclusively. Ask for permission? What if refused? | Without images these questions cannot be answered. Each Bundesland loses 1 of its 10 questions. | Include the image request in the Q-2 letter. With permission: show images plus text alternatives (FR-4). Without permission by release: leave the 21 questions out of every mode and say so (FR-5). Do not redraw the images ourselves. | FR-4, FR-5, FR-37, NFR-32 |
| Q-4 | Dataset in a public repo | The repo is public. Committing the 460 questions and the key is itself a publication. Where does the real dataset live until rights are clear? | It affects CI, the Vercel build and the legal risk before launch. | Keep the real dataset out of git (git-ignored, like the PDF) until Q-2 is cleared. Tests and CI use a small synthetic fixture with the same schema. Once cleared, commit the dataset with a source note. | TC-9, FR-1, FR-2, NFR-32 |
| Q-5 | Explanations | You excluded AI explanations. Should the MVP show any explanation or background text after an answer? Klar's tone principle says "the right answer and a reason". | BAMF has no per-question explanations (only the sample sheet has short background info). Writing 460 explanations is a large content and accuracy job. | No explanations in the MVP. Feedback shows correct/incorrect and the correct option only (FR-19). Explanations are Future (FR-69), source to be decided. | FR-19, FR-69 |
| Q-6 | Catalogue updates | BAMF updates the catalogue (current: Stand 07.05.2025). Who watches for new versions, and what happens to a learner's progress when questions change? | A stale catalogue means wrong exam prep. Changed questions can make stored progress wrong. | The owner checks the BAMF page every 3 months. The MVP shows the Stand (FR-6) and stores it with learner data (FR-63). Moving progress to a new version is Future (FR-78); until then, an update resets progress for changed questions only, done as a planned change. | FR-6, FR-63, FR-78, BC-8 |
| Q-7 | Accuracy method | How is content accuracy proven before release? Should texts stay word for word as in the PDF, typos included? | The input requires verified accuracy but names no method. | (a) Automated dataset check (NFR-32). (b) Local word-for-word comparison against the PDF text (NFR-34); no editorial changes. (c) 100% manual answer verification with a log (NFR-33). (d) A second person spot-checks 10% of the key. | NFR-32, NFR-33, NFR-34 |

## B. Topics

| Q | Topic | Question | Why it matters | Recommended default | Affects |
|---|---|---|---|---|---|
| Q-8 | Topic mapping | BAMF does not assign questions to topics. Who maps the 300 general questions to the three topics, and who reviews it? | "Practice by topic" cannot exist without it. Borderline questions (e.g. history of the Basic Law) need a rule. | The agent drafts the mapping (each question in exactly one topic); the owner reviews it. The app presents topics as its own grouping, not as BAMF's. | FR-7, FR-28, FR-29, NFR-32 |
| Q-9 | Topic names | Which names? BAMF: "Leben in der Demokratie", "Geschichte und Verantwortung", "Mensch und Gesellschaft". Your input: "Politics and democracy". Klar's category label: "Politik". | Learners see these names in German in BAMF material and courses. | Use BAMF's German names in the German UI; translate them in English and Russian ("Living in a democracy", "History and responsibility", "People and society"). The 4th topic: "Fragen zu [Bundesland]". Klar keeps its category colour and icon. | FR-7, FR-28 |

## C. Target test and exam simulation

| Q | Topic | Question | Why it matters | Recommended default | Affects |
|---|---|---|---|---|---|
| Q-10 | Target test | Which pass mark does the result use: 15 of 33 (Leben in Deutschland test) or 17 of 33 (Einbürgerungstest)? | A score of 16 is a pass for one test and a fail for the other. | The learner chooses the target test at setup (FR-11) and can change it (FR-13). Results use that pass mark. | FR-11, FR-13, FR-48, FR-57 |
| Q-11 | Question draw | How are the 33 exam questions picked? | Equal-chance random is simple and close to the real test. Weighting adds logic and tests. | 30 of the general questions and 3 of the 10 Bundesland questions, random with equal chance, no repeats within one exam, no topic balancing. Weighting is Future (FR-76). | FR-37, FR-76 |
| Q-12 | Timer and WCAG 2.2.1 | A "realistic" exam has a fixed 60 minutes. Klar (WCAG 2.2.1) says a timer must be pausable or switched off. Which wins? | This is an accessibility gate versus realism. It changes the exam screens. | Both: the 60-minute countdown runs by default; the learner can pause it (questions hidden while paused) and can choose "without time limit" before starting. Such results are labelled. | FR-38, FR-43, FR-44, NFR-23 |
| Q-13 | Time-out | What happens when time runs out? | It defines scoring and the end of the exam. | The exam ends and is scored at once; unanswered questions count as incorrect. | FR-45 |
| Q-14 | Navigation in exam | During the exam, can the learner go back, skip and change answers? | It decides the exam navigation design. | Yes, as in the real paper test: free movement between questions, answers can change until submit, unanswered is allowed; the submit step warns about unanswered questions. | FR-40, FR-41, FR-42 |
| Q-15 | Leaving mid-exam | What happens if the learner closes the tab or the phone locks during an exam? | On mobile this happens often; losing a half-done exam is frustrating. | The unfinished exam is kept on the device. On return: continue (time stopped while away) or discard. One unfinished exam at a time. The learner can also abandon an exam on purpose (not scored). | FR-46, FR-47 |
| Q-16 | Result detail | Besides the score and pass/fail, what does the result show? | "Identify knowledge gaps" suggests more than a number; each extra view costs effort. | MVP: score, pass mark, pass/fail, and a list of all 33 questions with your answer and the correct one. Breakdown by topic is Future (FR-51). | FR-48, FR-49, FR-51 |

## D. Practice, mistakes and progress

| Q | Topic | Question | Why it matters | Recommended default | Affects |
|---|---|---|---|---|---|
| Q-17 | "All questions" | Does "practice all available questions" mean the 310 relevant to the learner (300 general + 10 of their Bundesland), or all 460? | The other states' 150 questions are not in the learner's exam. | 310, as in the BAMF Testcenter. Other Bundesländer are Future (FR-79). | FR-24, FR-79 |
| Q-18 | Order and resume | In practice, which order, and does the app remember where the learner stopped? | Random order and resume rules change behaviour and progress logic. | Catalogue order; answer options in catalogue order; re-entering continues at the first unanswered question; "start from question 1" is possible. Shuffling is Future (FR-77). | FR-25, FR-26, FR-27, FR-31, FR-77 |
| Q-19 | Mistakes list | Which wrong answers go into "review mistakes", and when does a question leave the list? | It defines the whole mistakes mode. | Wrong answers from practice and from scored exams both go in. A question leaves the list after one correct answer in any mode. | FR-32, FR-34 |
| Q-20 | Progress and readiness | What do "learning progress" and "exam readiness" mean concretely? | The input names them but gives no measure; the design pause needs a definition. | Per question: not answered / latest correct / latest incorrect. Progress: these counts for the 310 questions and per topic. Readiness: share of the 310 with latest answer correct, plus the last 3 exam results against your pass mark. No predicted pass chance, no streaks. | FR-52 to FR-57 |

## E. Data on the device

| Q | Topic | Question | Why it matters | Recommended default | Affects |
|---|---|---|---|---|---|
| Q-21 | Device-only storage | Without accounts, progress lives in the browser only. Clearing browser data or changing phone loses it. Accept this? Export/import? | It sets expectations and the privacy story. | Accept it. Store only in the browser, explain this clearly (FR-60), offer "delete all my data" (FR-61). Export/import is Future (FR-67). | FR-59, FR-60, FR-61, FR-67 |
| Q-22 | Bundesland change | If the learner moves or picks the wrong Bundesland, what happens to progress? | It decides whether progress is lost and what views count. | General-question progress is kept. Each Bundesland's progress is kept separately. Views, mistakes and exams use the general questions plus the current Bundesland only. Past exam results keep their Bundesland. | FR-12, FR-56 |

## F. Languages

| Q | Topic | Question | Why it matters | Recommended default | Affects |
|---|---|---|---|---|---|
| Q-23 | Language set and review | MVP app languages are German, English and Russian. Klar also ships Ukrainian strings: in or out? Who reviews the English and Russian copy? | Each language needs full translation and native review; Ukrainian speakers are a large learner group. | Ukrainian is Future (FR-75). The agent drafts English and Russian. The owner arranges a native-speaker review of the Russian copy before public release; the owner reviews English. | FR-14, FR-75, NFR-26, NFR-28 |
| Q-24 | Choosing the language | Which language does a first-time visitor see, and does the language show in the URL (/en/...)? | URL locales add routing work; they only matter for search engines and shared links. | First visit uses the browser language if it is de/en/ru, else German. The switch is always reachable and is stored on the device. No locale in the URL for the MVP. | FR-14, FR-15 |

## G. Legal, privacy and hosting

| Q | Topic | Question | Why it matters | Recommended default | Affects |
|---|---|---|---|---|---|
| Q-25 | Legal pages | A public German website needs an Impressum (§ 5 DDG) and a privacy policy (GDPR Art. 13). Who is the provider, and who supplies the texts? | Without them, a public launch is not lawful. They are not in your input. | Both pages are MVP (FR-64, FR-65), in German only, texts supplied by the owner. Plus a visible "not an official BAMF offering" note (FR-66). | FR-64, FR-65, FR-66, BC-3 |
| Q-26 | Analytics and cookies | Any analytics, error tracking or cookies? | Any tracking needs consent banners and changes the privacy policy. | None. No analytics, no error tracking service, no cookies, so no consent banner. Only the host's access logs exist (named in the privacy policy). | NFR-3, NFR-35, FR-65 |
| Q-27 | Hosting and domain | Vercel free tier (Hobby, for non-commercial use) on a vercel.app address, or a custom domain? When is the first deploy? | Domain costs money; Hobby terms forbid commercial use; deploy needs your approval. | Vercel Hobby on a vercel.app address; no custom domain in the MVP. Preview deploys only after your approval; public launch only after the publication gate (BC-3). | TC-6, BC-3, BC-4 |
| Q-28 | Offline use | Learners may be on the move with a weak connection. Should the MVP work offline or be installable (PWA)? | Offline support adds a service worker, caching and update handling. | Not in the MVP. Future (FR-68). The MVP needs a connection to load; answers and progress work locally once loaded. | FR-68, NFR-14 |

## H. Non-functional budgets

| Q | Topic | Question | Why it matters | Recommended default | Affects |
|---|---|---|---|---|---|
| Q-29 | Performance | The input has no performance targets. Accept these? | They become release checks. | Local: feedback ≤ 100 ms, next question ≤ 200 ms, result ≤ 500 ms (4x CPU throttle); first-load JS ≤ 200 KB gzip per route. Live: LCP ≤ 2.5 s (p75, mobile), Lighthouse mobile performance ≥ 90, TTFB ≤ 800 ms (p95), marked pending until deployed. | NFR-7 to NFR-12 |
| Q-30 | Browsers and devices | Which browsers and devices are supported? | It sets the test matrix. Older Android phones are likely among learners. | Last 2 major versions of Chrome, Edge, Firefox, Safari, Samsung Internet; iOS 16+, Android 10+; 320–1440 px. Automated tests in Chromium and WebKit; manual smoke test on the others before release. | NFR-15, NFR-16 |
| Q-31 | Availability | Is there an availability target? | Paid monitoring is out (no paid services). | Best effort 99.5% per month on the free tier, no SLA, no paid monitoring. | NFR-13 |
| Q-32 | Accessibility testing | How is WCAG 2.2 AA proven? External audit? | Automated scans find only part of the issues. | Automated axe scan of every screen in de/en/ru in CI (zero violations), keyboard flows in e2e tests, and the Klar manual checklist (VoiceOver iOS, TalkBack Android) on the core flows by the owner before each release. No external audit in the MVP. | NFR-18 to NFR-22 |

## I. Delivery

| Q | Topic | Question | Why it matters | Recommended default | Affects |
|---|---|---|---|---|---|
| Q-33 | Timeline and cut order | "Short development timeline": is there a target date? If time runs short, what goes first? | It decides what we cut without asking again. | No fixed date. If time is short, cut in this order: resume of unfinished exam (FR-46), exam-readiness view (FR-57; progress counts stay), restart from question 1 (FR-27). Content work (Q-1, Q-8) and the publication gate are never cut. | BC-2, FR-46, FR-57, FR-27 |
