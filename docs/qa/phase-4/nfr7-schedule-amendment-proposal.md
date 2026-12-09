# Approved schedule amendment for NFR-7, NFR-20 and NFR-30

Status: **Approved and applied** on 2026-12-08 (Europe/Berlin). The owner confirmed the NFR-7 move,
the NFR-20/NFR-30 split, and publishing the reviewed commits to PR #4.

## Problem

- The approved capability plan puts the NFR-7 baseline in slice 2: the slice table lists NFR-7 among slice 2's
  cross-cutting NFRs, and § 4.2 scope includes "the perf/bundle baselines (NFR-7, NFR-10)".
- NFR-7 (`docs/requirements.md`) and the app-shell requirement "Responsiveness and bundle baselines"
  (`openspec/specs/app-shell/spec.md`) measure two practice-session actions under 4x CPU throttling: feedback
  after "Antwort prüfen" and the move to the next question after "Weiter", each within 1 s.
- Those interactions are delivered by slice 5 (`add-practice-session`, plan § 4.5). Slice 2 has no practice
  route, so the measurement cannot run there without building slice 5 scope.
  `docs/qa/phase-4/slice-2-performance-evidence.md` recorded the missing measurement before the schedule
  amendment.
- Before the amendment, both NFR-7 method pairs had `dueSlice: 2` and the corrected
  incremental checker reported them as missing. Both pairs now follow the practice slice.

NFR-10 (first-load JavaScript baseline) **is** earned in slice 2: `docs/qa/performance-baseline.json`,
`tests/performance-baseline.test.mjs`. It stays in slice 2.

## Applied amendment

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
6. **PD-16 binding:** move NFR-7 / e2e and local-verifiable from `dueSlice: 2` to `dueSlice: 5` and
   keep a regression that rejects missing evidence when those pairs become due.
7. **Requirements:** no change. NFR-7's text and verification method stay as they are.

The requirement remains MVP and retains its two methods and 1-second threshold.

## NFR-20 and NFR-30 per-screen scope

Slice 2 owes fresh shell and S0 evidence for 320 px reflow, 200 % zoom and text spacing (NFR-20),
and for labels in Russian and the +40 % pseudo-locale (NFR-30). Later slices owe the same checks
for their delivered screens. The full practice and exam question cases remain due in slices 5
and 7 respectively. The eight existing shell captures still verify NFR-16 only. The slice-2
NFR-20 and NFR-30 evidence is outstanding.

## Owner decision

| Decision | Owner | Date |
|---|---|---|
| Move NFR-7 to slice 5 and approve the NFR-20/NFR-30 per-screen split | Project owner, confirmed in chat | 2026-12-08 |
