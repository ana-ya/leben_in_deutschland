# Phase 0 Checklist — Leben in Deutschland

- **Audit date:** 2026-11-30 (Europe/Berlin)
- **Audited state:** commit `6d11b6c` plus uncommitted `trace/ledger.jsonl` telemetry
- **Plugin reference:** `tools/project-factory` @ `0d7286a` (vendored copy in `.project-factory/`)
- **Normative sources:** Phase 0 in `.project-factory/MASTER-PROMPT.md` (§ "Phase 0 — Intake, stack decision, environment")
  and **G0** in `.project-factory/checklists/quality-gates.md` (§ "G0 — Scaffold & environment").
  This file maps the project to those sources. It does not restate them.
- **Project-specific extensions:** [`docs/workflow-extensions.md`](workflow-extensions.md) (WX-1 adds the design foundation to Phase 0).

**Overall Phase 0 verdict: OPEN. G0 is NOT met.** See § 3.1.

Status legend: **Done** = evidence attached · **Partial** = some sub-criteria still open ·
**Pending** = not started; nothing blocks it · **Blocked** = waiting on an input named in the row ·
**N/A** = does not apply at this stage (reason given).

Evidence conventions: commands were re-run in a scratch clone of `6d11b6c`, so the working repo
was not touched. Raw output is in `docs/qa/phase-0-audit/battery-2026-11-30.txt` and
`docs/qa/phase-0-audit/posttooluse-hook-2026-11-30.txt`. Hook firing is evidenced by
`trace/ledger.jsonl` `hook-run` events.

---

## 1. Engineering foundation

| ID | Item (source) | Status | Command / evidence | Notes / gap |
|---|---|---|---|---|
| E-01 | Stack decision → ADR-0001 (MP P0 §2; G0 "stack ADR(s)") | **Pending**: decision made, ADR not written | `ls docs/adr/` → only `0002-context-architecture.md` | **Decided by the user (2026-11-30): the default stack, Next.js (App Router) + React** with the default companions (Postgres + Drizzle · Better Auth · Resend · Vitest · Playwright · OpenSpec · Vercel). Only a numbered requirement found later can justify a swap, through its own superseding ADR. This does not wait on product input. *Audit correction:* the first version of this row marked it "Blocked: needs product input", which misread the instruction. |
| E-02 | Context architecture + ADR-0002 (MP P0 §4) | **Done** | `docs/context-architecture.md`, `docs/adr/0002-context-architecture.md` | Static budget is 4k tokens. AGENTS.md measured about 3.4k at G0, so headroom is small (see WX-6). |
| E-03 | Scaffold: create-next-app or equivalent, with TS and ESLint (MP P0 §3; G0 "Project scaffolds") | **Pending**: after E-01 | absent: `tsconfig.json`, `package-lock.json`, `node_modules/`, `app/` | `/project-factory:init` is stack-agnostic by design, so the scaffold is still owed. |
| E-04 | Git init + initial commits (MP P0 §3; G0) | **Done** | `git log` → `7e220df chore(g0): install Project Factory loop`, `6d11b6c chore: verify hooks` | Standalone repo on branch `main`, no remote. It is nested inside the untracked parent `~/Work` repo, which has no commits. |
| E-05 | `AGENTS.md` + `CLAUDE.md` (MP P0 §4; G0) | **Partial** | both present; `CLAUDE.md` = `@AGENTS.md`; 6 lesson blocks in the managed region | Stack fields still say "TBD". *Module conventions* and *Correctness rules* assume Next.js/Drizzle/Better Auth, so re-check them against ADR-0001. |
| E-06 | Read the installed framework's bundled docs before coding (MP P0 §4) | **N/A** until E-03 | no `node_modules/` | — |
| E-07 | Vendor applicable skills into `.agents/skills/` + `skills-lock.json` (MP P0 §4) | **Pending**: after E-01 | both absent | Example: vercel-react-best-practices for Next.js. Offline fallback: distill the rules into AGENTS.md, within budget. |
| E-08 | OpenSpec initialized (MP P0 §4; G0) | **Done** | `openspec/config.yaml`, `openspec/specs/`, `openspec/changes/archive/`, `openspec/project.md`; `npx openspec validate --all --strict` → exit 0, "No items found to validate." | `project.md` Purpose/Stack are TBD until Phase 1 and ADR-0001. OpenSpec CLI 2.1.1. |
| E-09 | Agents & workflows installed (init §2) | **Done** | 12 agents in `.claude/agents/` and 6 workflows in `.claude/workflows/`, byte-identical to the plugin (`cmp`). Every workflow `agentType` resolves to a local agent. `process-auditor.md` is present. | — |
| E-10 | Git hooks pre-commit + commit-msg (MP P0 §5b; G0) | **Done** | `git config core.hooksPath` → `.githooks`; `trace/ledger.jsonl` has `hook-run` pre-commit/commit-msg `exitCode:0` on both commits | The only file that differs from the plugin is `scripts/hooks-pre-commit.mjs`. ESLint/tsc are SKIP-pending pre-stack and FAIL once product code exists. This change is recorded in `factory-lock.json` `adaptations`. |
| E-11 | Claude Code PostToolUse ESLint hook (MP P0 §5b; G0 "loop installed") | **Blocked**: on E-03 | merged into `.claude/settings.json`. Simulated run → **exit 2**: `npx` fetches eslint 10.16.0 ad hoc, then "couldn't find an eslint.config.* file" (`docs/qa/phase-0-audit/posttooluse-hook-2026-11-30.txt`) | It is installed but cannot work yet. In a fresh session it will reject every agent edit to `.ts/.tsx/.js/.jsx/.mjs` files until ESLint and its config are installed. Its firing inside a live session has not been observed. |
| E-12 | `package.json` scripts wired (MP P0 §5; G0) | **Partial** | 17 node-backed scripts wired | Missing: `lint`, `build`, `test:run`, `test:integration`, `test:e2e`, `test:coverage`, `db:generate`, `db:migrate`, `db:seed-admin`. The scripts that check gates (the integrity lock and qa-verify) count echo-stub scripts as FAIL / NOT-EARNED, so G0's "placeholders allowed" cannot be met with stubs. Wire real commands at E-03. (Framework finding F-04.) |
| E-13 | qa-verify battery adapted (MP P0 §5) | **Done** | `scripts/qa-verify.mjs` identical to the reference; stack members render `MISSING` explicitly | Revisit once the stack scripts exist. |
| E-14 | Deterministic and reflection scripts (init §3) | **Done** | 16 `scripts/*.mjs` identical to the plugin references; `scripts/automations/` present | — |
| E-15 | CI workflow (MP P0 §5b; G0) | **Partial**: present but never run | `.github/workflows/ci.yml` (plugin template) | No remote, so it has never run. As written it would fail at `npm ci` (no lockfile) and `npm run lint`. It assumes default-stack secrets (`TEST_DATABASE_URL`, `BETTER_AUTH_SECRET`). **Do not push without explicit user approval.** |
| E-16 | Automations (MP P0 §5b, optional) | **N/A** (ships OFF) | `automations/registry.json` present; `templates/ci/automations.yml` not installed | Opt-in only. |
| E-17 | Vitest `json-summary` coverage reporter (MP P0 §5b) | **Pending**: after E-03 | — | The coverage baseline is created after the first slice. |
| E-18 | `.env.example`, including the email-sandbox warning (MP P0 §6; G0) | **Pending**: after E-01 | absent | Secrets are requested only in Phase 4. |
| E-19 | Integrity lock (init §11) | **Done**, with a caveat | `node scripts/check-factory-integrity.mjs` → `Scope: 23 locked file(s)`, `Result: PASS` (working repo: 0 warnings) | The lock was taken **before** the scaffold (`gitHead: null`). The stack scaffold will legitimately adapt `ci.yml` and possibly `qa-verify.mjs`, and changing a locked file needs a `Refs: PD-<n>` commit. Plan a reseal through an approved improvement at E-03 (framework finding F-03). |
| E-20 | `RULES-CHANGELOG.md` available to the checks | **Pending**: decision | absent in the project. `gate-status.mjs:395-399` looks in the project root, then next to the script, so it is not found and every check shows as `[experimental]`. | The waiver process (quality-gates preamble) also needs an owner-signed row in this file. Decide whether to vendor it. |
| E-21 | `.gitignore` keeps `docs/qa/**` committed (init §1) | **Done** | `git check-ignore docs/qa/x.png` → not ignored | — |
| E-22 | Working tree clean | **Pending** | `git status` → ` M trace/ledger.jsonl` (hook telemetry) | Commit it with the next change. |

## 2. Design foundation (extension WX-1; all items wait on the Claude Design handoff)

| ID | Item | Status | Evidence | Notes |
|---|---|---|---|---|
| D-01 | Receive the approved design-system handoff from Claude Design | **Blocked**: awaiting user | no design artifacts in the repo | Expected contents: typography, color palette, design tokens, component references, assets, plus the approval record. |
| D-02 | Import typography, colors and tokens | **Blocked**: D-01; the target format depends on E-01 | — | For the default stack, CSS custom properties and/or a Tailwind theme come from one token source. The format is fixed in ADR-0001 or a follow-up ADR. |
| D-03 | Import component references and assets | **Blocked**: D-01 | — | References only. No product screens (D-06). |
| D-04 | Document how implementation agents use the design system | **Pending**: drafted after D-02/D-03 | target: `docs/design-system.md` (dynamic layer) | Add one pointer line in AGENTS.md and one row in the `docs/context-architecture.md` dynamic-layer table. Do not inline token values in AGENTS.md (4k budget). |
| D-05 | Decide on a pixel-fidelity requirement and `quality/visual-parity.config.json` | **Pending**: Phase 1/2 decision | config intentionally absent (init adaptation) | `check-visual-fidelity` renders NOT-EARNED once product code exists without a config. Decide during WX-3/WX-4. |
| D-06 | No product-specific screens yet (guardrail) | **Done** (holding) | no `app/`, `src/`, `components/` | Keep it this way until Phase 4. |

## 3. Verification

### 3.1 G0 criteria (from `.project-factory/checklists/quality-gates.md` § G0)

| G0 criterion | Status | Evidence / row |
|---|---|---|
| `npm run lint && npm run build` green | **FAIL** | both exit 1 with `Missing script` (battery file). Rows E-03, E-12. |
| `git config core.hooksPath` prints `.githooks` | **PASS** | E-10 |
| Hooks fire on a test commit | **PASS** | `6d11b6c` plus ledger `hook-run` events (E-10) |
| Project scaffolds | **Pending** | E-03 |
| Loop installed (hooks, PostToolUse, CI file, trace/coverage/eval ratchets, `evals/`) | **Partial** | Files are all present. The PostToolUse hook is not yet effective (E-11) and CI has never run (E-15). |
| `AGENTS.md` + `CLAUDE.md`; stack ADR(s) | **Partial** | E-05 done-ish; ADR-0001 missing (E-01) |
| OpenSpec initialized | **PASS** | E-08 |
| All `package.json` scripts wired | **Partial** | E-12 |
| `.env.example` documents every variable | **Pending** | E-18 |
| Git initialized, initial commits | **PASS** | E-04 |
| **WX-1:** design foundation integrated (D-01…D-04) | **Blocked** | § 2 |

**G0 verdict: NOT MET.** Earning it needs E-01, E-03, E-11, E-12 and E-18, plus a CI run
(only with approval), plus the design foundation.

### 3.2 Existing evidence that is wrong or misleading

| ID | Finding | Status |
|---|---|---|
| V-01 | **Overclaim in the init report.** The `/project-factory:init` summary said "Gate G0 is passed". Init only installs the loop and is stack-agnostic; G0 also requires the scaffold, green lint and build, a stack ADR and `.env.example`. The correct statement is "loop installed; G0 open". Recommendation: record this as a correction (`npm run correct -- "G0 was reported passed but lint/build/scaffold/ADR-0001/.env.example are missing"`). Not done yet, because this audit was read-only apart from these docs. | Pending, awaiting the user |
| V-02 | `gate-status` prints **G0 PASS**, but it only tests that `scripts/check-traceability.mjs` and `.githooks` exist (`scripts/gate-status.mjs:190`). That is weaker than the G0 checklist, so do not cite it as G0 evidence. (Framework finding F-01.) | Noted |
| V-03 | `gate-status` prints **G2 PASS** with zero specs, because traceability passes vacuously on 0 FRs. This is a vacuous pass of the kind the factory's own lesson `vacuous-pass-not-earned` forbids. (Framework finding F-02.) | Noted |
| V-04 | `qa-verify` exits 1 with `NOT-EARNED (1 member(s) unearned)`. The cause is `process-ratchet`, whose baseline is still the template. This is by design: it is armed with `--update` after the first truthful green run. | Expected |
| V-05 | `check-a11y` **crashes** with `ERR_MODULE_NOT_FOUND @playwright/test` instead of printing SKIP-pending or MISSING. It needs Playwright, which comes with E-03. (Framework finding F-05.) | Pending E-03 |
| V-06 | `docs/current-state.md` was missing, although the handoff protocol requires it. | Fixed in this audit (created with header "Phase 0"; no gate claimed) |

### 3.3 Command log (2026-11-30, scratch clone of `6d11b6c`)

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
- **F-06** The PostToolUse hook template runs `npx eslint`, which silently downloads the latest ESLint when it is not installed. It also blocks on a missing config before any scaffold exists.

---

## Next actions (in order; nothing past "pause" without the user)

1. **Pause:** wait for the Claude Design system handoff (D-01). The engineering items in steps 2–3 do not depend on it and can go first if the user says so.
2. Write ADR-0001 for the default stack, Next.js + React (E-01).
3. Scaffold and wire real scripts, `.env.example`, ESLint config and skills (E-03, E-07, E-11, E-12, E-18); reseal the integrity lock through an approved `Refs: PD-<n>` commit (E-19).
4. Import the design system and write `docs/design-system.md` (D-02…D-04).
5. Re-run § 3.3, update this file and `docs/current-state.md`, and earn G0 (including WX-1). Only then go to Phase 1.
