# MVP prototype (reference only)

`index.html` is the clickable prototype, self-contained, with Klar 1.2, React 18 UMD and the synthetic dataset inlined. Open it in a browser. It is the same build as the published prototype artifact.

`src/` holds the prototype sources: `app.jsx` for screens and flows, `i18n.js` for de/en/ru strings, `data.js` for the synthetic questions, `store.js` for localStorage, and `brand.js` for logo data URIs. **This is not product code.** Phase 2 ports the screens to Next.js with the Klar React port (`../src/klar/`) and the component contract (`../reference/index.d.ts`).

All question content is synthetic (FR-88 shape): there is no BAMF or third-party text (TC-9).

`tests/` holds the verification scripts used for the design sign-off:
- `build.mjs` builds the page.
- `matrix.mjs` runs layout and axe checks over 24 states × 6 viewports × 3 languages.
- `behave.mjs` runs 22 behaviour checks, including F-2 (checks 19–22) and F-8.

The scripts hard-code paths from the design workspace (`<design-workspace>/...`). Treat them as executable specifications to re-implement in Playwright inside the product repo, not as scripts to run unchanged.

Prototype-only controls are in Settings › *Nur im Prototyp* and in the exam overview. They load sample progress, block storage, simulate damaged or missing data, and warp the timer. They do not belong in the product.
