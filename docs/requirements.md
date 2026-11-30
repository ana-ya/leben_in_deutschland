Status: DRAFT, pending Checkpoint 1 clarifications

# Requirements: Leben in Deutschland

> Canonical numbered requirements. IDs are assigned once and are **never renumbered**. Later
> changes append new IDs or mark changed rows (BC-6). Rows that depend on an open question name
> it as `(Q-n)` and carry the **recommended default** from `docs/clarifications.md`. "Use
> defaults" at Checkpoint 1 makes them binding as written.
>
> Sources: owner input `docs/input/product-input.md` (2026-11-30); verified source facts
> `docs/input/sources/README.md`; Klar guidelines `design/klar/docs/`; ADR-0001, ADR-0003;
> `docs/workflow-extensions.md`. Narrative: `docs/product-brief.md`.

## 1 How to read this document

- **Phase:** `MVP` = first public release. `Future` = recorded, not built in the MVP.
- **Verification** (closed vocabulary): `local-verifiable` (unit/integration test with
  `@trace <id>`), `e2e` (Playwright flow), `a11y` (axe report plus the Klar manual checklist),
  `vision-verify` (screenshot review), `recording` (demo clip), `eval` (rubric-based review),
  `deploy-gated` (needs a live URL; marked pending live measurement until deployed, never
  silently skipped).
- **UI wording and layout** are not fixed here. After G1 the owner designs the screens (WX-3).
  In Phase 2 the approved designs refine the acceptance criteria of these rows (WX-4). The
  behaviour stays as written here unless a row is amended.
- **Vocabulary:** "learner" = the person preparing. "Bundesland" = the learner's federal state.
  "Relevant questions" = the 300 general questions plus the 10 questions of the chosen
  Bundesland (310 in total). "Target test" = *Leben in Deutschland* test (integration course,
  pass at 15 of 33) or *Einbürgerungstest* (naturalization, pass at 17 of 33).

## 2 Functional Requirements (FR)

### 2.1 Content and catalogue

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-1 | MVP | Content | The app contains all 300 general questions (Teil I) of the BAMF Gesamtfragenkatalog, Stand 07.05.2025, each with its catalogue number, German question text and 4 answer options in catalogue wording and order (Q-2, Q-4, Q-7). | verify: local-verifiable |
| FR-2 | MVP | Content | The app contains all 160 Bundesland questions (Teil II), 10 for each of the 16 Bundesländer, with catalogue number, German text and 4 answer options in catalogue wording and order (Q-2, Q-4, Q-7). | verify: local-verifiable |
| FR-3 | MVP | Content | Every question has exactly one correct answer, taken from the verified answer key built from the BAMF Online-Testcenter (the PDF has no answers) (Q-1, Q-7). | verify: local-verifiable |
| FR-4 | MVP | Content | Each of the 21 image questions shows the catalogue image together with a text alternative based on the catalogue's image description. Default: only if BAMF grants image use; otherwise FR-5 applies (Q-3). | verify: local-verifiable, vision-verify, a11y |
| FR-5 | MVP | Content | If image use is not granted by release, the 21 image questions are left out of every mode (practice, topics, mistakes, exam), and the app says that these questions are not included (Q-3). | verify: local-verifiable, e2e |
| FR-6 | MVP | Content | A sources page states the catalogue version shown (Stand 07.05.2025), names BAMF as the source, and links to the BAMF catalogue page and the Online-Testcenter. | verify: local-verifiable, e2e |
| FR-7 | MVP | Content | Each general question belongs to exactly one of three topics, per the reviewed question-to-topic mapping (Q-8, Q-9). | verify: local-verifiable |
| FR-8 | MVP | Content | Each Bundesland question belongs to the topic "Bundesland questions" of its own Bundesland. | verify: local-verifiable |
| FR-9 | MVP | Content | Exam content (question text, answer options, image text alternatives) is always shown in German and marked `lang="de"`, whatever the app language. It is never translated. | verify: local-verifiable, a11y |

### 2.2 Setup and settings

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-10 | MVP | Setup | On first use, before any practice or exam, the learner chooses their Bundesland from a list of all 16 Bundesländer. | verify: e2e, local-verifiable |
| FR-11 | MVP | Setup | On first use, the learner chooses their target test: *Leben in Deutschland* test (pass at 15 of 33) or *Einbürgerungstest* (pass at 17 of 33) (Q-10). | verify: e2e, local-verifiable |
| FR-12 | MVP | Setup | The learner can change their Bundesland at any time in settings; effects on progress follow FR-56 (Q-22). | verify: e2e, local-verifiable |
| FR-13 | MVP | Setup | The learner can change their target test at any time in settings; later exam results use the new pass mark, earlier results keep theirs. | verify: e2e, local-verifiable |
| FR-14 | MVP | Setup | The learner can switch the app language between German, English and Russian at any time, and the change applies at once without losing progress (Q-23, Q-24). | verify: e2e, local-verifiable |
| FR-15 | MVP | Setup | On the first visit, the app language is the browser's preferred language if it is German, English or Russian, otherwise German (Q-24). | verify: local-verifiable |

### 2.3 Learning mode (shared by all practice modes)

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-16 | MVP | Learning mode | A practice question shows its position in the current set (e.g. "Frage 12 von 310"), its catalogue number, its topic, the German question text, the image if any, and the 4 answer options. | verify: e2e, vision-verify, local-verifiable |
| FR-17 | MVP | Learning mode | The learner selects one option and confirms with a check action ("Antwort prüfen"). | verify: e2e, local-verifiable |
| FR-18 | MVP | Learning mode | Confirming the check without a selected option shows an inline error and does not count as an answer. | verify: e2e, local-verifiable, a11y |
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
| FR-27 | MVP | Practice all | The learner can restart "Practice all questions" from question 1; earlier answers stay in progress until overwritten by new ones (Q-18). | verify: e2e, local-verifiable |

### 2.5 Practice by topic

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-28 | MVP | Topic practice | A topic overview lists four topics with their names and question counts: the three general topics (names per Q-9; owner wording "Politics and democracy", "History and responsibility", "People and society") and "Bundesland questions" for the chosen Bundesland. | verify: e2e, local-verifiable |
| FR-29 | MVP | Topic practice | Choosing a topic starts a practice set containing only that topic's relevant questions, in catalogue order, using the learning mode (2.3). | verify: e2e, local-verifiable |
| FR-30 | MVP | Topic practice | The "Bundesland questions" topic contains exactly the 10 questions of the chosen Bundesland. | verify: local-verifiable |
| FR-31 | MVP | Topic practice | Re-entering a topic continues at its first question not yet answered (Q-18). | verify: local-verifiable |

### 2.6 Review mistakes

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-32 | MVP | Mistakes | A relevant question whose latest answer was incorrect, in practice or in an exam simulation, is in the learner's mistakes list (Q-19). | verify: local-verifiable |
| FR-33 | MVP | Mistakes | "Repeat mistakes" starts a practice set containing only the questions in the mistakes list, using the learning mode (2.3). | verify: e2e, local-verifiable |
| FR-34 | MVP | Mistakes | A question leaves the mistakes list as soon as it is answered correctly in any mode (Q-19). | verify: local-verifiable |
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
| FR-43 | MVP | Exam | The learner can pause the countdown; while paused, the questions are hidden (WCAG 2.2.1) (Q-12). | verify: e2e, local-verifiable, a11y |
| FR-44 | MVP | Exam | Before starting, the learner can choose an exam without time limit; its result is labelled "without time limit" (WCAG 2.2.1) (Q-12). | verify: e2e, local-verifiable |
| FR-45 | MVP | Exam | When the countdown reaches zero, the exam ends and is scored automatically; unanswered questions count as incorrect (Q-13). | verify: local-verifiable, e2e |
| FR-46 | MVP | Exam | An unfinished exam is kept on the device. On return the learner can continue it, with the remaining time as it was when they left, or discard it. Only one unfinished exam exists at a time (Q-15). | verify: e2e, local-verifiable |
| FR-47 | MVP | Exam | The learner can abandon a running exam after confirmation; an abandoned exam is not scored and not added to the exam history. | verify: e2e, local-verifiable |

### 2.8 Exam results

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-48 | MVP | Exam results | The result shows the number of correct answers out of 33, the pass mark of the learner's target test, and whether the simulation is passed (Q-10). | verify: e2e, local-verifiable |
| FR-49 | MVP | Exam results | The result lists all 33 questions with the learner's answer (or "not answered") and the correct answer (Q-16). | verify: e2e, local-verifiable |
| FR-50 | MVP | Exam results | Each completed exam is saved in the exam history with date, score, pass mark, target test, Bundesland, and whether it was timed. | verify: local-verifiable |
| FR-51 | Future | Exam results | The result breaks the score down by topic (Q-16). | verify: local-verifiable |

### 2.9 Learning progress

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-52 | MVP | Progress | For every relevant question the app records its status: not answered yet, latest answer correct, or latest answer incorrect (Q-20). | verify: local-verifiable |
| FR-53 | MVP | Progress | Every checked practice answer and every answer of a scored exam updates the question's status (FR-52). | verify: local-verifiable |
| FR-54 | MVP | Progress | A progress overview shows, for the 310 relevant questions, how many are not answered yet, latest correct and latest incorrect. | verify: e2e, local-verifiable |
| FR-55 | MVP | Progress | The progress overview shows the same three counts for each of the four topics. | verify: e2e, local-verifiable |
| FR-56 | MVP | Progress | After a Bundesland change, progress on general questions is kept, progress on each Bundesland's questions is kept per Bundesland, and all views show only the general questions plus the current Bundesland's questions (Q-22). | verify: local-verifiable, e2e |
| FR-57 | MVP | Progress | An exam-readiness view shows the share of relevant questions whose latest answer is correct and the results of the last 3 exam simulations against the current pass mark. It makes no pass prediction (Q-20). | verify: e2e, local-verifiable |
| FR-58 | MVP | Progress | An exam history lists completed exam simulations, newest first, with the data saved in FR-50. | verify: e2e, local-verifiable |

### 2.10 Device data and privacy

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-59 | MVP | Device data | Progress, mistakes list, exam history, unfinished exam and preferences (Bundesland, target test, app language) are stored only in the learner's browser on this device and restored on the next visit (Q-21). | verify: e2e, local-verifiable |
| FR-60 | MVP | Device data | The app tells the learner, in settings and on the privacy page, that their data stays on this device and browser and is lost if browser data is cleared (Q-21). | verify: e2e, local-verifiable |
| FR-61 | MVP | Device data | The learner can delete all stored progress and preferences after a confirmation step; the app then starts again at setup (FR-10) (Q-21). | verify: e2e, local-verifiable |
| FR-62 | MVP | Device data | If browser storage is unavailable (e.g. blocked or full), the app still works for the current visit and tells the learner that progress will not be saved. | verify: local-verifiable, e2e |
| FR-63 | MVP | Device data | Stored data records the catalogue version it belongs to (Stand 07.05.2025), so a later catalogue change can be detected (Q-6). | verify: local-verifiable |

### 2.11 Information and legal pages

| ID | Phase | Area | Description | Verification |
|---|---|---|---|---|
| FR-64 | MVP | Legal | An Impressum page is reachable from every screen; its content is supplied by the owner (Q-25). | verify: e2e, local-verifiable |
| FR-65 | MVP | Legal | A Datenschutzerklärung (privacy policy) page is reachable from every screen; its content is supplied by the owner and matches the actual data handling (FR-59, NFR-1 to NFR-3) (Q-25, Q-26). | verify: e2e, local-verifiable |
| FR-66 | MVP | Legal | The start screen and the sources page state that the app is not an official BAMF offering and is not affiliated with BAMF (Q-25). | verify: e2e, local-verifiable |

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

## 3 Non-Functional Requirements (NFR)

### 3.1 Privacy and security

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-1 | MVP | Privacy | The app collects no personal data: no account, name, email address or other identifier is requested. | verify: local-verifiable, e2e |
| NFR-2 | MVP | Privacy | Learner data (progress, history, preferences) never leaves the device: no network request carries it. | verify: local-verifiable, e2e |
| NFR-3 | MVP | Privacy | No analytics, tracking, advertising or other third-party requests at runtime, and no cookies; fonts and assets are served from the app's own origin (Q-26). | verify: local-verifiable, e2e |
| NFR-4 | MVP | Security | Responses carry security headers: a Content-Security-Policy limited to the app's own origin, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and framing denied. Checked locally on a production build and again on the live URL. | verify: local-verifiable, deploy-gated |
| NFR-5 | MVP | Security | A release has no known high or critical vulnerability in its production dependencies (`npm audit --omit=dev`). | verify: local-verifiable |
| NFR-6 | MVP | Security | Password policy, session timeout and link expiry are not applicable in the MVP (no accounts, no email). They must be defined as new NFRs before any account feature (FR-74) is planned. | verify: local-verifiable |

### 3.2 Performance

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-7 | MVP | Performance | Feedback appears within 100 ms of the check action, measured locally on a production build with 4x CPU throttling (Q-29). | verify: local-verifiable, e2e |
| NFR-8 | MVP | Performance | Moving to the next question renders within 200 ms, measured as in NFR-7 (Q-29). | verify: local-verifiable, e2e |
| NFR-9 | MVP | Performance | Exam scoring and the result screen appear within 500 ms of submitting, measured as in NFR-7 (Q-29). | verify: local-verifiable, e2e |
| NFR-10 | MVP | Performance | First-load JavaScript is at most 200 KB (gzip) per route, from the production build report (Q-29). | verify: local-verifiable |
| NFR-11 | MVP | Performance | On the live site, Largest Contentful Paint is at most 2.5 s at the 75th percentile on a mobile profile, and the Lighthouse mobile performance score is at least 90 (Q-29). | verify: deploy-gated |
| NFR-12 | MVP | Performance | On the live site, time to first byte is at most 800 ms at the 95th percentile (Q-29). | verify: deploy-gated |

### 3.3 Availability

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-13 | MVP | Availability | Best-effort monthly availability target of 99.5% on the free hosting tier, without paid monitoring; no SLA (Q-31). | verify: deploy-gated |
| NFR-14 | Future | Availability | The learning modes keep working without a network connection (FR-68). | verify: e2e, deploy-gated |

### 3.4 Compatibility

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-15 | MVP | Compatibility | Supported browsers: the last 2 major versions of Chrome, Edge, Firefox, Safari and Samsung Internet; Safari on iOS 16+; Chrome on Android 10+. Automated flows run in Chromium and WebKit; the rest get a manual smoke test before release (Q-30). | verify: e2e, local-verifiable |
| NFR-16 | MVP | Compatibility | Layouts work from 320 px to 1440 px wide (phone, tablet, desktop), in portrait and landscape, with no horizontal scrolling, in all three app languages (Q-30). | verify: e2e, vision-verify |
| NFR-17 | MVP | Compatibility | Every flow works with touch, mouse and keyboard; nothing depends on hover or dragging. | verify: e2e, local-verifiable |

### 3.5 Accessibility

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-18 | MVP | Accessibility | Every screen meets WCAG 2.2 AA; the automated axe scan reports zero violations on every screen in German, English and Russian (Q-32). | verify: a11y, local-verifiable |
| NFR-19 | MVP | Accessibility | All flows are keyboard-operable with visible focus that sticky bars never hide; focus moves as defined in Klar `accessibility.md` (to "Weiter" after a check, to the page heading after navigation). | verify: e2e, a11y, local-verifiable |
| NFR-20 | MVP | Accessibility | At 320 px width and 200% zoom, and with WCAG text-spacing overrides, there is no horizontal scroll and no clipped or truncated exam content. | verify: vision-verify, local-verifiable |
| NFR-21 | MVP | Accessibility | Correct, wrong, selected and unselected states stay distinguishable in greyscale. | verify: vision-verify |
| NFR-22 | MVP | Accessibility | Page language follows the app language and exam content carries `lang="de"`. Before each release, the owner runs the Klar manual screen-reader check (VoiceOver on iOS, TalkBack on Android) on the core flows (Q-32). | verify: a11y, local-verifiable |
| NFR-23 | MVP | Accessibility | Learning modes have no time limit; the exam countdown can be paused or switched off (FR-43, FR-44; WCAG 2.2.1) (Q-12). | verify: local-verifiable, e2e |
| NFR-24 | MVP | Accessibility | With `prefers-reduced-motion`, all transitions are instant; nothing flashes. | verify: local-verifiable |
| NFR-25 | MVP | Accessibility | Every interactive target is at least 48 px, and answer options are at least 56 px tall. | verify: local-verifiable, vision-verify |

### 3.6 Usability

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-26 | MVP | Usability | UI copy follows the Klar voice: plain language at about A2–B1, *du* in German and polite *вы* in Russian, sentence case, verb-first button labels, digits for numbers, no emoji. The automated part (no emoji, digits) is a string test; the rest is a rubric review (Q-23). | verify: eval, local-verifiable |
| NFR-27 | MVP | Usability | Official terms (e.g. *Bundestag*, *Grundgesetz*) and the product name *Leben in Deutschland* are never translated or paraphrased in any app language. | verify: local-verifiable |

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
| NFR-32 | MVP | Content accuracy | An automated dataset check passes: 460 questions; 300 general; 16 × 10 Bundesland; 4 options each; exactly one correct answer each; a topic for every general question; a text alternative for every image question. | verify: local-verifiable |
| NFR-33 | MVP | Content accuracy | All 460 answer-key entries are verified against the Online-Testcenter before publication, and a verification log records who checked each entry and when (Q-1, Q-7). | verify: local-verifiable |
| NFR-34 | MVP | Content accuracy | Question and option texts match the catalogue PDF (Stand 07.05.2025) word for word, checked by a local comparison script against the git-ignored PDF (Q-7). | verify: local-verifiable |

### 3.9 Data and maintainability

| ID | Phase | Category | Description | Verification |
|---|---|---|---|---|
| NFR-35 | MVP | Data | Learner data is kept only on the device, until the learner deletes it (FR-61) or clears browser data; nothing is kept on a server. Host access logs are the only server-side data and are covered in the privacy page (Q-26). | verify: local-verifiable |
| NFR-36 | MVP | Data | Stored data has a schema version; missing, outdated or corrupt stored data never crashes the app; it is reset with a message to the learner. | verify: local-verifiable |
| NFR-37 | MVP | Maintainability | Catalogue content (questions, answer key, topic mapping, image references) lives in versioned data files separate from UI code, so a catalogue update needs no component change. | verify: local-verifiable |

## 4 Constraints

### 4.1 Technical constraints (TC)

| ID | Constraint |
|---|---|
| TC-1 | Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Vitest, Playwright, per ADR-0001. |
| TC-2 | No database, authentication or email service in the MVP: no MVP FR needs Postgres, Better Auth or Resend. Learner data uses browser storage only (FR-59). |
| TC-3 | No server-side processing of learner data. Catalogue content is shipped with the app as static data; there is no runtime connection to BAMF systems. |
| TC-4 | UI uses the approved Klar design system (ADR-0003, `docs/design-system.md`): tokens via Tailwind utilities, components ported per slice, light theme only. Klar's exploratory patterns (streaks, achievements, segmented exam tracker, read-aloud, translation, bookmarks) are not built unless a numbered MVP requirement asks for them. |
| TC-5 | Mobile-first responsive web application from 320 px width, with tablet and desktop support. No native mobile apps. |
| TC-6 | Hosting: Vercel free tier (ADR-0001). The first deploy and every push to the remote need the owner's explicit approval. |
| TC-7 | No paid services or paid infrastructure. |
| TC-8 | Content sources: only the BAMF Gesamtfragenkatalog (Stand 07.05.2025) and the BAMF Online-Testcenter. No third-party question collections or answer keys. |
| TC-9 | The repository is public. The catalogue PDF is not committed. How the real question dataset is stored before reuse is cleared is decided by Q-4 (default: kept out of git; tests and CI use a synthetic fixture with the same schema). |
| TC-10 | Explicitly out of scope (owner input § 4): user registration and authentication; cross-device sync; AI-generated explanations; question and answer translations; read-aloud; advanced gamification, achievements and leaderboards; native mobile apps; payments and subscriptions; administration interface. |
| TC-11 | Fonts are self-hosted through `next/font`; the browser makes no requests to Google Fonts or other font CDNs. |
| TC-12 | Project Factory foundation and quality gates (G0–G8) apply: tests first, `@trace` annotations, OpenSpec specs per capability. |
| TC-13 | App languages are German, English and Russian, all left-to-right. Content language is always German. |

### 4.2 Business constraints (BC)

| ID | Constraint |
|---|---|
| BC-1 | Small MVP: anything not in the owner's MVP list is Future or a question; when in doubt, Future (`docs/workflow-extensions.md`). |
| BC-2 | Short development timeline; no fixed date has been given (Q-33). |
| BC-3 | Publication gate: no public deploy until (a) the answer key is verified (NFR-33), (b) the reuse decision for texts and images is documented (Q-2, Q-3), and (c) the Impressum and privacy content is supplied (Q-25). |
| BC-4 | No push to GitHub and no deploy without the owner's explicit approval for that action. |
| BC-5 | The app must not look official: no federal eagle, federal colours or state symbols combined with the brand (Klar `brand.md`), plus the disclaimer in FR-66. Coats of arms appear only as exam content inside image questions (FR-4). |
| BC-6 | Change control: IDs are never renumbered. Changes append new IDs or mark changed rows. Checkpoint 1 answers are applied as amendments to this document. |
| BC-7 | Phase order: G1, then the design pause (WX-3), then Phase 2. The approved designs refine acceptance criteria (WX-4); this document fixes behaviour, not layout. |
| BC-8 | The owner is accountable for content accuracy and for checking BAMF for new catalogue versions (Q-1, Q-6). |
| BC-9 | Discovery process: these requirements come from the owner's input and the verified source facts; open points are batched in `docs/clarifications.md` for Checkpoint 1. |

## 5 Assumptions & Notes

Each item is an inference, not a stated owner requirement. Checkpoint 1 confirms or corrects it.

- **A-1** "Practice all available questions" means the 310 questions relevant to the learner (as in the Online-Testcenter), not all 460 (FR-24, Q-17).
- **A-2** The owner's four topics map to BAMF's three areas plus the Bundesland questions. BAMF publishes no per-question assignment, so the mapping is the app's own and must be built and reviewed (FR-7, Q-8).
- **A-3** "Immediate answer validation" means: the learner picks an option and checks it, then sees correct/incorrect and the correct option. It does not include explanations (FR-19, Q-5).
- **A-4** "Exam results and scoring" includes the pass mark of the learner's target test, because BAMF uses two different pass marks (FR-48, Q-10).
- **A-5** "Persist progress and preferences between sessions" with no registration means device-local browser storage. Data does not move between devices or browsers (FR-59, TC-10).
- **A-6** "Track exam readiness" is defined as visible facts (share of relevant questions answered correctly, recent exam results against the pass mark), not a predicted pass probability (FR-57, Q-20).
- **A-7** A "realistic" exam simulation conflicts with Klar's rule that a timer can be paused or switched off (WCAG 2.2.1). The default keeps the realistic 60-minute countdown and adds pause and untimed options (FR-43, FR-44, Q-12).
- **A-8** The real test lets candidates move between questions and change answers before handing in, so the simulation does too (FR-40, Q-14).
- **A-9** Impressum and Datenschutzerklärung are legally required for a public website in Germany, so they are in the MVP even though the input does not list them (FR-64, FR-65, Q-25).
- **A-10** "Privacy by design" means no analytics, no cookies and no third-party requests by default (NFR-3, Q-26).
- **A-11** Ukrainian is not an MVP app language, although Klar ships Ukrainian component strings (FR-75, Q-23).
- **A-12** Offline use and installation as an app are not in the input and are Future (FR-68, Q-28).
- **A-13** Klar shows "Politik in der Demokratie"-style category labels; the owner writes "Politics and democracy"; BAMF writes "Leben in der Demokratie". The final names are an open decision (Q-9).
- **A-14** Auth-related NFRs (password policy, session timeout, link expiry) do not apply while there are no accounts (NFR-6).
- **A-15** The 4 answer options keep catalogue order in practice and exam (FR-25). The real test's option order is not documented in the sources.
- **A-16** The catalogue cover notes that the real test wording "can differ slightly". The app shows the catalogue wording and does not claim to match the real test word for word (NFR-34).
- **A-17** BAMF's Testcenter shows short background information only for the sample test sheet, not per catalogue question. So there is no official explanation source for all 460 questions (Q-5).
- **A-18** Text reuse may be possible under § 5 UrhG (official works), but this is not a legal opinion and needs confirmation (Q-2).
- **A-19** The legal pages are German only; the app language does not change them (Q-25).
- **A-20** Non-functional budgets (NFR-7 to NFR-13, NFR-15) are proposed defaults; the input gives no numbers (Q-29 to Q-31).
- **A-21 (tooling note)** Verification tags are parsed by `scripts/check-acceptance-methods.mjs`. In a table cell, it only recognises hyphenated tags (`local-verifiable`, `vision-verify`, `deploy-gated`); `e2e`, `a11y`, `eval` and `recording` are only recognised after a `verification:` keyword. Every MVP row here carries at least one hyphenated tag, so no row is reported untagged. The bare `e2e`/`a11y`/`eval` tags may not yet be joined to mechanisms. This is recorded as a possible framework finding, not patched.
