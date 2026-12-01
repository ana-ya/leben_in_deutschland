# README legal, attribution and licensing sections: APPROVED

**Status:** APPROVED by the owner on 2026-12-01, with three amendments (applied below). The README itself is written in
slice 8 (`add-information-and-legal`) with exactly this text. The `information-and-legal` README scenarios pin its
required sentences.

Owner approval (verbatim):

> Approve the proposed README wording with these amendments:
>
> * Include the direct source link to the third-party answer compilation.
> * Refer learners to authoritative BAMF exam preparation materials.
> * Clarify that intended local, non-commercial study use does not grant rights to third-party content.

Sources of the added links, fetched and verified on 2026-12-01:

- **Answer compilation:** the PDF linked from its own page `https://lid-einbuergerung.de/de/einbuergerungstest-fragen-pdf/`.
  That page states it is an independent offering, not an official BAMF document.
- **BAMF preparation hub:** the bamf.de "Online-Testcenter für den Test 'Leben in Deutschland' und den
  Einbürgerungstest" page. It links the interactive question catalogue, the sample tests (Musterfragebögen) and the
  information sheet.

Based on:

- FR-80 (a)–(d);
- the G1 redistribution condition (FR-83 to FR-89);
- the reuse decisions in `docs/input/sources/README.md`;
- Q-6 and Q-34.

No claim is made that the answers were verified by this project, and none that the project has redistribution rights.

---

## About this project

Leben in Deutschland is a personal educational and engineering portfolio project. It helps learners practise for
the German "Leben in Deutschland" test and the Einbürgerungstest. It is not an official BAMF offering. It runs
locally from source; no public deployment is planned.

## Content sources and attribution

- **Questions, answer options and images:** "Gesamtfragenkatalog zum Test „Leben in Deutschland" und zum
  „Einbürgerungstest"", Bundesamt für Migration und Flüchtlinge (BAMF), Stand 07.05.2025, publicly available at
  https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile
- **Answers:** taken from the third-party compilation by lid-einbuergerung.de
  (https://lid-einbuergerung.de/downloads/leben-in-deutschland-fragen-und-antworten-de.pdf), which states that it was
  checked against the BAMF Online-Testcenter on 02.11.2026. The answers were not independently verified by this project.
  The official reference is the BAMF Online-Testcenter: https://oet.bamf.de/ords/oetut/f?p=534:1
- **Topics:** the grouping of questions into topics is this project's own AI-assisted classification, not a BAMF
  classification.

## Licence

- The MIT licence (see `LICENSE`) applies to this project's own source code only.
- Third-party content is not covered by the MIT licence and is not contained in this repository. That covers the BAMF
  catalogue texts and images, and the lid-einbuergerung.de answer compilation. This project does not claim any right
  to redistribute it.
- To run the app, you download the source documents yourself and generate the dataset locally (see "Content setup").
  Do not commit or redistribute the source documents or the generated content, and respect the rights of their owners.
- The content is used locally, non-commercially and for study purposes. The intended local, non-commercial study use
  does not grant any rights to third-party content.

## Disclaimer

This app is not an official offering of the Bundesamt für Migration und Flüchtlinge (BAMF) and is not affiliated with
or endorsed by BAMF. It does not replace the official materials. Questions, answers and the catalogue version may be
outdated or contain errors. To prepare for the test, use BAMF's official materials: the Online-Testcenter with the
interactive question catalogue and sample tests
(https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/OnlineTestcenter/online-testcenter-node.html).

## Known limitations

- The English and Russian interface texts are machine-drafted and have not been reviewed by native speakers.
- Exam content (questions, answer options and image descriptions) is shown in German only.
- Topics are the project's own AI-assisted grouping, as described above.
- The app shows catalogue Stand 07.05.2025. There is no commitment to update it when BAMF publishes a new version.

---

FR-80 check:

- (a) attribution: Content sources and attribution;
- (b) licensing: Licence;
- (c) non-affiliation: Disclaimer, and the first section;
- (d) limitations: Known limitations.

NFR-41 claim rule: the only verification wording is the negated "not independently verified by this project" and the
third party's own "checked" statement. Both pass the specified rule.
