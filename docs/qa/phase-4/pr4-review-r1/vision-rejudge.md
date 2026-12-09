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

## Re-judge after the PD-16 `package.json` change (2026-12-08)

Wiring `test:gates` changed `package.json`, which is part of the implementation digest. A third fresh `vision-judge`
looked at the same 8 byte-identical frames (hashes unchanged) and judged more strictly than the two judges before it:

- All 8 frames are settled and readable, with no clipping, overlap or overflow, and NFR-16 is met at each sampled
  width (320, 375 and 1440 px; German, plus Russian at 375 px).
- **NFR-20 is not earned from these frames.** They show only the 320 px no-clip part, for German. They do not show
  200% zoom, WCAG text-spacing overrides, exam content or Russian at 320 px.
- **NFR-30 is not earned from these frames.** The Russian labels in the frames are shorter than the German ones, so
  the +40% Russian case is never shown.

Binding at digest `1581808dbe31a045bf7e3b20e6685fd158efe53565183ea3979531576ec4abc7`: all 8 frames evidence NFR-16
only. The earlier NFR-20 and NFR-30 bindings above are superseded and filed as correction COR-8. `check:vision` now
reports NOT-EARNED for NFR-20 and NFR-30 in slice 2, until the owner decides on scheduling (see the NFR-7 amendment
proposal).

Judge findings for the owner, not fixed:

- The mobile "DE"/"RU" control does not look tappable.
- Cyrillic headings fall back to a different font weight in Chromium than in WebKit.
- The bottom-nav labels sit 6–10 px from the viewport edges.
- The desktop language-button icon reads as a tray, not a globe.

## Re-judges during the NFR-26/27/31 work (2026-12-09)

All 24 slice 2 frames (8 shell, 16 layout) were judged by fresh `vision-judge` agents after each code change:

1. Code at `355cc67` (frames byte-identical to the bound ones): 16 met, 8 not met. The "L" logo badge squashed into a
   pill when the brand wrapped (6 NFR-30 frames), and Russian "Настройки" broke as "Настройк / и" under text spacing
   (2 NFR-20 frames). An earlier judge had passed the same bytes and listed both only as defects.
   RED `2130d31` (measured: square badge, no single-letter word fragment), GREEN `1339abc` (`shrink-0` badges,
   `hyphenate-limit-chars` 8_4_2, soft hyphen "Настрой-ки", because Chromium has no Russian hyphenation dictionary).
2. Code at `1339abc`: 24 met, but 1 frame not readable. Chromium hyphenated the typed command as "content:in-gest".
   RED check in `e2e/slice2-layout-evidence.ts` (commit after `1339abc`), GREEN `792bf44` (commands rendered as `<code>` with
   `hyphens: none`).
3. Code at `792bf44`: **24 of 24 met and readable**. Bound at implementation digest `68e8e795feaff3f332ae0f108c02df292bc6947d7cf2a2d3aad43c281f4ea23e`.

Polish the last judge listed (not requirement failures, not fixed): Chromium renders Cyrillic headings condensed
(font fallback); the 2-letter tail "Настрой-/ки" sits close to "Прогресс" at 320 px; the full stop touches the command
`content:ingest.`; the setup description column is narrow at 320 px.

## Re-judge at ab1968b (TabBar syllable break hints)

After the Linux CI fix (soft hyphens at render time, `lib/app-shell/hyphenation.ts`), all 24 frames were recaptured
(8 shell frames via `npm run vision:capture`; 16 layout frames from the e2e runs, 2 changed bytes) and judged by a
fresh vision-judge: 24/24 met and readable, no wrong-moment frames. Breaks seen fall on syllables (Einstellun-gen,
Настрой-ки, содер-жимого); the command never gets an inserted hyphen. Cosmetic notes, not requirement failures:
Chromium's condensed Cyrillic heading fallback; the narrow indented setup body column at 320 px.
