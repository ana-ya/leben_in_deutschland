# PD-18 owner approval

- **Decision (verbatim, chat, 2026-12-09):** "approve PD-18 and keep the eval floor and merge"
- **By:** ana-ya (project owner), recorded by the orchestrator.
- **Scope approved:** the PD-18 repair already landed on `slice/2-app-shell` (`Refs: PD-18` commits 55b27c8 RED,
  f7b71a8 fix, fceb984 reseal, d26e7c9 evidence): trajectory freshness is scoped to the checkout's `HEAD` ancestry;
  the PD-5 generated-evidence allowlist and strict stale/absent failure are unchanged.
- **Evidence:** `docs/qa/improvements/PD-18/red-pr-trajectory-freshness.txt`,
  `docs/qa/improvements/PD-18/green-pr-trajectory-freshness.txt`, `docs/qa/improvements/PD-18/independent-review.md`.
- **Same decision, eval floor:** the `copy-tone` baseline stays at 85.33 (current graded score 86.5), as a documented
  floor for judge noise; no `--update`.
