# information-and-legal Specification

## Purpose

Tell learners and repository visitors honestly where the exam content comes from, which catalogue version the app
contains, and that the app is not an official BAMF offering. This capability owns the in-app About section
(Design: S12), the non-affiliation note on the first-run screen (Design: S1) and the start screen (Design: S2),
the README's attribution, licensing, disclaimer and known-limitations parts (FR-80), and the automated check
that keeps them present and free of any claim that this project verified the answers (BC-5, BC-12). Text
assertions normalise whitespace (design copy may use U+00A0). Out of scope: Impressum and privacy policy (FR-64,
FR-65, Future, BC-3); a separate sources page; FR-63 and NFR-33 (Future); the prototype-only About line
"Dieser Prototyp zeigt synthetische Beispielfragen"; README statements owned elsewhere — the device-data
sentence (see FR-60, owned by onboarding-and-settings) and the setup instructions (see FR-85, owned by
content-ingestion).

## Requirements

### Requirement: About section content

The app SHALL provide an About section (Design: S12) that states the catalogue version "Stand 07.05.2025", names
BAMF as the source, states that the answers come from the third-party compilation by lid-einbuergerung.de and
were not checked by this project, and describes the topics as the project's own AI-assisted grouping (see FR-7,
owned by question-catalogue). It MUST NOT claim that this project verified the answers.

Covers: FR-6, NFR-41

#### Scenario: About shows catalogue version and source (de)

- **GIVEN** the app language is German and a Bundesland is chosen
- **WHEN** the learner opens the About section (Design: S12)
- **THEN** the page heading (`h1`) reads "Über die App"
- **AND** under the term "Fragenkatalog" the text "Gesamtfragenkatalog des Bundesamts für Migration und Flüchtlinge (BAMF), Stand 07.05.2025." is visible

#### Scenario: About attributes the answers to the third-party compilation (de)

- **GIVEN** the app language is German
- **WHEN** the learner opens the About section (Design: S12)
- **THEN** under the term "Antworten" the text "Die richtigen Antworten stammen aus einer Zusammenstellung von lid-einbuergerung.de. Dieses Projekt hat sie nicht selbst geprüft." is visible

#### Scenario: About describes topics as the project's own grouping (de)

- **GIVEN** the app language is German
- **WHEN** the learner opens the About section (Design: S12)
- **THEN** under the term "Themen" the text "Die Zuordnung der Fragen zu den vier Themen ist eine eigene, KI-gestützte Einteilung dieses Projekts, keine offizielle Angabe des BAMF." is visible

#### Scenario: About content in English

- **GIVEN** the app language is English
- **WHEN** the learner opens the About section (Design: S12)
- **THEN** the `h1` reads "About the app"
- **AND** under "Question catalogue" the text "Gesamtfragenkatalog of the Federal Office for Migration and Refugees (BAMF), Stand 07.05.2025." is visible
- **AND** under "Answers" the text "The correct answers come from a compilation by lid-einbuergerung.de. This project has not checked them itself." is visible
- **AND** under "Topics" the text "The grouping of questions into four topics is this project’s own AI-assisted classification, not official BAMF data." is visible

#### Scenario: About content in Russian

- **GIVEN** the app language is Russian
- **WHEN** the learner opens the About section (Design: S12)
- **THEN** the `h1` reads "О приложении"
- **AND** under "Каталог вопросов" the text "Gesamtfragenkatalog Федерального ведомства по делам миграции и беженцев (BAMF), Stand 07.05.2025." is visible
- **AND** under "Ответы" the text "Правильные ответы взяты из подборки сайта lid-einbuergerung.de. Этот проект их сам не проверял." is visible
- **AND** under "Темы" the text "Распределение вопросов по четырём темам сделано этим проектом с помощью ИИ и не является официальными данными BAMF." is visible

### Requirement: About section links to the official sources

The About section (Design: S12) SHALL link, under the heading "Offizielle Quellen" ("Official sources",
"Официальные источники"), to the public BAMF catalogue PDF and to the BAMF Online-Testcenter. Each link MUST open
in a new browsing context with `rel="noopener noreferrer"` and show the external-link icon.

Covers: FR-6

#### Scenario: Catalogue PDF link

- **GIVEN** the About section is open in German (Design: S12)
- **WHEN** the test reads the link labelled "Gesamtfragenkatalog (PDF, BAMF)"
- **THEN** its `href` equals `https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile`
- **AND** it has `target="_blank"`, a `rel` attribute containing both `noopener` and `noreferrer`, and an external-link icon

#### Scenario: Online-Testcenter link

- **GIVEN** the About section is open in German (Design: S12)
- **WHEN** the test reads the link labelled "Online-Testcenter des BAMF" (English "BAMF Online-Testcenter", Russian "Online-Testcenter BAMF")
- **THEN** its `href` equals `https://oet.bamf.de/ords/oetut/f?p=534:1`
- **AND** it has `target="_blank"`, a `rel` attribute containing both `noopener` and `noreferrer`, and an external-link icon

#### Scenario: Opening an external link keeps the app tab and isolates the popup

- **GIVEN** the test intercepts requests to `https://oet.bamf.de/**` and answers them with a local stub page (bamf.de is never contacted)
- **AND** the About section is open
- **WHEN** the learner activates "Online-Testcenter des BAMF"
- **THEN** the browser emits a popup event whose URL is `https://oet.bamf.de/ords/oetut/f?p=534:1`
- **AND** `window.opener` evaluated in the popup is `null`
- **AND** the app's tab still shows the About section with `h1` "Über die App"

### Requirement: About section reachable before and after setup

The About section SHALL be reachable from Settings (Design: S11, row "Über die App") and from the link "Mehr zur
App" in the non-affiliation note on S1 and S2, including before a Bundesland is chosen. Before setup it MUST render
standalone with a "Zurück" button back to S1. Its path MUST NOT contain the app language (tested under "Language
is not part of the URL", see FR-14, owned by app-shell).

Covers: FR-6, FR-66

#### Scenario: About from the first-run screen before setup

- **GIVEN** the device has no stored Bundesland and the dataset is present (S1 shown)
- **WHEN** the learner activates "Mehr zur App" in the non-affiliation note
- **THEN** the About section (S12) with `h1` "Über die App" is shown without tab bar or side navigation
- **AND** activating "Zurück" shows S1 again and no Bundesland is stored

#### Scenario: About from Settings after setup

- **GIVEN** a Bundesland is chosen
- **WHEN** the learner opens Settings (S11) and activates "Über die App"
- **THEN** the About section (S12) with `h1` "Über die App" is shown inside the main shell (shell navigation and focus handling: see FR-14, owned by app-shell)

#### Scenario: About from the start screen note

- **GIVEN** a Bundesland is chosen and the start screen (S2) is shown
- **WHEN** the learner activates "Mehr zur App" in the non-affiliation note
- **THEN** the About section (S12) with `h1` "Über die App" is shown

### Requirement: Non-affiliation notice

The app SHALL state that it is not an official BAMF offering and is not affiliated with BAMF on the first-run
screen (Design: S1), the start screen (Design: S2) and the About section (Design: S12), in the approved copy and
its en/ru translations. On S1 and S2 the notice MUST carry an info icon and a link to S12 ("Mehr zur App").
Accessibility gates for these screens: see NFR-18, owned by app-shell.

Covers: FR-66

#### Scenario: First-run screen shows the notice (§ 5.1 First run)

- **GIVEN** a fresh device with no stored preferences and the dataset present
- **WHEN** the first-run screen (S1) is shown
- **THEN** the same single screen contains the language choice, the Bundesland choice and the text "Diese App ist kein Angebot des BAMF und nicht mit dem BAMF verbunden."
- **AND** the notice contains an info icon and a link "Mehr zur App" whose target is the About section

#### Scenario: Start screen shows the notice

- **GIVEN** a Bundesland is chosen
- **WHEN** the start screen (S2) is shown in each of its states (new learner, in progress, all 310 answered, no mistakes)
- **THEN** the text "Diese App ist kein Angebot des BAMF und nicht mit dem BAMF verbunden." is visible
- **AND** the notice contains an info icon and a link "Mehr zur App" whose target is the About section

#### Scenario: About shows the notice first

- **GIVEN** the About section (S12) is open in German
- **WHEN** the page is rendered
- **THEN** the first content after the `h1` is an info banner containing "Diese App ist kein Angebot des BAMF und nicht mit dem BAMF verbunden. Sie ist ein nicht-kommerzielles Lernprojekt."
- **AND** the banner is not a live region (no `aria-live`, no `role="status"`, no `role="alert"`)

#### Scenario: Notice in English

- **GIVEN** the app language is English
- **WHEN** S1 or S2 is shown
- **THEN** the notice reads "This app is not a BAMF service and is not affiliated with BAMF." and its link reads "About the app"
- **AND** on S12 the banner reads "This app is not a BAMF service and is not affiliated with BAMF. It is a non-commercial study project."

#### Scenario: Notice in Russian

- **GIVEN** the learner switches the app language to Russian on S1
- **WHEN** S1 re-renders
- **THEN** the notice reads "Это приложение не является сервисом BAMF и не связано с BAMF." and its link reads "О приложении"

#### Scenario: Notice link target size

- **GIVEN** S1 or S2 in the light theme
- **WHEN** the notice link's bounding box is measured
- **THEN** it meets the minimum target size (see NFR-25, owned by practice-session)

### Requirement: README attribution, licensing, disclaimer and limitations

The repository README SHALL contain the four parts FR-80 lists, each under a fixed heading with the fixed
statements given in the scenarios: (a) content attribution, (b) licensing, (c) a BAMF non-affiliation disclaimer,
(d) known limitations. Third-party content MUST be stated as not contained in the repository. The README MUST NOT
claim that this project verified the answers.

Covers: FR-80, NFR-41

#### Scenario: (a) Content attribution

- **GIVEN** the committed `README.md`, whose wording was approved by the owner on 2026-12-01 (`docs/qa/phase-3/readme-legal-approved.md`)
- **WHEN** the attribution check reads it (whitespace normalised)
- **THEN** it contains the heading `## Content sources and attribution`
- **AND** it contains "Bundesamt für Migration und Flüchtlinge (BAMF), Stand 07.05.2025" and the URL `https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile`
- **AND** it contains "taken from the third-party compilation by lid-einbuergerung.de" and the compilation's direct source link `https://lid-einbuergerung.de/downloads/leben-in-deutschland-fragen-und-antworten-de.pdf`
- **AND** it contains "which states that it was checked against the BAMF Online-Testcenter on 02.11.2026."
- **AND** it contains the sentence "The answers were not independently verified by this project."
- **AND** it contains "The official reference is the BAMF Online-Testcenter: https://oet.bamf.de/ords/oetut/f?p=534:1"

#### Scenario: (b) Licensing information

- **GIVEN** the committed `README.md`
- **WHEN** the attribution check reads it (whitespace normalised)
- **THEN** it contains the heading `## Licence`
- **AND** it contains "applies to this project's own source code only."
- **AND** it contains "Third-party content is not covered by the MIT licence and is not contained in this repository."
- **AND** it contains "This project does not claim any right to redistribute it."
- **AND** it contains "The intended local, non-commercial study use does not grant any rights to third-party content."

#### Scenario: (c) Non-affiliation disclaimer and official preparation materials

- **GIVEN** the committed `README.md`
- **WHEN** the attribution check reads it (whitespace normalised)
- **THEN** it contains the heading `## Disclaimer`
- **AND** it contains "is not affiliated with or endorsed by BAMF."
- **AND** it contains "Questions, answers and the catalogue version may be outdated or contain errors."
- **AND** it contains "To prepare for the test, use BAMF's official materials" and the URL `https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/OnlineTestcenter/online-testcenter-node.html`

#### Scenario: (d) Known limitations

- **GIVEN** the committed `README.md`
- **WHEN** the attribution check reads it (whitespace normalised)
- **THEN** it contains the heading `## Known limitations`
- **AND** it contains "The English and Russian interface texts are machine-drafted and have not been reviewed by native speakers."
- **AND** it contains "Exam content (questions, answer options and image descriptions) is shown in German only."
- **AND** it contains "Topics are the project's own AI-assisted grouping"
- **AND** it contains "There is no commitment to update it when BAMF publishes a new version."

#### Scenario: README missing a required statement fails

- **GIVEN** a fixture README under the check's test fixture directory with the "(b)" not-contained sentence removed
- **WHEN** the check runs with its root option pointing at that fixture directory
- **THEN** it exits non-zero and names FR-80 (b) and the missing sentence

### Requirement: Automated attribution and no-verification-claim check

The project SHALL provide `npm run check:attribution`, which reads only `README.md` and the de/en/ru message
catalogue entries used by S12 (no running app, no third-party content) and runs locally and in CI. It MUST exit
non-zero, naming file and statement, when an FR-80 or FR-6 statement or link is missing or when an unnegated
verification claim is found. It MUST NOT scan `docs/` or `openspec/` and MUST NOT be a stub.

Covers: NFR-41, FR-6, FR-80

#### Scenario: Check passes on the compliant repository in CI

- **GIVEN** the committed README and message catalogues contain every required statement and no unnegated claim
- **WHEN** `npm run check:attribution` runs in CI with no generated dataset present
- **THEN** it exits 0 and lists each checked statement for README and for About in de, en and ru

#### Scenario: Claim rule definition

- **GIVEN** the check's maintained claim-pattern list, which contains at least "geprüft", "überprüft", "verifiziert" (de), "verified" (en) and "проверен", "проверено", "проверял" (ru)
- **WHEN** a sentence in a scanned file contains a pattern
- **THEN** the sentence is a violation unless a negation governs the matched claim: "nicht" (de), "not" (en) or "не" (ru) occurs at most two words before the claim word in the same clause (e.g. "not independently verified", "nicht selbst geprüft", "не проверял")
- **AND** "not only" / "nicht nur" / "не только" is never a negation, so it does not exempt the sentence

#### Scenario: Required negated statements pass the claim rule

- **GIVEN** the README sentence "The answers were not independently verified by this project." and the About strings "Dieses Projekt hat sie nicht selbst geprüft." and "Этот проект их сам не проверял."
- **WHEN** the check runs
- **THEN** none of these sentences is reported as a violation

#### Scenario: Required third-party attribution sentence passes

- **GIVEN** the approved README sentence "**Answers:** taken from the third-party compilation by lid-einbuergerung.de (https://lid-einbuergerung.de/downloads/leben-in-deutschland-fragen-und-antworten-de.pdf), which states that it was checked against the BAMF Online-Testcenter on 02.11.2026."
- **WHEN** the check runs
- **THEN** the sentence is not reported as a violation: "checked" counts only with the project as its subject (see the next scenario), and here the subject is the third-party compilation

#### Scenario: Project claim with "checked" fails

- **GIVEN** a fixture README under the check's test fixture directory containing "This project checked all answers." and another containing "We checked the answers against the Online-Testcenter."
- **WHEN** the check runs with its root pointed at that directory
- **THEN** both sentences are reported as violations: the claim-pattern list also contains "checked" when its subject is the project ("this project checked", "checked by this project", "we checked", and de "wir haben … geprüft", ru "мы проверили"), unless negated

#### Scenario: "Not only" does not negate a claim

- **GIVEN** a fixture README under the check's test fixture directory containing "We have not only verified all answers but also corrected them."
- **WHEN** the check runs with its root pointed at that directory
- **THEN** the sentence is reported as a violation

#### Scenario: Affirmative claim fails

- **GIVEN** a fixture README under the check's test fixture directory containing "All answers were verified by this project."
- **WHEN** the check runs with its root option pointing at that fixture directory
- **THEN** it exits non-zero and reports the fixture file, the line of the sentence and the reference BC-12

#### Scenario: Missing About link fails

- **GIVEN** a fixture message catalogue in the test fixture directory without the Online-Testcenter link entry for S12
- **WHEN** the check runs against that fixture directory
- **THEN** it exits non-zero and names FR-6 and the missing URL `https://oet.bamf.de/ords/oetut/f?p=534:1`

#### Scenario: Missing README fails

- **GIVEN** a fixture directory with no `README.md`
- **WHEN** the check runs against that fixture directory
- **THEN** it exits non-zero with a message that the README is missing and never reports success

#### Scenario: Fixtures are outside the scanned tree

- **GIVEN** the default invocation `npm run check:attribution` without a root option
- **WHEN** the check resolves its inputs
- **THEN** it reads only the repository `README.md` and the app's message catalogue files, and no file in the test fixture directory, `docs/` or `openspec/`
