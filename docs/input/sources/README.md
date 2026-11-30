# Content sources: facts verified during Phase 1 intake

Verified 2026-11-30. These facts constrain the requirements. The PDF itself is **not committed**
(`.gitignore`) until permitted reuse is confirmed, because this repository is public.

## BAMF Gesamtfragenkatalog (PDF provided by the owner)

| | |
|---|---|
| Local file | `docs/input/sources/bamf-gesamtfragenkatalog-2025-05-07.pdf` (git-ignored) |
| sha256 | `edd3ed5e56a35241b6cc61aa0630482dc9e64498db508a7d6892ccee2ec707a9` |
| Title / author | "Gesamtfragenkatalog zum Test „Leben in Deutschland" und zum „Einbürgerungstest"", Bundesamt für Migration und Flüchtlinge |
| Version | **Stand: 07.05.2025** (cover page); BAMF download page lists it as "Datum: 26.05.2025", described as "barrierefrei" |
| Size | 191 pages |

Structure, from text extraction of every page:

- **Teil I, Allgemeine Fragen: 300 questions** (Aufgabe 1–300).
- **Teil II, Bundesland questions: 16 states × 10 = 160 questions** (Aufgabe 1–10 per state).
- **Total 460 questions, 4 answer options each.** All present; Aufgabe 248 is only split by the PDF text layer.
- **No correct answers in the PDF.** All 1,840 options use the same checkbox glyph; nothing marks the solution.
- **No topic labels per question.** The topic areas are not mentioned anywhere in the PDF.
- **21 questions depend on images**: 5 in Teil I and 1 per state in Teil II (the coat-of-arms question).
  The PDF carries image descriptions written "from the viewer's perspective" (useful alt text).
- Cover note: wording "can differ slightly from the original questions used" in the real test.

## BAMF web pages (fetched 2026-11-30)

| Fact | Source |
|---|---|
| The Online-Testcenter offers the catalogue for practice: you pick a Bundesland and get **310 questions** (300 general + 10 for that state), and the **correct answer is shown after each question**. | https://oet.bamf.de/ords/oetut/f?p=534:1 |
| A sample test sheet ("Mustertestbogen") can be filled in online; afterwards the correct answers and short background information are shown. | bamf.de Einbürgerung and Abschlussprüfung pages |
| **Exam format: 33 questions = 30 general + 3 about the learner's Bundesland, 4 options each, 60 minutes.** | bamf.de Einbürgerung page |
| **Pass marks differ:** "Leben in Deutschland" test (integration course): **≥ 15 of 33**; **Einbürgerungstest** (naturalization): **≥ 17 of 33**. | bamf.de Abschlussprüfung and Einbürgerung pages |
| Topic areas named by BAMF: "Leben in der Demokratie", "Geschichte und Verantwortung", "Mensch und Gesellschaft". No per-question assignment found. | bamf.de Einbürgerung page |
| Copyright: images without a credit belong to BAMF with exclusive usage rights; reuse requests go to the BAMF press office. No terms of reuse found for the question texts. Online-Testcenter footer: "Copyright © 2008 Bundesamt für Migration und Flüchtlinge". | bamf.de Impressum (`/DE/Service/Impressum/impressum-node.html`); Online-Testcenter |

## Consequences for scope (inputs to the clarification list)

1. **An answer key must be built and verified** (460 entries) from the Online-Testcenter. It is not in the PDF.
2. **Topic practice needs a question-to-topic mapping** that BAMF does not publish per question. Someone has to create and review it. Note also the naming difference: BAMF says "Leben in der Demokratie", while Klar and the owner's input say "Politik in der Demokratie" / "Politics and democracy".
3. **Two pass marks (15 vs 17 of 33)** depend on which test the learner is preparing for.
4. **Reuse rights**: images are explicitly BAMF-owned (21 questions); text reuse terms are unstated. This needs a decision before publication.
5. Catalogue **versioning**: BAMF updates the catalogue (Stand 07.05.2025). The app must state which version it shows.
