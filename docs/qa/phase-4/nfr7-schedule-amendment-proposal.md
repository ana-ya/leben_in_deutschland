# NFR-7 schedule amendment (proposal, awaiting owner approval)

Status: **PROPOSED, not applied** (2026-12-08, Europe/Berlin). Nothing in the plan, the specs or the PD-16
binding has been changed. Applying it needs an explicit owner decision recorded here.

## Problem

- The approved capability plan puts the NFR-7 baseline in slice 2: the slice table lists NFR-7 among slice 2's
  cross-cutting NFRs, and § 4.2 scope includes "the perf/bundle baselines (NFR-7, NFR-10)".
- NFR-7 (`docs/requirements.md`) and the app-shell requirement "Responsiveness and bundle baselines"
  (`openspec/specs/app-shell/spec.md`) measure two practice-session actions under 4x CPU throttling: feedback
  after "Antwort prüfen" and the move to the next question after "Weiter", each within 1 s.
- Those interactions are delivered by slice 5 (`add-practice-session`, plan § 4.5). Slice 2 has no practice
  route, so the measurement cannot run there without building slice 5 scope.
  `docs/qa/phase-4/slice-2-performance-evidence.md` records NFR-7 as NOT-EARNED, and no deferral exists.
- The PD-16 binding (`docs/qa/improvements/PD-16/validated-bindings.json`) still records NFR-7 / e2e with
  `dueSlice: 2`. Slice 2 is archived and PR #4's incremental acceptance passes, so either the slice 2 union does
  not count this pair as due, or it treats it differently. The owner should know this before merging. It
  should be reconciled together with this amendment, not silently.

NFR-10 (first-load JavaScript baseline) **is** earned in slice 2: `docs/qa/performance-baseline.json`,
`tests/performance-baseline.test.mjs`. It stays in slice 2.

## Proposed amendment

1. **Plan, slice table:** move NFR-7 from slice 2's NFR list to slice 5's, which becomes
   "NFR-7, NFR-21, NFR-23 (learning), NFR-25".
2. **Plan § 4.2 (slice 2) scope:** "the perf/bundle baselines (NFR-7, NFR-10)" becomes "the bundle baseline
   (NFR-10)", with the note "NFR-7 moved to slice 5 (owner, <date>): it measures practice interactions that
   slice 5 delivers".
3. **Plan § 4.5 (slice 5) definition of done:** add "the NFR-7 e2e responsiveness measurement under 4x CPU
   throttling, both scenarios, on the local production build".
4. **Plan, cross-cutting list:** "Performance: NFR-7 and NFR-10 (baselines)" stays. Slice 2 sets up NFR-10,
   and slice 5 sets up the first NFR-7 measurement, which every later UI slice then honours.
5. **Specs:** no text change. The requirement stays in `app-shell`, and the scenarios are unchanged. Only the
   due slice moves.
6. **PD-16 binding:** update NFR-7 / e2e from `dueSlice: 2` to `dueSlice: 5` through the reviewed-binding
   procedure (source hash refresh, independent review, `Refs: PD-16`, integrity reseal). Also confirm, with a
   test, how the slice 2 union treated this pair before the change.
7. **Requirements:** no change. NFR-7's text and verification method stay as they are.

This is a schedule change, not a waiver: the requirement, its threshold and its method are unchanged, and it
stays MVP.

## Alternative (not recommended)

Build a minimal synthetic practice interaction in slice 2 only to time it. That means slice 5 scope in slice 2,
and a measurement of something that is not the real practice screen.

## Owner decision

| Decision | Owner | Date |
|---|---|---|
| _pending_ | | |
