# PD-18 focused independent review

Status: PASS — 2026-12-05

Scope was limited to the trajectory history selector and its freshness
regression. The repair changes only the Git history walk from all refs to the
current checkout's reachable `HEAD` ancestry. The PD-5 exact generated-evidence
allowlist is preserved, so generated-only commits remain excluded and any
commit containing source, tests, specifications, hand-authored docs, or other
paths remains invalidating. The focused regression passes, and no acceptance,
release, dependency, or product gates were relaxed.

Evidence: `tests/pd18-trajectory.test.mjs`,
`docs/qa/improvements/PD-18/green-pr-trajectory-freshness.txt`.
