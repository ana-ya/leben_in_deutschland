# Slice 2 performance evidence

## NFR-10 — first-load JavaScript

An authorized `npm run build` completed with Next.js 16.4.6 Turbopack on 2026-12-05.
The Turbopack build manifest and page client-reference manifest report one current app
route (`/`) and 469,007 bytes across six first-load chunks. The committed measurement is
`docs/qa/performance-baseline.json`; `tests/performance-baseline.test.mjs` verifies the
baseline record structure and byte accounting; it does not compare the records with the app routes or
the build manifests, so route completeness rests on the build measurement above. No MVP threshold is applied.

## NFR-7 — responsiveness

NFR-7 remains NOT-EARNED. Slice 2 contains no practice-question route or answer-feedback/
`Weiter` interaction, so an e2e measurement of those normative actions cannot be executed
without implementing slice 5 product scope. No synthetic timing is substituted and no
quality requirement is waived.
