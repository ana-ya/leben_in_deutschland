Status: APPROVED by the owner on 2026-11-30 (G1), with the redistribution condition applied (see docs/qa/phase-1/g1-signoff.md)

# Product brief: Leben in Deutschland

> Narrative companion to `docs/requirements.md` (numbered FR/NFR/TC/BC) and
> `docs/clarifications.md` (questions Q-1 to Q-34, all answered). Source: the owner's input
> `docs/input/product-input.md`, the owner's three rounds of answers of 2026-11-30, and the
> verified source facts and reuse decisions in `docs/input/sources/README.md`. A `(Q-n)`
> reference names the clarification that decided a point.

## 1. Who it is for and why

**Leben in Deutschland** is a free, mobile-first web app that helps immigrants prepare
confidently and independently for two official German tests built from the same BAMF question
catalogue:

- the **"Leben in Deutschland" test**, taken at the end of an integration course (pass: 15 of
  33 correct), and
- the **Einbürgerungstest**, taken for naturalization (pass: 17 of 33 correct).

Both tests have 33 multiple-choice questions (30 general questions and 3 about the
candidate's Bundesland), 4 options each, and 60 minutes. All questions come from a public
catalogue of 460 questions (300 general and 10 for each of the 16 Bundesländer).

**What the MVP is (owner 2026-11-30).** The MVP is a **non-commercial portfolio and study
project**. It is published as source code on GitHub and **runs locally** (`npm run dev`, or
`npm run build` then `npm run start`). It is **not a publicly deployed application**. A public
deployment is a separate, later milestone. It needs a rights re-check, a legal review and an
independent answer verification first (BC-3, BC-10). The owner wants the app accessible, private
by design and free, built fast on the Project Factory engineering foundation, with the approved
**Klar** design system. The owner's principle for the MVP: keep the Project Factory quality gates
as they are, and keep the product-specific obligations those gates enforce small.

## 2. The learners and their situation today

- **Immigrants living in Germany**, preparing for naturalization or finishing an integration
  course.
- **German at about A2–B1.** They can read the German questions slowly. The exam itself is in
  German, so they must learn the German wording, but the surrounding app (navigation, feedback,
  instructions) can be in a language they read easily: German, English or Russian.
- **Mostly on phones**, often on older Android devices, in short sessions and noisy places;
  some also use tablets or desktops.

**How they prepare today.** BAMF offers the catalogue as a public 191-page PDF and an
**Online-Testcenter** where you pick a Bundesland, step through the 310 relevant questions and
see the correct answer after each one. Commercial apps and independent learning sites also exist.

**Their pains:**

1. **Language barrier.** Official tools are German only, including all navigation and help.
2. **No sense of where they stand.** The PDF has no answers. The Testcenter shows the answer
   after each question but does not keep track of what you got wrong.
3. **No focus.** It is hard to practise one area, or to repeat only the questions you got wrong.
4. **No realistic dress rehearsal** of the 33-question, 60-minute format with a score against
   the pass marks.
5. **Privacy and cost.** Many apps want accounts, show ads or track behaviour.

## 3. What the platform must do, end to end

**First visit.** The app opens in German. The learner can switch to English or Russian at any
time from the main screens and the first-run screen, but not during a practice session or a
running exam (owner 2026-11-30, F-3), and the choice is remembered on the device. They choose their **Bundesland**, which sets
the 310 relevant questions. There is no account and no target-test choice. The start screen
says the app is not an official BAMF offering.

**Learning.** From the overview the learner can:

- **Practise all questions:** the 300 general questions plus the 10 of their Bundesland, in
  catalogue order, continuing where they stopped, or restarting from question 1 (Q-17, Q-18).
- **Practise by topic,** using BAMF's official topic names: "Leben in der Demokratie" (Life in a
  democracy), "Geschichte und Verantwortung" (History and responsibility), "Mensch und
  Gesellschaft" (People and society), and "Bundesland" (Federal state).
- **Review mistakes:** every question whose latest answer was wrong. A question drops out as
  soon as it is answered correctly.

Every practice question works the same way: the German question (always in German, never
translated), the catalogue image if it has one, four options, pick one, **check** (the check
button only becomes active once an option is picked), and see at once whether it was right and
which option is correct. There is no time limit while learning.

**Exam simulation.** The learner starts a simulation: 33 random questions (30 general, 3 from
their Bundesland), a 60-minute countdown, no feedback until they hand in. Before starting they
can choose to take it **without a time limit**, which is the accessibility measure for timing
(WCAG 2.2.1). They can move between questions and change answers, as in the real paper test
(Q-14). When time runs out, the exam is scored (Q-13). The result shows the score out of 33 and
**both pass marks**, with pass or fail for each: the Leben in Deutschland test (15) and the
Einbürgerungstest (17). It also lists every question with the learner's answer and the correct
one (Q-16). Wrong answers feed the mistakes list. A running exam is not saved: leaving it inside
the app asks for confirmation, and a reload or closed tab discards it.

**Progress.** A progress screen shows how many of the 310 questions are not yet answered,
answered correctly, or answered wrongly, overall and per topic, plus the size of the mistakes
list. There is no exam history and no separate readiness view in the MVP.

**Across sessions.** The app keeps only two things in the learner's browser: the status of each
question and the preferences (Bundesland, app language). The mistakes list and the progress
counts are worked out from the question status. Settings (and the README) say that data stays
on this device and is lost if browser data is cleared, and the learner can delete it all. If
the browser blocks storage, the app still works for that visit and warns that progress will not
be saved.

## 4. Actors and their goals

| Actor | Goal |
|---|---|
| **Learner** (primary) | Learn the relevant questions, find and close knowledge gaps, rehearse the exam, see their progress, in a language they understand, without an account. |
| **Owner / content steward** | Ship a well-attributed portfolio project. Accept and own the content baseline and its accuracy risk (BC-12). Review the topic assignments that the AI-assisted classification flags as ambiguous (FR-82). No recurring catalogue maintenance (Q-6). Keep costs at zero. Decide later whether to deploy publicly. |
| **Repository visitor** (portfolio reader, developer) | Understand what the project is, where the content comes from and how reliable it is, under which terms it is used, and how to run it locally (README, FR-80). |
| **BAMF** (external, not a user) | Authoritative source of the catalogue, the official reference for correct answers (Online-Testcenter), the pass marks, and the rights to the images. The app is not affiliated with BAMF and must not look official. |
| **lid-einbuergerung.de** (external, third party) | Its answer compilation is the source of the MVP answer key. It states its answers were checked against the Online-Testcenter on 02.11.2026; this project has not checked them independently. |
| **Native-speaker reviewer** (supporting, optional) | Would check the English and Russian UI copy. Desirable, but not an MVP blocker; until then the README states that this copy is machine-drafted (Q-23). |

There is no administrator role and no admin interface (out of scope).

## 5. Key workflows

1. **Set up:** choose Bundesland; optionally switch the app language. Change either later in
   settings. Changing the Bundesland keeps general progress and keeps each Bundesland's
   progress separately (Q-22).
2. **Practise a set:** all questions, one topic, or mistakes. Pick, check, see feedback, next.
   Leave at any time; checked answers are kept.
3. **Simulate the exam:** start (timed or without a time limit), answer 33 questions in any
   order, submit (with a warning about unanswered questions) or time out, then read the score,
   both pass marks and the per-question review. Abandoning asks for confirmation; nothing of an
   abandoned exam is kept.
4. **Check progress:** overall and per-topic counts, mistakes count.
5. **Manage my data:** read where data is stored, delete all data.
6. **Learn about the app:** an in-app **About** section with the catalogue version, the BAMF
   source, the public PDF and Testcenter links, the note that the answers come from a
   third-party compilation, and the "unofficial" note. The repository README has the full
   attribution, licensing and disclaimer.
7. **Run the project (repository visitor):** clone, install, download the two source PDFs into
   the git-ignored source folder, run `npm run content:ingest`, then `npm run dev` or build and
   start, following the README. Without the ingestion step the app shows a setup message.

## 6. MVP and Future boundary

**MVP** is the owner's list, cut down where the owner chose to keep it simple, plus what the
sources, the design system and the owner's answers make necessary:

- Bundesland selection; practice all (310) with restart; practice by four topics; immediate
  validation in learning mode; mistakes review (derived from question status); exam simulation
  (33 questions, 60 minutes, optional untimed mode); immediate result with both pass marks and
  per-question review; basic progress tracking; persistence of question status and preferences.
- Added because the sources require it: the answer key (third-party baseline); a question-to-topic
  mapping; catalogue version and source attribution in an About section; the 100 catalogue
  images (43 image questions, including picture answer options) with text alternatives.
- Added because the design system requires it: the untimed exam option (WCAG 2.2.1 as set by
  Klar); the in-app "not an official BAMF offering" note.
- Added by the owner: README with content attribution, licensing information and BAMF
  non-affiliation disclaimer (FR-80).
- UI in German (default), English and Russian; exam content always German. Light theme,
  mobile-first. Tested in Chromium and WebKit. Automated content and accessibility checks.
  Locally runnable; no deployment.
- Added as the owner's sign-off condition: local content ingestion with input validation, a
  README setup guide, a setup message when the dataset is missing, a commit guard, and a
  synthetic fixture for CI (FR-83 to FR-89). No third-party content in the repository.

**Deferred by the owner in round 2** (Future): target-test choice; browser-language detection;
pausing the exam timer; resuming an unfinished exam; persistent exam history; exam-readiness
view; the strict per-interaction performance budgets (replaced by one 1-second baseline) and the
JS size limit (now measured only); the wider browser matrix; manual screen-reader testing on real
devices; independent answer verification.

**Future: public-deployment milestone** (BC-3): rights re-check and legal review; Impressum and
privacy policy; hosting (Vercel per ADR-0001); independent verification of all 460 answers in the
Online-Testcenter with records; live performance, availability and security-header checks; the
wider browser matrix and manual screen-reader checks; leaving out the image questions if image
rights are refused then.

**Future: product** (recorded as `Future` rows, not built now): export/import of progress;
offline/PWA; explanations; learning-language assistance (translations beside the German);
read-aloud; bookmarks; streaks and achievements; accounts and sync; Ukrainian UI; weighted exam
draws; shuffled order; carrying progress across catalogue versions; practising other
Bundesländer; result breakdown by topic.

**Out of scope** (owner's list): registration and login, cross-device sync, AI explanations,
question and answer translations, read-aloud, advanced gamification and leaderboards, native
apps, payments, admin interface.

Klar shows streaks, medals, a segmented exam tracker, read-aloud, translation and bookmarks as
**exploratory patterns**. They stay Future unless the owner asks for them.

## 7. Content provenance

What the sources show (catalogue structure examined 2026-11-30; the answers themselves were not checked by this project) and what the owner decided:

- **Source:** BAMF Gesamtfragenkatalog, **Stand 07.05.2025**, 460 questions, 4 options each,
  publicly downloadable at
  https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile.
  Neither the PDF nor anything extracted from it is committed (TC-9); see "Local content
  ingestion" below.
- **No answers in the BAMF PDF.** The MVP answer key is taken from a **third-party compilation**
  by lid-einbuergerung.de, which states its answers were checked in the BAMF Online-Testcenter on
  02.11.2026. Automated matching resolved 414 of 460 entries; the other 46 are resolved by hand
  from the same PDF.
- **Accepted risk (owner, BC-12).** The owner accepts this dataset as the MVP content baseline.
  This project does **not** verify the answers independently, and nothing in the app, README or
  docs may claim that it did. The attribution says where the answers come from. Independent
  verification in the Online-Testcenter, with records, is required before any public deployment
  (NFR-33, BC-3). This keeps the owner's original rule ("verified before publication"), because
  the MVP is not published.
- **What is checked in the MVP (automated):** locally, on the generated dataset: 460 questions
  (300 + 16 × 10), 4 options and exactly one correct answer each, and text matching the official
  catalogue word for word (NFR-32, NFR-34), with a committed summary report that contains no
  content text. In CI: the same structural checks on the synthetic fixture, and attribution
  present in the README and About section (NFR-41).
- **No topics in the PDF.** BAMF names three areas but does not assign questions to them. The
  app uses BAMF's names. The mapping is the project's own **AI-assisted classification**: each
  of the 300 general questions gets exactly one topic, each assignment carries a
  confidence/ambiguity flag, and flagged items are listed for the owner's review (FR-7, FR-82,
  Q-8). It is never presented as official BAMF data. The classification runs locally; only the
  result is committed, by question ID, with no question text.
- **43 image questions with 100 images** (corrected 2026-12-01 by the slice 1 spike, COR-4; the
  earlier figure of 21 was wrong). 24 questions show one question image (8 general, plus question
  8 of every Bundesland); in 19 questions the four answer options are pictures, "Bild 1" to
  "Bild 4" (3 general, plus question 1 of every Bundesland). Every image has its own German text
  alternative (FR-4). Uncredited BAMF images belong exclusively to BAMF. The owner decided to use them **locally**, with
  attribution, in this non-commercial study project (FR-4). They are never committed.
- **Reuse basis (owner):** local use only, non-commercial, study purpose; texts, answer key and
  images are used with content attribution, licensing information and a BAMF non-affiliation
  disclaimer in the README (BC-11, FR-80).
- **Owner's sign-off condition: no redistribution without rights.** A public GitHub repository
  redistributes what it contains. Redistribution rights are not established for the BAMF texts,
  the BAMF images or the third-party answer compilation, so none of them goes into the public
  repository (TC-9). Rights must be established before any public deployment (BC-3).
- **Local content ingestion (FR-83 to FR-89).** Anyone running the project downloads the BAMF
  catalogue (public URL) and the third-party answer PDF into a git-ignored folder and runs
  `npm run content:ingest`. The command checks the files' hashes and the catalogue version,
  stops with clear instructions if something is missing or different, and generates questions,
  options, images, text alternatives and the answer key into a git-ignored folder that the app
  reads. The hand resolutions for the unmatched answer entries are kept in a local git-ignored
  file. A commit guard blocks generated content from being committed. Without the dataset, the
  app shows a setup message instead of crashing. CI and automated tests use a synthetic fixture
  with the same structure and no BAMF or third-party text.
- **Versions change.** The app shows which catalogue version it uses (Stand 07.05.2025). There is
  no recurring maintenance commitment for the portfolio project, so the content can fall behind
  a newer BAMF catalogue; the displayed version makes that visible. A version check is part of
  the public-deployment gate (Q-6, BC-3).
- **Licensing (Q-34).** The MIT licence covers this project's own source code only. BAMF texts
  and images and the third-party answer compilation are excluded from it, and their
  redistribution rights must be respected (FR-80).
- **Localization limitation (Q-23).** The English and Russian UI copy is machine-drafted and not
  native-reviewed; the README says so. Exam content stays German.
- **Wording.** The catalogue notes that real test wording can differ slightly. The app shows the
  catalogue wording exactly.

## 8. Principles that shape the product

- **Privacy by design:** no accounts, no personal data, no analytics, no cookies, no third-party
  requests; only question status and preferences are kept, on the device.
- **Accessible:** WCAG 2.2 AA, 320 px and up, never colour alone, exam content marked German
  for screen readers, an untimed exam option. One deliberate owner decision departs from Klar:
  the check button is disabled until an option is picked, instead of an inline error (FR-18).
- **Two languages, kept apart:** the app language (UI) is translated; the learning language
  (exam content) is always German. Help in the learner's language is a separate, Future
  capability.
- **Not official, and honest about content:** the app never borrows federal or state symbols for
  its own brand, says it is not a BAMF offering, and never claims answers were verified by us.
- **Small and free:** default stack, no database, no hosting in the MVP, no paid services.

## 9. Success criteria (from the owner)

A learner can independently select their Bundesland, practise relevant questions, review
mistakes, complete a realistic exam simulation and monitor their progress across sessions. The
app shows content that matches the official catalogue and is attributed honestly, works on
mobile and desktop, and passes the engineering and accessibility quality gates. For the MVP,
"works" means it works when run locally from source, in Chromium and WebKit.

## 10. What happens next

1. **Checkpoint 1 sign-off:** all 34 questions are answered and applied. The owner signs off
   the scope, leading to **G1**.
2. **Design pause (WX-3):** the owner designs the screens and an interactive prototype in
   Claude Design.
3. **Phase 2:** specs bring the approved designs into acceptance criteria (WX-4).
4. Content work happens locally and stays out of git: building the ingestion, resolving the 46
   unmatched answer-key entries from the third-party PDF into the local resolution file, and the
   AI-assisted topic classification, whose ID-only result and review list of flagged items are
   committed (Q-8).
