# Design: add-app-shell

## Decisions

1. The root route is a server component. It calls `loadContent()` and renders S0 for `missing`/`incomplete`; a valid
   fixture renders the shell client component. No route contains a locale segment or query parameter.
2. The shell's client state owns only the active destination and app locale. Locale is read from `localStorage` with
   a fail-safe German default; storage errors keep the current visit usable and are surfaced as a warning.
3. Messages are typed, complete for all three locales, and resolved by locale. Official German names and future exam
   content are never translated.
4. The phone/tablet shell uses a sticky top bar and fixed 64px tab bar below 1024px. Desktop uses a 256px side nav.
   Setup has no navigation. Focus-mode routes are not implemented in this slice and therefore cannot expose shell
   chrome accidentally.
5. The language dialog is a native-radio-based modal with Escape/backdrop close and focus return to its opener. The
   dialog is a small client boundary; server components pass only strings.
6. `CONTENT_DIR=content/fixture` is the deterministic CI/e2e dataset. The default build with no generated dataset
   must show S0 and must not throw.
7. The vision workflow is the already approved PD-6 canonical file, added before slice-2 archive and resealed under
   the existing integrity procedure. No trajectory or acceptance gate is weakened.

## Evidence plan

- RED: pure locale/message tests, S0 loader-state tests, shell navigation/locale Playwright scenarios and the
  fixture-build/audit/header checks fail before implementation.
- GREEN: the same tests pass, `npm run check:vision` has valid slice-2 entries, and the canonical vision workflow
  wiring regression is green.
- Independent review checks source/spec traceability, no third-party content, no URL locale leakage, responsive
  navigation semantics, and that later-slice S1 obligations remain scheduled rather than waived.
