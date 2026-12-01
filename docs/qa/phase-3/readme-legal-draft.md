# README legal, attribution and licensing sections: PROPOSED (not approved)

**Status:** proposal for the owner's review (requested 2026-12-01). Nothing is recorded as approved. Once you approve
it, this text goes into `README.md` with slice 8 (`add-information-and-legal`), and the `information-and-legal` README
scenarios are aligned with the exact approved wording.

Based on:

- FR-80 (a)–(d);
- the G1 redistribution condition (third-party content is not in the repository and is generated locally, FR-83 to
  FR-89);
- the owner's reuse decisions in `docs/input/sources/README.md`;
- Q-6 (no maintenance commitment; the catalogue version is shown);
- Q-34 (MIT for own code only).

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
- **Answers:** taken from the third-party compilation by lid-einbuergerung.de, which states that it was checked
  against the BAMF Online-Testcenter on 02.11.2026. The answers were not independently verified by this project.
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
- The content is used locally, non-commercially and for study purposes.

## Disclaimer

This app is not an official offering of the Bundesamt für Migration und Flüchtlinge (BAMF) and is not affiliated with
or endorsed by BAMF. It does not replace the official materials. Questions, answers and the catalogue version may be
outdated or contain errors. For the official questions and answers, use the BAMF Online-Testcenter.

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
