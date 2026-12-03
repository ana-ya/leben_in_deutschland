# Add app shell

## Why

Slice 1 provides a validated content loader, but the repository still has no product UI. Slice 2 establishes the
shared Klar shell that every later screen uses and gives the application a safe missing/incomplete-content state.
It also establishes the app-language contract and the cross-cutting browser, accessibility, security and
localization checks required by the capability plan.

## What changes

- Add a single App Router shell with S0 setup-needed rendering when the content loader returns `missing` or
  `incomplete`, plus deterministic placeholder destinations for Start, Topics, Progress and Settings when the
  synthetic fixture is available.
- Add German, English and Russian UI messages, a client-side language preference, `<html lang>` updates and a
  language dialog/button on shell screens. Exam content remains German; no language appears in URLs.
- Port the minimal Klar primitives needed by the shell: provider, messages, icon, button, tab bar, side navigation,
  dialog and radio list. Use Klar tokens and logical Tailwind utilities only.
- Add security headers and the dependency-audit script, and wire the fixture build/e2e harness for Chromium and
  WebKit without committing generated or third-party content.
- Add executable slice-2 unit/e2e/a11y/vision evidence mechanisms and the canonical mandatory vision workflow.

## Scope and non-goals

This slice does not implement first-run Bundesland selection, learning progress, practice, exams, legal/About content,
or any framework repair for the accepted post-merge trajectory freshness limitation. The full fresh-clone S1 endpoint
remains due in slice 4 per the approved PD-16 schedule.

## Affected specifications

- `app-shell` (new shell, locale and cross-cutting behavior)
- `content-ingestion` (S0 rendering of missing/incomplete data)

The existing requirements and capability plan remain the source of truth; this change adds no new product scope.
