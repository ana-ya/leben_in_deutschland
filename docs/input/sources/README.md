# Content sources: facts verified during Phase 1 intake

Verified 2026-11-30. These facts constrain the requirements. The source PDFs are **not committed**
(`.gitignore`): the catalogue is publicly downloadable from BAMF (below), and the answer PDF is third-party.
The owner decided on reuse (2026-11-30): see "Owner decisions" at the end.

## BAMF Gesamtfragenkatalog (PDF provided by the owner)

| | |
|---|---|
| Public source | https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile |
| Local file | `docs/input/sources/bamf-gesamtfragenkatalog-2025-05-07.pdf` (git-ignored; re-download from the public source) |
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
- **43 questions depend on images, 100 images in total** (corrected 2026-12-01 by the slice 1 spike,
  `openspec/changes/add-content-foundation/spike-evidence.txt`; COR-4; the Phase 1 figure of 21 questions, "5 in Teil I
  and 1 per state", was wrong):
  - **24 questions show one question image**: 8 in Teil I (G-055, G-070, G-130, G-176, G-181, G-187, G-216, G-235)
    and question 8 of every state in Teil II (`<Land>-08`, 16 questions).
  - **19 questions have four picture answer options** (one image per option, labelled "Bild 1" to "Bild 4"):
    3 in Teil I (G-021, G-209, G-226) and question 1 of every state in Teil II (`<Land>-01`, 16 questions).
  - 24 × 1 + 19 × 4 = 100 images. Every catalogue page also carries one page-header logo, which is not content.
  The PDF carries image descriptions written "from the viewer's perspective" (useful alt text).
- Cover note: wording "can differ slightly from the original questions used" in the real test.

## Answer PDF (third party, provided by the owner)

| | |
|---|---|
| Local file | `docs/input/sources/lid-einbuergerung-fragen-und-antworten-2026-11-02.pdf` (git-ignored) |
| sha256 | `dc464e525cc907a164e19318c6ac1983c4309605e865c7ed8d020b7a8de8a468` |
| Publisher | **lid-einbuergerung.de**, an independent learning site that states it is not a BAMF website. Not an official source. |
| Content | 43 pages, all 460 questions ("Fragen: BAMF-Gesamtfragenkatalog, Stand 07.05.2025"), correct answer in **bold with a tick**; "Antworten geprüft am 02.11.2026 im Online-Testcenter des BAMF". Generated 2026-11-02. |

Feasibility check (2026-11-30): matching every question and option of the official catalogue against this PDF's bold
markings resolved **414 of 460** questions to exactly one marked answer, with 0 multiple-bold conflicts. 46 failed to match
automatically (wording, hyphenation or image options) and need manual resolution. Answer positions are spread
(A 85, B 133, C 102, D 94 of the 414). Role: **drafting source for the answer key only.** The BAMF Online-Testcenter
stays authoritative (owner input § 6); every entry is verified there before use.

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
4. **Reuse rights**: images are explicitly BAMF-owned (43 questions, 100 images; corrected 2026-12-01, see the
   spike evidence above); text reuse terms are unstated. This needs a decision before publication.
5. Catalogue **versioning**: BAMF updates the catalogue (Stand 07.05.2025). The app must state which version it shows.

## Owner decisions on reuse (2026-11-30)

- The project is **non-commercial**, for **study purposes**, and the MVP is a **locally runnable portfolio project hosted
  as source code on GitHub, not a publicly deployed application**.
- The question texts, answer key and catalogue images may be used in the project, with **content attribution,
  licensing information and a BAMF non-affiliation disclaimer in the README**.
- Impressum and privacy policy are deferred to a future public-deployment milestone, subject to legal review.
- Note recorded for that milestone: a public GitHub repository still redistributes whatever it contains. BAMF states
  exclusive rights to its uncredited images and gives no reuse terms for the texts. Re-check rights before any public
  deployment and before widening distribution.
