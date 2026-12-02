# Add Content Foundation

## Why

Every later slice reads questions, options, answers, images and topics. G1 bars third-party content from the
public repository (FR-83 to FR-89), so the app needs three things before any screen can be built. First, a
local pipeline that builds the real dataset from the owner's source PDFs. Second, a committed synthetic fixture
for CI and tests (FR-88). Third, a single loader through which all content is read (NFR-37). The data rules of
the catalogue (FR-1 to FR-4, FR-7, FR-8, FR-82) and the structural and word-for-word checks (NFR-32, NFR-34) are
needed now, so that "complete" and "incomplete" have one definition. Slice 2 uses that definition for S0
(FR-86, T-3).

## What Changes

- **Dataset schema:** zod in `lib/content/schema.ts`, the source of truth. JSON Schema copies are generated into
  `content/schema/` and drift-checked. Each of the 4 options is an object `{text, image?}`, and a question may
  carry `image?`, so an image sits on the question or on each option (FR-4 as amended, S1-5/S1-6). Topic keys:
  `politik`, `geschichte`, `gesellschaft` (S1-9).
- **Synthetic fixture:** `content/fixture/`, produced by a deterministic generator. It has 300 general questions,
  16 × 10 Bundesland questions and 43 image questions mirroring the real structure: 24 with one question image
  and 19 with four picture options, 100 project-owned PNGs. All text matches the T-2 pattern.
  The fixture carries its own synthetic topic mapping and review file, so CI does not depend on the real
  classification (owner 2026-12-01).
- **Loader:** `lib/content/loader.ts`, the only reader of `CONTENT_DIR` (default `content/generated`). It returns
  `ok | missing | incomplete` and never throws on bad content.
- **Structural validation:** `lib/content/validate.ts` (NFR-32). It defines "incomplete" for the loader and for
  `content:check`.
- **`npm run content:ingest`** (local only), in this order:
  1. source hash and "Stand 07.05.2025" checks (FR-84);
  2. PDF text, bold and per-XObject image extraction (ADR-0004, accepted by the owner on 2026-12-01: `unpdf`
     2.2.3; amended and re-approved after the spike, S1-7: `fontExtraProperties: true`, header logo excluded,
     no canvas);
  3. answer matching: exactly one option equal after normalisation, or the deterministic numeric-answer rule
     (S1-14); everything else goes to hand resolution;
  4. hand resolutions from `content/local/answer-resolutions.json` (FR-89): answer-key entries and the image
     text alternatives not taken from the catalogue;
  5. an atomic write to `content/generated/` (FR-83).
- **`npm run content:check`:** the structural checks, plus the local-only word-for-word comparison (NFR-34). It
  writes the counts-only report `docs/qa/content-check-report.md`.
- **Topic files:** the committed ID-only `content/topic-mapping.json` and `content/topic-review.md`, with their
  consistency and decision checks (FR-7, FR-8, FR-82). `npm run content:check` validates them locally. They must
  be complete, with every flagged entry decided, before the slice is archived (owner 2026-12-01). The local classification procedure is documented in
  `docs/content-preparation.md`.
- **Commit guard (FR-87):**
  - `scripts/content/guard.mjs` holds the case-insensitive path rules and a source-PDF hash check over every
    blob (both also in CI), and, with a local dataset, generated-image hashes, an 8-word normalised text-shingle
    scan with the 20-character floor, and an answer-key leak check; an absent dataset is a visible skip, a
    corrupt one fails closed (S1-12, S1-13);
  - `scripts/hooks-pre-commit.mjs` calls it (this file is not integrity-locked);
  - a Vitest repository check over `git ls-files` runs in CI;
  - `.gitignore` gets the rules for `content/generated/` and `content/local/`.
- **README:** a new `README.md` with the content-setup section (FR-85). Slice 8 adds the legal parts.
- **Evals:** 3 error-clarity eval cases in `evals/cases/content.eval.ts`.
- **Review round 1 (owner decisions S1-11 to S1-16):** parser fixes F1–F4 and smaller fixes, the guard
  improvements above, ID-only check output, and the reconciled answer counts. Spec scenarios are count-agnostic;
  the measured figures (2026-12-01: 441 automatic / 19 unmatched; 459 / 1 measured with the numeric-answer rule and the F8 matching key)
  live in design D5 and the smoke evidence. Work is in tasks §7, before the §6 archive steps.
- No UI and no route. S0 is slice 2. Rendering FR-4, FR-8 and FR-9 on screens is slices 5 and 6.

## Impact

- **Affected specs:** `content-ingestion` and `question-catalogue`. The owned requirements are carried as
  `## MODIFIED Requirements` with their meaning unchanged. FR-86, FR-9 and NFR-27's "Official names" stay with
  their owning slices.
- **Affected code:**
  - new: `lib/content/**`, `scripts/content/**`, `content/schema/**`, `content/fixture/**`,
    `content/topic-mapping.json`, `content/topic-review.md`, `docs/content-preparation.md`, `README.md`,
    `evals/cases/content.eval.ts`;
  - edited: `scripts/hooks-pre-commit.mjs`, `.gitignore`, `package.json`, `tsconfig.json`
    (`allowImportingTsExtensions`).
- **Not touched:** integrity-locked files (`.github/workflows/*`, `.githooks/*`, `scripts/check-*.mjs`).
- **Dependencies:**
  - `zod` ^4 (runtime);
  - `unpdf` (dev, exact pin, run only on the owner's machine).
  - There is no PNG library; the PNG encoder is built on `node:zlib`.
- **New ADR:** `docs/adr/0004-pdf-extraction.md` (Accepted by the owner on 2026-12-01; amended and re-approved
  2026-12-01 after the task 1.4 spike, S1-7, evidence `spike-evidence.txt`).
- **Spike correction (COR-4):** the earlier claim of 21 image questions was wrong. The catalogue has 43 image
  questions and 100 images; the owner approved the FR-4 amendment (`docs/qa/phase-4/slice-1-owner-decisions.md`).
- **Count correction (COR-5):** the 414/46 answer split was wrong; FR-3, FR-89 and A-24 are amended in
  `docs/requirements.md` in parallel (S1-15). The archive waits for the owner's hand resolution (G-014)
  and the task 3.12 topic review (S1-16).
- **Depends on:** nothing. Slices 2 to 8 read `lib/content/**` and the fixture as read-only (plan § 3.1).
