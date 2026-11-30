# Product input: Leben in Deutschland

> Raw Phase 1 input from the project owner, given in chat on 2026-11-30. It is reproduced as
> provided and is the source the requirements-analyst works from. Do not edit; amendments go
> into `docs/requirements.md` and the clarification answers.

## 1. Goal

Help immigrants prepare confidently and independently for the Leben in Deutschland test and Einbürgerungstest through structured, accessible and engaging learning.
The application should reduce the language barrier and help learners identify knowledge gaps and track their exam readiness.

## 2. Target users

- Immigrants living in Germany.
- People preparing for naturalization or completing an integration course.
- Learners with limited German proficiency, primarily A2–B1.
- Mobile-first users, with desktop and tablet support.

## 3. Proposed MVP

- Selection of the relevant Bundesland.
- Practice all available questions.
- Practice by topic:
  - Politics and democracy.
  - History and responsibility.
  - People and society.
  - Federal-state-specific questions.
- Immediate answer validation in learning mode.
- Review and repeat incorrectly answered questions.
- Exam simulation with 33 questions and a 60-minute timer.
- Exam results and scoring.
- Learning progress tracking.
- Persist progress and preferences between sessions.

## 4. Proposed out-of-scope functionality

- User registration and authentication.
- Cross-device synchronization.
- AI-generated explanations.
- Question and answer translations.
- Read-aloud functionality.
- Advanced gamification, achievements and leaderboards.
- Native mobile applications.
- Payments and subscriptions.
- Administration interface.

## 5. Languages

The application UI should support German, English, Russian.
Official exam questions and answers remain in German.
UI localization and future learning-language assistance must be treated as separate capabilities.

## 6. Content source

The official BAMF question catalogue and Online-Testcenter should be the authoritative sources.
Question accuracy, correct answers, images, catalogue version and permitted reuse must be verified before publication.

- Online-Testcenter: https://oet.bamf.de/ords/oetut/f?p=534:1
- Catalogue PDF: provided by the owner, filed as `docs/input/sources/bamf-gesamtfragenkatalog-2025-05-07.pdf` (see `docs/input/sources/README.md`)

## 7. Constraints

- Mobile-first responsive web application.
- Approved Klar design system.
- Light theme only for MVP.
- WCAG 2.2 AA accessibility target.
- Privacy by design and minimal personal data collection.
- No unnecessary paid services or infrastructure.
- Short development timeline.
- Existing Project Factory engineering foundation and quality gates.

## 8. Success criteria

A learner can independently select their Bundesland, practice relevant questions, review mistakes, complete a realistic exam simulation and monitor their progress across sessions.
The application provides accurate content, works on mobile and desktop, and satisfies the applicable engineering and accessibility quality gates.

## Owner's instruction for Phase 1

Conduct requirements discovery according to the Project Factory Phase 1 workflow. Challenge the proposed scope, identify ambiguities and dependencies, and ask focused clarification questions before finalizing requirements. Do not start implementation yet.
