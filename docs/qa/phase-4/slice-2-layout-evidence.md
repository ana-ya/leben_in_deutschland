# Slice 2 reflow and localization evidence

Captured 2026-12-08 on production Turbopack builds. The shell server loaded
the committed synthetic fixture and emitted the fixture marker. The S0
server used the configured absent-content path and showed the localized
setup heading with no navigation or dataset marker. Capture mode requires
fresh test-owned servers and rejects external URLs or dataset overrides.

- Layout sampling covered the shell and S0 at 320×640, 375×760, 768×1024,
  1024×768, 1440×900 and 740×360 CSS pixels in Chromium and WebKit, for de,
  en, ru and German text expanded by approximately 40% for the pseudo-locale.
- NFR-20 also tested the approved 200% zoom layout model for a 1280×800
  window using a 640×400 CSS viewport at DPR 2, and WCAG line, paragraph,
  letter and word spacing at 320 px. The 320 px tests ran axe in de, en and
  ru with light and dark scheme preferences and found zero violations.
- NFR-30 checked that the extended labels fit without horizontal scrolling,
  clipping or ellipsis. The pseudo text is injected by the test only.
- Two fresh vision judges opened all 16 retained frames individually.
  At 320 px the expanded navigation labels and setup instructions wrapped
  inside their containers. The Russian text and controls stayed legible
  with spacing overrides and under the zoom model. The report binds each
  verdict to the raw frame hash. A repeat capture from fresh production
  servers reproduced all 16 PNGs byte-for-byte.

Validation commands, with `LID_LAYOUT_CAPTURE_DIR` set to a fresh temporary
directory for captures:

```text
CI=1 npx --no-install playwright test --retries=0 --workers=4 --reporter=list
136 passed
CI=1 npm run test:e2e:setup -- --retries=0 --workers=4 --reporter=list
86 passed
node scripts/check-vision.mjs
PASS, 24 entries including the eight earlier NFR-16 frames
```

The 84 focused PD-16 tests and the gate regression suite passed. The
missing-evidence control removes both sets of new captures and confirms
the scoped audit rejects the resulting gaps.

Reproducible checks and capture settings are in
`e2e/slice2-layout-evidence.ts`. Checked hashes and per-frame observations
are in `docs/qa/vision-report.json`. The assertions sample the named
viewports. A future mismatch or a result within one CSS pixel of an edge
calls for a finer viewport sweep around that boundary and at the navigation
breakpoint. The practice and exam screen checks still follow their own
slice schedule.
