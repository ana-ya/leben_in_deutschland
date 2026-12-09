## 1. RED evidence first

- [x] 1.1 Add traced unit tests for locale support, message completeness, storage fallback and S0 state mapping.
- [x] 1.2 Add traced Playwright scenarios for S0, shell navigation at phone/desktop widths, language switching,
  `lang` attributes, URL stability, and no third-party requests/cookies on the fixture.
- [x] 1.3 Add the slice-2 build/header/audit and vision-workflow wiring checks; run the applicable commands and record
  the initial RED plus the post-implementation GREEN. Sequencing deviation is recorded in `red-evidence.txt`.

## 2. Klar shell implementation

- [x] 2.1 Port the typed messages, locale helpers, provider and minimal shared primitives using the approved Klar
  reference and token utilities.
- [x] 2.2 Implement the server root loader boundary and S0 missing/incomplete setup screen with reload and README
  instructions.
- [x] 2.3 Implement the responsive shared shell, four destination placeholders, language button/dialog and accessible
  keyboard/focus behavior.
- [x] 2.4 Add security headers, `check:audit`, fixture build/e2e environment wiring, and Chromium/WebKit projects.
- [x] 2.5 Add fixture-only vision capture support and the canonical `.github/workflows/vision.yml` required by PD-6;
  the captured evidence and reviewer verdicts are bound in `docs/qa/vision-report.json`.

## 3. GREEN and review

- [x] 3.1 Run targeted unit, e2e, header, audit, token, traceability and vision checks; fix implementation defects
  without weakening assertions.
- [x] 3.2 Run the focused accessibility/reflow/localization checks and capture the required fixture evidence.
- [x] 3.3 Complete an independent review and record RED/GREEN evidence, then update the change review findings.
- [x] 3.4 Archive slice 2 only after running the full applicable G4 battery, updating `docs/current-state.md`, and
  confirming slice-2 gates plus real smoke/build evidence pass.
  - **Open (PR #4 review, 2026-12-08):** NFR-7, a slice-2 obligation in the approved plan, is NOT-EARNED
    (`docs/qa/phase-4/slice-2-performance-evidence.md`). The slice-2 gates are not complete until the owner decides
    the proposed schedule amendment (`docs/qa/phase-4/nfr7-schedule-amendment-proposal.md`) and it is applied, or
    NFR-7 is measured. The archive above stays as executed; this item is not a waiver.

## 4. PR #4: earn NFR-26, NFR-27 and NFR-31 (owner decision 2026-12-09)

- [x] 4.1 Add the slice 2 requirements carrying NFR-26, NFR-27 (UI catalogues) and NFR-31 to this delta and the
  baseline app-shell spec; commit executed RED evidence (`docs/qa/phase-4/pr4-nfr-26-27-31/red.txt`).
- [x] 4.2 Fix the copy found by the number-word test and grade the copy-tone eval with fresh judges; raise the eval
  baseline with the new `copy-tone` dimension (`docs/qa/phase-4/pr4-nfr-26-27-31/green.txt`).
- [x] 4.3 Bind the new scenario parts in the PD-16 matrix, re-execute and reseal after an independent review
  (`docs/qa/phase-4/pr4-nfr-26-27-31/binding.md`; incremental acceptance PASS, 108 current parts). The earlier premature
  tick is correction COR-9.
