# PR #4 review r1 — fresh vision verdicts (2026-12-08)

Judge: fresh `vision-judge` agent (maker != checker), judging the pixels of the 8 frames captured by
`npm run vision:capture` (synthetic fixture, provenance-checked) at implementation digest
`f75db584916fff98ce9758fad70fa06141ca336d9a715bb769c041fa931dc2c4` (app, lib) and fixture digest
`fbda7d992a5b3fdd8c2ee745d9f1550e497597c218969fa9eed604c7b3edc666`. Screenshot hashes are bound in
`docs/qa/vision-report.json`.

First pass (same day, old frames): NOT MET — the TabBar label "Einstellungen" was clipped at 375 px in both
engines (correction COR-7). Fixed in `bec5c93`; regression test `e2e/tabbar-labels.spec.ts`.

| Frame | Bound requirements | Verdict |
|---|---|---|
| chromium/webkit 320x640 de | NFR-16, NFR-20, NFR-30 | met: all labels visible, "Einstel-lungen" hyphenated, no overflow |
| chromium/webkit 375x760 de | NFR-16, NFR-30 | met: "Einstellungen" on one line inside the cell |
| chromium/webkit 375x760 ru | NFR-16 | met for NFR-16; NFR-30 judged **partial** (Russian labels are shorter than German), so not bound to NFR-30 |
| chromium/webkit 1440x900 de | NFR-16 | met |

Coverage is **sampled**, not continuum. Not visually evidenced: tablet widths, landscape, the English frame,
200% zoom, WCAG text-spacing overrides, Russian at 320 px with strings 40% longer. The +40% case is covered by
the e2e pseudo-locale in `e2e/tabbar-labels.spec.ts` (TabBar only).

Judge's minor finding (not fixed, design question for the owner): the mobile "DE" language control is plain
grey text and does not look clickable; on desktop it is a bordered button.

## Re-judge after 6cedbf4 (2026-12-08)

Unit tests added under `lib/` (e1b4ddc) changed the implementation digest, so a second fresh `vision-judge`
re-judged the same 8 byte-identical frames: PASS for all 8, no blocking defect. Binding at digest
`3fe42f0d85bfe64b86f29b56a06ccb029738fe0cf3f0baf4cfafcbc544852996`: the 320 px frames evidence NFR-16, NFR-20
and NFR-30; the 375 (de and ru) and 1440 frames evidence NFR-16 only (the judge rated their NFR-30 evidence weak,
because no label needed to wrap). The judge noted that "no horizontal scroll" is inferred from symmetric gutters;
`e2e/tabbar-labels.spec.ts` measures scrollWidth directly.
