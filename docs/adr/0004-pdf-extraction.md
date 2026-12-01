# ADR-0004: Use unpdf (bundled pdf.js) for local-only PDF text, bold and image extraction

- **Status:** Accepted (owner 2026-12-01)
- **Date:** 2026-12-01
- **Deciders:** the project owner (approved 2026-12-01); proposed by the spec-writer for `add-content-foundation`

## Context

`npm run content:ingest` (FR-83) reads two PDFs on the owner's machine:

- the BAMF catalogue (191 pages, Stand 07.05.2025);
- the third-party answer PDF (43 pages). It marks the correct answer in **bold with a tick**.

The tool must:

- extract the question and option text with positions, to segment and match it;
- detect bold, to build the answer key (FR-3, FR-89);
- extract the images of the 21 image questions (FR-4).

It runs locally only, never in CI (FR-88, NFR-34), and needs no network (TC-3). The machines run Node 24; CI runs
Node 22 but never executes the tool. The tool must not bring a high or critical vulnerability into `npm audit`
(NFR-5), because CI audits dev dependencies too.

The registry facts below are from `npm view` on 2026-12-01.

## Decision

We will use **`unpdf` 2.2.3**, pinned exactly, as a **devDependency**.

- `scripts/content/pdf.ts` wraps it and is the only place that imports it.
- Text comes from the pdf.js document proxy: `getTextContent()` gives `str`, a `transform` (the position) and a
  `fontName` for each item.
- Bold comes from the PostScript name of the font object in `page.commonObjs`, for example `…-Bold`, after
  `getOperatorList()`. The tick glyph near the option corroborates it.
- Images come from the `paintImageXObject` operators, with the current transform tracked to get the y position.
  The pixels come from `page.objs`, and `scripts/content/png.ts` encodes them with `node:zlib`. No image
  library is needed.
- Every document is opened with `isEvalSupported: false`. This is defence in depth against the pdf.js font-eval
  class of bugs (CVE-2024-4367). The inputs are also hash-verified first (FR-84).

A local spike (task 1.4) is the **go/no-go**: it must confirm bold detection and one image per image question,
reporting counts only. If it fails, this ADR is amended before the ingestion is built. The documented fallback is
`pdfjs-dist` (the same engine, see below).

## Alternatives considered

| Option | Maintained | Licence | Text + position and font | Images | Node 22/24 | Footprint | Verdict |
|---|---|---|---|---|---|---|---|
| **unpdf 2.2.3** (unjs) | yes: 2.2.1, 2.2.2 and 2.2.3 published in Nov 2026 | MIT | yes, through the bundled pdf.js 6.5 proxy (`getDocumentProxy`) | `extractImages()` helper, plus raw op-list access | yes (bundles the pdf.js 6.5 serverless build) | 3.1 MB unpacked, 0 dependencies; `pdfjs-dist` and `@napi-rs/canvas` are optional peers | **chosen** |
| pdfjs-dist 6.5.438 (Mozilla) | yes, reference implementation | Apache-2.0 | yes, the same API | op-list access; region rendering needs a canvas | `>=22.13.0 \|\| >=24` | 37.6 MB unpacked, plus the optional native `@napi-rs/canvas` | fallback: the same engine, so switching is cheap |
| pdf-parse 2.4.5 | last publish 2025-10 (13 months) | Apache-2.0 | high-level plain text; per-item font data requires dropping to the pdf.js it pins | `getImage()` | `>=20.16 <21 \|\| >=22.3` | 21.3 MB, hard dependencies on `pdfjs-dist` 5.4.296 and the native `@napi-rs/canvas` | rejected: pinned older engine, native binary required, no bold signal at its level |
| pdf-parse 1.x | legacy line (1.1.4) | MIT | plain text only | no | old bundled pdf.js | small | rejected: no positions, fonts or images |

## Consequences

- **Easier:**
  - one small, dependency-free package;
  - the full pdf.js API remains reachable, so no second library is needed for images or bold;
  - `npm audit` gains no transitive dependencies.
- **Harder or accepted:**
  - we depend on unjs keeping its bundled pdf.js current. Mitigation: pin it and review on upgrade, with
    `pdfjs-dist` as a drop-in fallback;
  - bold detection relies on font naming in a third-party PDF we do not control. Mitigations: the tick-glyph
    signal, plus the hand-resolution file (FR-89);
  - region rendering, if image options need it, would add the optional native `@napi-rs/canvas`. That requires
    an amendment to this ADR.
- **Follow-ups:**
  - the spike result is recorded as counts in `openspec/changes/add-content-foundation/spike-evidence.txt`;
  - the owner accepted this ADR on 2026-12-01; any amendment after the spike needs the owner again.
