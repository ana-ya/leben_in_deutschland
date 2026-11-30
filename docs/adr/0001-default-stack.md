# ADR-0001: Use the Project Factory default stack (Next.js + React)

- **Status:** Accepted
- **Date:** 2026-11-30
- **Deciders:** user (instruction: "use the default technology stack unless requirements justify a deviation"); orchestrator recorded it

## Context

Leben in Deutschland is a greenfield project used to evaluate Project Factory as an
AI-driven SDLC framework. The MVP scope is meant to stay small. No product requirements
exist yet (Phase 1 has not run), so no requirement currently justifies leaving the
factory default (`.project-factory/MASTER-PROMPT.md`, Phase 0 §2).

## Decision

We will use the factory default stack:

| Layer | Choice | When it is installed |
|---|---|---|
| Framework / UI | **Next.js 16 (App Router) + React 19**, TypeScript, ESLint | G0 scaffold (now) |
| Styling | Tailwind CSS (create-next-app default); design tokens from the Claude Design handoff feed its theme (WX-1) | G0 scaffold (now) |
| Unit / integration tests | Vitest with v8 coverage (`json-summary` for the coverage ratchet) | G0 scaffold (now) |
| E2E, recordings, a11y | Playwright (headless chromium) + `@axe-core/playwright` | G0 scaffold (now) |
| Specs | OpenSpec | installed at init |
| Hosting | Vercel | at first deploy (needs explicit user approval) |
| Database | Postgres + Drizzle ORM | the first slice whose requirements need persistence |
| Auth | Better Auth | the first slice whose requirements need accounts |
| Email | Resend | the first slice whose requirements need email |

Following MASTER-PROMPT ("the declared stack DRIVES the loop"), we install the data, auth
and email pieces only when a numbered requirement needs them. Until then the `db:*`
scripts, DB-backed integration tests and auth/email environment variables are left out on
purpose and are not faked.

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| Default stack, data/auth/email installed on demand (chosen) | Matches the user's instruction and the factory default; small MVP; no unused infrastructure | DB/auth wiring (CI secrets, `db:*` scripts) lands later, in a slice |
| Default stack, everything installed at G0 | G0 script list complete on day one | Postgres/auth/email may not be needed for this product, giving dead config and CI secrets before any requirement asks for them |
| Non-default stack | — | No requirement justifies it |

## Consequences

- G0 is evaluated with Next.js, Vitest and Playwright. The `db:generate`, `db:migrate` and
  `db:seed-admin` scripts listed by MASTER-PROMPT Phase 0 §5 are **deferred**, as
  documented in `docs/phase-0-checklist.md` (E-12).
- If Phase 1 requirements need persistence, accounts or email, the owning slice installs
  the default component, and its design.md cites this ADR. Choosing a *different*
  component needs a new ADR that supersedes the relevant row.
- Read the installed Next.js docs in `node_modules/next/dist/docs/` before writing code
  (AGENTS.md).
