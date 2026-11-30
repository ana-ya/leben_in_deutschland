Status: DRAFT, pending Checkpoint 1 (amended 2026-11-30 with the owner's first answers)

# Product brief: Leben in Deutschland

> Narrative companion to `docs/requirements.md` (numbered FR/NFR/TC/BC) and
> `docs/clarifications.md` (questions Q-1 to Q-34; 9 answered on 2026-11-30, 25 open). Source:
> the owner's input `docs/input/product-input.md`, the owner's answers, and the verified source
> facts and reuse decisions in `docs/input/sources/README.md`. Where this brief states a default
> that depends on an open question, the question is named.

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
deployment is a separate, later milestone that needs a rights re-check and a legal review first
(BC-3, BC-10). The owner wants the app accessible, private by design and free to run, built fast
on the Project Factory engineering foundation, with the approved **Klar** design system.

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
   after each question but does not keep track of what you got wrong or how ready you are.
3. **No focus.** It is hard to practise one area, or to repeat only the questions you got wrong.
4. **No realistic dress rehearsal** of the 33-question, 60-minute format with a score against
   the right pass mark.
5. **Privacy and cost.** Many apps want accounts, show ads or track behaviour.

## 3. What the platform must do, end to end

**First visit.** The learner opens the app. It speaks their browser language if that is German,
English or Russian, and they can switch at any time. They choose their **Bundesland** and their
**target test** (Leben in Deutschland test or Einbürgerungstest). That choice sets the 310
relevant questions and the pass mark (Q-10). No account is needed. The start screen says the app
is not an official BAMF offering.

**Learning.** From the overview the learner can:

- **Practise all questions:** the 300 general questions plus the 10 of their Bundesland, in
  catalogue order, continuing where they stopped (Q-17, Q-18).
- **Practise by topic,** using BAMF's official topic names: "Leben in der Demokratie" (Life in a
  democracy), "Geschichte und Verantwortung" (History and responsibility), "Mensch und
  Gesellschaft" (People and society), and "Bundesland" (Federal state).
- **Review mistakes:** only the questions whose latest answer was wrong, until each is answered
  correctly (Q-19).

Every practice question works the same way: the German question (always in German, never
translated), the catalogue image if it has one, four options, pick one, **check**, and see at
once whether it was right and which option is correct. There is no time limit while learning.

**Exam simulation.** The learner starts a simulation: 33 random questions (30 general, 3 from
their Bundesland), a 60-minute countdown, no feedback until they hand in. They can move between
questions and change answers, as in the real paper test (Q-14). For accessibility the timer can
be paused, or the exam taken without a time limit (Q-12). When time runs out, the exam is scored
(Q-13). The result shows the score out of 33, the pass mark of their target test, pass or not,
and every question with their answer and the correct one (Q-16). Wrong answers feed the mistakes
list.

**Progress.** Progress screens show how many of the 310 questions are not yet answered, answered
correctly, or answered wrongly, overall and per topic, plus the exam history. An exam-readiness
view combines the share of questions answered correctly with the last 3 exam results against the
pass mark (Q-20). It shows facts, not a predicted pass chance.

**Across sessions.** Everything is kept in the learner's browser on their device and restored
next time. Settings (and the README) say that data stays on this device and is lost if browser
data is cleared, and the learner can delete it all (Q-21).

## 4. Actors and their goals

| Actor | Goal |
|---|---|
| **Learner** (primary) | Learn the relevant questions, find and close knowledge gaps, rehearse the exam, know when they are ready, in a language they understand, without an account. |
| **Owner / content steward** | Ship an accurate, well-attributed portfolio project. Verify every answer against the Online-Testcenter. Keep content current with BAMF catalogue versions. Keep costs at zero. Decide later whether to deploy publicly. |
| **Repository visitor** (portfolio reader, developer) | Understand what the project is, where the content comes from, under which terms, and how to run it locally (README, FR-80). |
| **BAMF** (external, not a user) | Authoritative source of the catalogue, the correct answers (Online-Testcenter), the pass marks, and the rights to the images. The app is not affiliated with BAMF and must not look official. |
| **lid-einbuergerung.de** (external, third party) | Its answer PDF is a drafting aid for the answer key only, never an authority. |
| **Native-speaker reviewer** (supporting) | Checks the English and Russian UI copy (Q-23). |

There is no administrator role and no admin interface (out of scope).

## 5. Key workflows

1. **Set up:** choose app language (optional), Bundesland, target test. Change any of them
   later in settings. Changing the Bundesland keeps general progress and keeps each
   Bundesland's progress separately (Q-22).
2. **Practise a set:** all questions, one topic, or mistakes. Pick, check, see feedback, next.
   Leave at any time; checked answers are kept.
3. **Simulate the exam:** start, answer 33 questions in any order, pause if needed, submit
   (with a warning about unanswered questions) or time out, read the result and the per-question
   review. An unfinished exam can be continued later or discarded (Q-15).
4. **Check progress:** overall and per-topic counts, mistakes count, readiness, exam history.
5. **Manage my data:** read where data is stored, delete all data.
6. **Learn about the app:** an in-app sources page with the catalogue version, the public BAMF
   PDF and Testcenter links, and the "unofficial" note. The repository README has the full
   attribution, licensing and disclaimer.
7. **Run the project (repository visitor):** clone, install, `npm run dev` or build and start,
   following the README.

## 6. MVP and Future boundary

**MVP** is the owner's list and nothing more, plus what the source facts, the design system and
the owner's answers make necessary:

- Bundesland selection; practice all (310); practice by four topics; immediate validation in
  learning mode; review and repeat mistakes; exam simulation (33 questions, 60 minutes);
  results and scoring; progress tracking; persistence of progress and preferences.
- Added because the sources require it: target test choice (two pass marks); a verified answer
  key; a question-to-topic mapping; catalogue version and source attribution; the 21 catalogue
  images with text alternatives.
- Added because the design system requires it: timer pause and untimed option (WCAG 2.2.1 as
  set by Klar); in-app "not an official BAMF offering" note.
- Added by the owner (2026-11-30): README with content attribution, licensing information and
  BAMF non-affiliation disclaimer (FR-80).
- UI in German, English and Russian; exam content always German. Light theme, mobile-first.
  Locally runnable; no deployment.

**Future: public-deployment milestone** (only after a rights re-check and a legal review,
BC-3): Impressum and privacy policy pages; hosting (Vercel per ADR-0001); live performance,
availability and security-header checks; leaving out image questions if image rights are
refused then.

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

The app's value depends on correct, current content used on a clear basis. What we know
(verified 2026-11-30) and what the owner decided:

- **Source:** BAMF Gesamtfragenkatalog, **Stand 07.05.2025**, 460 questions, 4 options each,
  publicly downloadable at
  https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile.
  The PDF itself is not committed; the extracted dataset is (TC-9).
- **No answers in the BAMF PDF.** The answer key is **drafted** from a third-party answer PDF by
  lid-einbuergerung.de, whose answers are stated as checked in the Online-Testcenter on
  02.11.2026. Automated matching resolved 414 of 460 entries; 46 are resolved by hand. **Every
  entry is then verified in the BAMF Online-Testcenter**, which stays the authority, and a
  verification log records it (FR-3, NFR-33). The third-party PDF is not committed, and it is
  named only in the README as a drafting aid.
- **No topics in the PDF.** BAMF names three areas but does not assign questions to them. The
  app uses BAMF's names; the mapping is the app's own work, drafted and then reviewed by the
  owner (Q-8, still open).
- **21 image questions** (5 general and 1 coat-of-arms question per Bundesland). Uncredited BAMF
  images belong exclusively to BAMF. The owner decided to use them with attribution in this
  non-commercial study project (FR-4).
- **Reuse basis (owner 2026-11-30):** non-commercial, study purpose; texts, answer key and images
  are used with content attribution, licensing information and a BAMF non-affiliation disclaimer
  in the README (BC-11, FR-80). **Recorded risk:** a public GitHub repository still
  redistributes what it contains. Rights are re-checked before any public deployment or wider
  distribution (BC-3).
- **Versions change.** The app shows which catalogue version it uses, stores it with learner
  data, and the owner checks BAMF for updates (Q-6).
- **Wording.** The catalogue notes that real test wording can differ slightly. The app shows the
  catalogue wording exactly.

## 8. Principles that shape the product

- **Privacy by design:** no accounts, no personal data, no analytics, no cookies, no third-party
  requests; data stays on the device.
- **Accessible:** WCAG 2.2 AA, 320 px and up, never colour alone, exam content marked German
  for screen readers.
- **Two languages, kept apart:** the app language (UI) is translated; the learning language
  (exam content) is always German. Help in the learner's language is a separate, Future
  capability.
- **Not official:** the app never borrows federal or state symbols for its own brand and says
  it is not a BAMF offering, in the app and in the README.
- **Small and free:** default stack, no database, no hosting in the MVP, no paid services.

## 9. Success criteria (from the owner)

A learner can independently select their Bundesland, practise relevant questions, review
mistakes, complete a realistic exam simulation and monitor their progress across sessions. The
app shows accurate content, works on mobile and desktop, and passes the engineering and
accessibility quality gates. For the MVP, "works" means it works when run locally from source.

## 10. What happens next

1. **Checkpoint 1:** the owner answers the 25 open questions in `docs/clarifications.md` (or
   "use defaults") and signs off the scope; answers are applied to `docs/requirements.md` as
   amendments, leading to **G1**.
2. **Design pause (WX-3):** the owner designs the screens and an interactive prototype in
   Claude Design.
3. **Phase 2:** specs bring the approved designs into acceptance criteria (WX-4).
4. Content work can start in parallel: resolving the 46 unmatched answer-key entries,
   Online-Testcenter verification of all 460 (Q-1), and the topic mapping (Q-8).
