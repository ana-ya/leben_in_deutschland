# Missing gate candidate: vision-verify

> AUTO-DRAFTED by check-acceptance-methods --mode=existence. A requirement
> declares this acceptance method but no real mechanism exists. Implement the
> mechanism (or obtain a human waiver under docs/qa/waivers/) before Phase 4.

- Method: vision-verify
- Declared by: FR-4, FR-7, FR-82, FR-16, FR-19, FR-80, FR-87, NFR-16, NFR-20, NFR-21, NFR-25, NFR-30, NFR-33, TC-3, BC-12
- Threshold: n/a (default — none parsed from text)
- Reference URL: https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile , https://oet.bamf.de/ords/oetut/f?p=534:1 , https://oet.bamf.de/**
- Breakpoints: TODO (e.g. 1440x900, 390x844)
- Masks: TODO (dynamic regions to exclude)
- Expected mechanism: npm script one of [check:vision] or file matching [scripts/check-vision.*]
- Expected artifact: docs/qa/vision-report.md | docs/qa/vision-report.json
