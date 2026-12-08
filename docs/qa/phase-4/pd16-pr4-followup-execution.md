# PD-16 follow-up execution

The Vitest run started at 21:40:18 CET on 2026-12-08 at commit
`be7ce251e27bef2630aac8628d4c2c84ba30a8f4`. The expanded source seal covers
the app-shell implementation and `app/page.tsx`. Those files and the original
execution roots match the bytes at the retained manual evidence's declared
commit, `cbda7f914f3985272610492d2cbdc0a48d5633f9`. The original manual
transcripts are retained with their actual execution commit.

```text
CONTENT_LOCAL=1 npx vitest run lib/content tests/content lib/app-shell --reporter=json --outputFile=node_modules/.cache/pd16-rerun-vitest.json
Exit 0. 537 passed, 0 failed, 1 pending (inactive placeholder), 45 test files.
Raw report SHA-256 73f8733b50d09835a43734e1b168d43b32137ae5cabe7985f7d846d313ce9569
```

`npm run test:e2e:setup -- --reporter=list` exited 0 with 18 passed.
The checked-in setup test bytes were executed before their milestone commit.
The five new FR-86 cases (wrong option count, missing Bundesland question,
missing answer-key entry, missing image description and missing picture-option
image) each passed in Chromium and WebKit. A production Turbopack build served
the synthetic fixture. Each test first saw the valid shell, then navigated to
the app with its own malformed copy, checked HTTP 200 and confirmed S0 was
visible with the shell navigation absent. The existing reload recovery test
passed in both engines.

Setup list log SHA-256
`065c526f2413aed57260c0728b469cfad0b94890ae960b1f5d80750e7f829687`.
Raw Vitest and Playwright output stays local.
