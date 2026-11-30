# Phase 0 Checklist — Leben in Deutschland

- **Audit date:** 2026-11-30 (Europe/Berlin)
- **Audited state:** commit `8867cc6` (first audit) → **re-verified after the stack scaffold** (commit `chore(g0): scaffold default stack`, 2026-11-30)
- **Plugin reference:** `tools/project-factory` @ `0d7286a` (vendored copy in `.project-factory/`)
- **Normative sources:** Phase 0 in `.project-factory/MASTER-PROMPT.md` (§ "Phase 0 — Intake, stack decision, environment")
  and **G0** in `.project-factory/checklists/quality-gates.md` (§ "G0 — Scaffold & environment").
  This file maps the project to those sources. It does not restate them.
- **Project-specific extensions:** [`docs/workflow-extensions.md`](workflow-extensions.md) (WX-1 adds the design foundation to Phase 0).

**Overall Phase 0 verdict: OPEN, ready for owner sign-off.** Engineering criteria and the design foundation (WX-1) are complete with evidence. G0 waits only on the human disposition of correction COR-1 and the owner's acceptance of CI's expected pre-Phase-1 red. See § 3.1.

Status legend: **Done** = evidence attached · **Partial** = some sub-criteria still open ·
**Pending** = not started; nothing blocks it · **Blocked** = waiting on an input named in the row ·
**N/A** = does not apply at this stage (reason given).

Evidence conventions: commands were re-run in a scratch clone of `8867cc6`, so the working repo
was not touched. Raw output is in `docs/qa/phase-0-audit/battery-2026-11-30.txt` and
`docs/qa/phase-0-audit/posttooluse-hook-2026-11-30.txt`. Hook firing is evidenced by
`trace/ledger.jsonl` `hook-run` events.

---

## 1. Engineering foundation

| ID | Item (source) | Status | Command / evidence | Notes / gap |
|---|---|---|---|---|
| E-01 | Stack decision → ADR-0001 (MP P0 §2; G0 "stack ADR(s)") | **Done** | `docs/adr/0001-default-stack.md` (Accepted) | Default stack, Next.js (App Router) + React, decided by the user. DB/auth/email are installed by the first slice whose requirements need them. *Audit correction:* the first audit marked this "Blocked: needs product input", which misread the instruction. |
| E-02 | Context architecture + ADR-0002 (MP P0 §4) | **Done** | `docs/context-architecture.md`, `docs/adr/0002-context-architecture.md` | Static budget is 4k tokens. AGENTS.md measured about 3.4k at G0, so headroom is small (see WX-6). |
| E-03 | Scaffold: create-next-app or equivalent, with TS and ESLint (MP P0 §3; G0 "Project scaffolds") | **Done** | `create-next-app@16.4.6 --ts --tailwind --eslint --app --empty`, merged into the repo (generated in a scratch dir because the repo was not empty). Next 16.4.6, React 19.3.0, Tailwind 4.3.3, `@types/node` ^22 (Vitest peer). `npm run lint`/`typecheck`/`build` → exit 0 (`docs/qa/phase-0-audit/g0-battery-2026-11-30.txt`). | `app/` holds only the create-next-app placeholder (layout + "Hello world!"). No product screens (D-06). `LayoutProps` was swapped for an explicit props type so `tsc` passes before `next typegen` has run. |
| E-04 | Git init + initial commits (MP P0 §3; G0) | **Done** | `git log` → `c2dc0e2 chore(g0): install Project Factory loop`, `8867cc6 chore: verify hooks` | Standalone repo on branch `main`, no remote. It is nested inside the untracked parent `~/Work` repo, which has no commits. |
| E-05 | `AGENTS.md` + `CLAUDE.md` (MP P0 §4; G0) | **Done** | stack line and ADR pointer added; Next's own `<!-- BEGIN:nextjs-agent-rules -->` block replaced the template's generic "framework you know" section (`next dev` re-adds this block, so keeping it avoids churn); Database note updated | *Module conventions* still describe the default DB/auth patterns. They become relevant when those slices land. |
| E-06 | Read the installed framework's bundled docs before coding (MP P0 §4) | **Pending**: before the first code | `node_modules/next/dist/docs/` now exists | Required of every implementer (AGENTS.md). Nothing beyond the scaffold has been written yet. |
| E-07 | Vendor applicable skills into `.agents/skills/` + `skills-lock.json` (MP P0 §4) | **Done** | `vercel-react-best-practices` from `vercel-labs/agent-skills` @ `5a37a63` (MIT; 75 markdown files, no scripts; reviewed in a scratch install before vendoring, `diff -rq` identical). Universal `.agents/skills/` for Codex/Cursor/Copilot; Claude Code symlink at `.claude/skills/`. `skills-lock.json` pins source, commit and content hash. | Installed via `npx skills add … -y` with telemetry disabled. Restore with `npx skills experimental_install`. |
| E-08 | OpenSpec initialized (MP P0 §4; G0) | **Done** | `openspec/config.yaml`, `openspec/specs/`, `openspec/changes/archive/`, `openspec/project.md`; `npx openspec validate --all --strict` → exit 0, "No items found to validate." | `project.md` Purpose/Stack are TBD until Phase 1 and ADR-0001. OpenSpec CLI 2.1.1. |
| E-09 | Agents & workflows installed (init §2) | **Done** | 12 agents in `.claude/agents/` and 6 workflows in `.claude/workflows/`, byte-identical to the plugin (`cmp`). Every workflow `agentType` resolves to a local agent. `process-auditor.md` is present. | — |
| E-10 | Git hooks pre-commit + commit-msg (MP P0 §5b; G0) | **Done** | `git config core.hooksPath` → `.githooks`; `trace/ledger.jsonl` has `hook-run` pre-commit/commit-msg `exitCode:0` on both commits | The only file that differs from the plugin is `scripts/hooks-pre-commit.mjs`. ESLint/tsc are SKIP-pending pre-stack and FAIL once product code exists. This change is recorded in `factory-lock.json` `adaptations`. |
| E-11 | Claude Code PostToolUse ESLint hook (MP P0 §5b; G0 "loop installed") | **Done** (simulated) | Hook command run with a hook payload: `app/page.tsx` → exit 0; a probe file with `@ts-ignore` + `any` → **exit 2** with the ESLint errors. The first audit's failure is in `docs/qa/phase-0-audit/posttooluse-hook-2026-11-30.txt`. | Firing inside a live Claude session is still not observed; settings load at session start. |
| E-12 | `package.json` scripts wired (MP P0 §5; G0) | **Done** (db:* deferred) | `lint`, `build`, `typecheck`, `test:run`, `test:integration`, `test:e2e`, `test:coverage` plus the 17 factory scripts. Test layers go through `scripts/run-tests.mjs`: 0 tests → `Scope: 0` + `Result: SKIP-pending` (NOT-EARNED once product code exists), never a vacuous pass. Verified with throwaway probes: passing unit+coverage → 0 (`coverage-summary.json` produced), failing integration → **1**, passing Playwright e2e → 0. | `db:generate`/`db:migrate`/`db:seed-admin` are deferred to the first persistence slice (ADR-0001), not stubbed. |
| E-13 | qa-verify battery adapted (MP P0 §5) | **Done** | `scripts/qa-verify.mjs` identical to the reference; every npm member is now defined | — |
| E-14 | Deterministic and reflection scripts (init §3) | **Done** | 16 `scripts/*.mjs` identical to the plugin references; `scripts/automations/` present | — |
| E-15 | CI workflow (MP P0 §5b; G0) | **Partial**: first run red (expected) | Run `46418365339` on `6135509` (2026-11-30): `npm ci`, Lint, Typecheck and `check-traceability --check-fresh` **passed**; `check-traceability --release` **failed** (`docs/requirements.md` / `docs/mvp-capability-plan.md` mandatory at `--release`). All later steps (trajectory, OpenSpec, audit, unit/coverage, integration, Playwright, build) were **skipped**, so they are still unproven in CI. | Adapted for ADR-0001 (no DB/auth env; `--release` precedence fix; typecheck via npm; OpenSpec pinned). `main` stays red until Phase 1/3 artifacts exist. That is honest, not a regression. To prove the rest of the battery in CI before then, push a non-`main` branch (only with user approval). |
| E-16 | Automations (MP P0 §5b, optional) | **N/A** (ships OFF) | `automations/registry.json` present; `templates/ci/automations.yml` not installed | Opt-in only. |
| E-17 | Vitest `json-summary` coverage reporter (MP P0 §5b) | **Done** | `vitest.config.mts` coverage `reporter: [text, json-summary]`; a probe run wrote `coverage/coverage-summary.json` | The baseline is created after the first slice (`check-coverage-ratchet --update`). |
| E-18 | `.env.example`, including the email-sandbox warning (MP P0 §6; G0) | **Done** | `.env.example`: optional BASE_URL/PORT; DB/auth/email variables commented out per ADR-0001; Resend sandbox warning present | — |
| E-19 | Integrity lock (init §11) | **Done** (re-locked at G0) | Before the re-lock, the adapted `ci.yml` was caught: `FAIL [.github/workflows/ci.yml] gate-bearing file drift`. That proves the lock works. Re-locked with `--init-lock` (gitHead `f7fda85`, originally `83dfd78` before the history rewrites (V-07), 23 files, 8 adaptation notes); verify → `Result: PASS`. | Re-lock is legitimate because G0 had not been earned ("post-adaptation G0"), and the user approved it 2026-11-30. No `Refs: PD-<n>` is used: PD ids come only from the process-auditor. |
| E-20 | `RULES-CHANGELOG.md` available to the checks | **Done** | copied from the plugin @ `0d7286a` with one history row recording the vendoring. `gate-status` now shows real rungs: traceability, trajectory, recordings, coverage, evals, acceptance and integrity are `[hard]`; visual-fidelity and process-ratchet are `[experimental]`. | Its links to `docs/field-reports/` and `lessons/` point into the plugin repo. |
| E-21 | `.gitignore` keeps `docs/qa/**` committed (init §1) | **Done** | `git check-ignore docs/qa/x.png` → not ignored | — |
| E-22 | Working tree clean | **Pending** (recurring) | the hooks append to `trace/ledger.jsonl` after every commit | Each commit leaves one telemetry line behind; commit it with the next change. |
| E-23 | Personal-path guard in the pre-commit hook (project addition after V-07) | **Done** | `scripts/hooks-pre-commit.mjs`: rejects macOS/Linux/Windows home paths and the current OS username in staged text. Placeholders (`me`, `user`, `<you>`, `$HOME`), `~` and `/home/runner/` are allowed. Verified in a throwaway clone: 5 leaking samples blocked, 5 safe samples passed. | `scripts/hooks-pre-commit.mjs` is **not** covered by the integrity lock (only the `.githooks/*` wrappers are), which is the same gap as F-11. |

## 2. Design foundation (extension WX-1; Klar, approved 2026-11-30)

| ID | Item | Status | Evidence | Notes |
|---|---|---|---|---|
| D-01 | Receive the approved design-system handoff from Claude Design | **Done** | Klar artifact version `1796039733-09be`, approved by the owner 2026-11-30; provenance in `design/klar/README.md` | Export self-consistent: its `build-tokens.mjs --check` reproduces all 3 generated files from `tokens.json` (sha256 `085585794eeae0e0`). |
| D-02 | Import typography, colors and tokens | **Done** | `design/klar/tokens.json` (canonical) → generated `klar-theme.css` imported by `app/globals.css`; fonts via `app/fonts.ts` (next/font: Bricolage Grotesque, Atkinson Hyperlegible Next, Golos Text Cyrillic); `npm run check:tokens` ok ×3. Rendered check: paper `#FBF8F2`, ink `#1B2A4A`, Atkinson 16/24, `lang=de`; probe build resolves 15/15 sampled Klar utilities (`docs/qa/phase-0-audit/design-integration-2026-11-30.txt`). | Build warns that next/font found no metric overrides for Atkinson. Expected: Klar requires `adjustFontFallback: false` on the Latin faces. |
| D-03 | Import component references and assets | **Done** (references; components ported per slice) | Assets: `app/icon.svg`, `app/apple-icon.png`, `app/manifest.ts`, `public/icons/` (3), `public/brand/` (12 SVG), all HTTP 200 and scanned clean. Components: guidelines + API in `design/klar/components/`, TSX ports as non-compiled `design/klar/reference/*.txt`. In a scratch clone the ports type-check on React 19 / Next 16 / strict TS; 1 ESLint error (D-08). | ADR-0003: no component enters `app/` before a slice owns it test-first; no `lucide-react`, prototype bundle, previews or native icons imported. |
| D-04 | Document how implementation agents use the design system | **Done** | `docs/design-system.md` (dynamic layer), `docs/adr/0003-klar-design-system.md`, `design/klar/README.md`; one pointer line in AGENTS.md (~3.6k/4k tokens); row added to `docs/context-architecture.md` | Update procedure and visual-validation DoD (WX-5) are in `docs/design-system.md`. |
| D-05 | Decide on a pixel-fidelity requirement and `quality/visual-parity.config.json` | **Pending**: Phase 1/2 decision | config intentionally absent | Klar has no pixel reference screens yet (product screens come after G1, WX-3). Decide in WX-3/WX-4. |
| D-06 | No product-specific screens yet (guardrail) | **Done** (holding) | `app/` has only the scaffold placeholder plus layout, fonts, icons and manifest; no Klar component or product copy in the app | Keep it this way until Phase 4. |
| D-07 | `favicon.ico` | **Blocked**: missing from export | Klar `brand.md` says it ships in the "engineering handoff package", which was not provided; the design-system store accepts no `.ico` | `app/icon.svg` + `app/apple-icon.png` cover current browsers. Needs the `.ico` from the owner, or approval to generate it from `favicon-16/32/48.png`. |
| D-08 | Design guards in CI | **Pending**: decision | `check:tokens` runs in the pre-commit hook when `design/klar/` or the script is staged; `check-a11y` passes on the running app (axe light+dark, 0 serious/critical) (`docs/qa/phase-0-audit/design-integration-2026-11-30.txt`) | CI does not yet run `check:tokens`: `ci.yml` is integrity-locked, so adding it needs a recorded lock reseal. Also: the `AnswerGroup` port has a `prefer-const` lint error, fixed when that slice ports it (lint rule only, no visual change). |

## 3. Verification

### 3.1 G0 criteria (from `.project-factory/checklists/quality-gates.md` § G0)

| G0 criterion | Status | Evidence / row |
|---|---|---|
| `npm run lint && npm run build` green | **PASS** | both exit 0 (`g0-battery-2026-11-30.txt`). The first audit had exit 1. |
| `git config core.hooksPath` prints `.githooks` | **PASS** | E-10 |
| Hooks fire on a test commit | **PASS** | `8867cc6` plus ledger `hook-run` events (E-10) |
| Project scaffolds | **PASS** | E-03 |
| Loop installed (hooks, PostToolUse, CI file, trace/coverage/eval ratchets, `evals/`) | **Partial** | everything present and the PostToolUse hook works (E-11). CI has never run (E-15; needs push approval). |
| `AGENTS.md` + `CLAUDE.md`; stack ADR(s) | **PASS** | E-01, E-05 |
| OpenSpec initialized | **PASS** | E-08 |
| All `package.json` scripts wired | **PASS** (db:* deferred per ADR-0001) | E-12 |
| `.env.example` documents every variable | **PASS** | E-18 |
| Git initialized, initial commits | **PASS** | E-04 |
| **WX-1:** design foundation integrated (D-01…D-04) | **PASS** | § 2; open follow-ups D-07 (`favicon.ico`) and D-08 (CI guard) |

**G0 verdict: NOT YET EARNED. All criteria have evidence; awaiting owner sign-off.** The G0 command set, the engineering
criteria and WX-1 (design foundation, 2026-11-30) are green. What stands between this and an earned G0:
1. **COR-1** ("G0 is not passed yet") is undispositioned. Only a human may set its disposition. Until then
   `correct --check` and `gate-status` stay red by design.
2. **CI** has run but is red at `check-traceability --release`, which needs Phase 1/3 artifacts. Its later steps
   (tests, Playwright, build) are unproven in CI (E-15). This cannot be green before Phase 1. Accepting "CI runs and
   fails only on the missing requirements" for G0 is the owner's call.
Non-blocking follow-ups: D-07 (`favicon.ico`), D-08 (token check in CI, AnswerGroup lint fix at port time).

> **Strict mode after the scaffold.** The scaffold's `app/` placeholder counts as product code
> for the factory's heuristic. So `qa-verify` and `gate-status` now run in post-phase strict
> mode: G4–G8 and the evidence checks render **NOT-EARNED**, `qa-verify` reports
> `Overall result: NOT-EARNED`, and `gate-status` exits 1. Neither is part of the G0 command
> set. This is the factory's intended pressure, but it fires on a placeholder page (finding
> F-08). Do not weaken it.

### 3.2 Existing evidence that is wrong or misleading

| ID | Finding | Status |
|---|---|---|
| V-01 | **Overclaim in the init report.** The `/project-factory:init` summary said "Gate G0 is passed". Init only installs the loop and is stack-agnostic; G0 also requires the scaffold, green lint and build, a stack ADR and `.env.example`. The correct statement is "loop installed; G0 open". **Recorded** at the user's confirmation ("G0 is not passed yet") as `retro/corrections/001-g0-is-not-passed-yet.correction.json` (COR-1, gate G0, failureMode `wrong-claim`). It renders red OPEN-CORRECTION on every gate until a **human** sets its disposition. | Open: needs human disposition |
| V-02 | `gate-status` prints **G0 PASS**, but it only tests that `scripts/check-traceability.mjs` and `.githooks` exist (`scripts/gate-status.mjs:190`). That is weaker than the G0 checklist, so do not cite it as G0 evidence. (Framework finding F-01.) | Noted |
| V-03 | `gate-status` prints **G2 PASS** with zero specs, because traceability passes vacuously on 0 FRs. This is a vacuous pass of the kind the factory's own lesson `vacuous-pass-not-earned` forbids. (Framework finding F-02.) | Noted |
| V-04 | `qa-verify` exits 1 with `NOT-EARNED (1 member(s) unearned)`. The cause is `process-ratchet`, whose baseline is still the template. This is by design: it is armed with `--update` after the first truthful green run. | Expected |
| V-05 | *(first audit)* `check-a11y` **crashed** with `ERR_MODULE_NOT_FOUND @playwright/test` instead of printing SKIP-pending or MISSING. Its dependencies (`@playwright/test`, `@axe-core/playwright`, chromium) are now installed; it needs a running app and a UI to audit. (Framework finding F-05.) | Re-check with the first UI slice |
| V-06 | `docs/current-state.md` was missing, although the handoff protocol requires it. | Fixed in this audit (created with header "Phase 0"; no gate claimed) |
| V-07 | **Personal data leak, then history rewrite.** The first audit's evidence log (`docs/qa/phase-0-audit/battery-2026-11-30.txt`) contained two npm debug-log paths with the local home directory (OS username), and it was pushed to the public repo. Cause: npm prints absolute log paths on failure; the sanitiser replaced only the scratch-clone path; the file was not read before committing; the secret scan does not cover PII. Fixed by two `git filter-repo` rewrites. (1) `--replace-text`: the home prefix became `~`. (2) `--mailmap`: the author/committer email became the GitHub noreply address, because GitHub's email-privacy setting declined the push. Commit messages, authors' names and dates were kept; only the hashes changed. Original → final: `7e220df→c2dc0e2`, `6d11b6c→8867cc6`, `83dfd78→f7fda85`, `10025e7→d993395`, `e6c9988→d438342`, `499c461→41633cd`. Prevention: E-23. `trace/ledger.jsonl` still names old hashes as historical telemetry. | **Done** for the home path: the repo was deleted and re-created, and the clean history was pushed (`6135509`); none of the original commits (`83dfd78`…) resolve on GitHub. Residue: the push declined for email privacy left its commits stored as unreachable objects (`8867cc6`'s predecessor `6d11b6c`, `961074c`, `ef97712`, `2499c55`, reachable by hash only). They carry the Gmail author email but **no** home path (verified). The email is already public on the GitHub profile; purging these needs GitHub Support or another re-create. |

### 3.3 Command log

Latest run, after the scaffold: `docs/qa/phase-0-audit/g0-battery-2026-11-30.txt`. lint, typecheck, build,
hooksPath, the four test layers (SKIP-pending, Scope 0), OpenSpec and integrity all exit 0; `gate-status` and `qa-verify` exit 1 (strict mode, see § 3.1).

First audit (scratch clone of `8867cc6`, before the scaffold):

| Command | Exit | Result line |
|---|---|---|
| `npm run lint` | 1 | `Missing script: "lint"` |
| `npm run build` | 1 | `Missing script: "build"` |
| `node scripts/check-traceability.mjs` | 0 | 0 MVP FRs, 2 warnings (no requirements/plan; expected pre-Phase 1) |
| `node scripts/check-trajectory.mjs` | 0 | `Scope: 0 archived slice(s)`, PASS with 1 warning (qa-verify reclassifies it as SKIP-pending) |
| `node scripts/check-factory-integrity.mjs` | 0 | `Scope: 23`, PASS (the clone warns that hooksPath is not set; the working repo has 0 warnings) |
| `node scripts/gate-status.mjs` | 0 | G0 PASS*, G1 FAIL, G2 PASS*, G3 FAIL, G4–G7 SKIP-pending, G8 PASS (*see V-02, V-03) |
| `node scripts/qa-verify.mjs` | 1 | `Overall result: NOT-EARNED (1 member(s) unearned)` (V-04) |
| `npx openspec validate --all --strict` | 0 | `No items found to validate.` |
| `node scripts/check-coverage-ratchet.mjs` | 0 | SKIP-pending, Scope 0 |
| `node scripts/check-eval-ratchet.mjs` | 0 | SKIP-pending, Scope 0 |
| `node scripts/check-a11y.mjs` | 1 | crash, `ERR_MODULE_NOT_FOUND @playwright/test` (V-05) |
| `node scripts/correct.mjs --check` | 0 | Scope 0, PASS |
| `node scripts/check-acceptance-methods.mjs --mode=existence` | 0 | SKIP-pending, Scope 0 |
| PostToolUse hook (simulated on `scripts/ledger.mjs`) | 2 | no `eslint.config.*` (E-11) |

### 3.4 Framework findings (to report upstream; the plugin is NOT modified here)

- **F-01** `gate-status` G0 is computed from two file-existence checks, which is weaker than the G0 checklist.
- **F-02** `gate-status` G2 passes over zero specs (vacuous).
- **F-03** `init` §11 locks integrity before the stack scaffold, so the expected post-scaffold adaptations of locked files (ci.yml, qa-verify) need an improvement commit (`Refs: PD-<n>`).
- **F-04** MASTER-PROMPT §5 and G0 allow placeholder scripts, but the stub scan treats echo placeholders as FAIL / NOT-EARNED. The documents contradict each other.
- **F-05** `check-a11y` crashes instead of returning a three-valued result when Playwright is absent.
- **F-07** The commit-msg hook requires a `Slice:`/`Refs: FR-…` trailer on any commit that touches `app/`, and there is no G0 path for the scaffold commit, which has no FR or slice. It was committed with `Slice: g0-scaffold`, explained in the commit body.
- **F-08** The product-code heuristic (`qa-verify`, `gate-status`, `check-*`) cannot tell a create-next-app placeholder from product code, so post-phase strictness turns on during Phase 0.
- **F-09** `templates/ci/github-actions.yml`: `a == 'main' || b == 'master' && '--release' || ''` evaluates to `true` on `main`, so the literal argument `true` is passed instead of `--release`.
- **F-10** The battery calls `npx openspec`, but the npm package is `@fission-ai/openspec`. On a clean CI runner, without a devDependency, `npx openspec` does not resolve to the OpenSpec CLI.
- **F-11** Test-layer runner scripts (here `scripts/run-tests.mjs`) are not covered by the integrity lock's file patterns, so a weakened runner would not be flagged.
- **F-06** The PostToolUse hook template runs `npx eslint`, which silently downloads the latest ESLint when it is not installed. It also blocks on a missing config before any scaffold exists.

---

## Next actions (in order; nothing past "pause" without the user)

1. ~~ADR-0001, scaffold, scripts, `.env.example`, ESLint hook, G0 re-lock~~ (done 2026-11-30).
2. ~~Design system handoff and import (D-01…D-04)~~ (done 2026-11-30, ADR-0003).
3. ~~Decisions: skills (E-07), RULES-CHANGELOG (E-20), correction COR-1 recorded, push approved~~ (2026-11-30).
4. **Owner:** set COR-1's disposition and decide whether red-on-`--release` CI is acceptable at G0. Then mark G0
   earned in `docs/current-state.md` (`Last completed gate: G0`) with this file as evidence.
5. Optional before Phase 1: `favicon.ico` (D-07); token check in CI via a recorded lock reseal (D-08).
6. Only then Phase 1 (WX-2: requirements-analyst on the product input).
