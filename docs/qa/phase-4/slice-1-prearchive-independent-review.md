# Slice 1 prearchive independent review

Reviewed 2026-12-03 (Europe/Berlin) by a fresh checker after the PD-5, PD-15 and PD-16 repairs.
Maker and reviewer were separate sessions; no product or gate source was edited by the reviewer.

## Executed consumer checks

- `node scripts/gate-status.mjs --change add-content-foundation`: active acceptance PASS; active trajectory was initially blocked only by stale review metadata; global/release checks remain strict.
- `node scripts/check-trajectory.mjs --change add-content-foundation`: reproduced the stale review-binding failure before refresh.
- `node scripts/check-acceptance-methods.mjs --mode=artifact --change add-content-foundation`: PASS; 90 current scenario parts, 16 current method pairs, 199 later/Future obligations retained.
- Recording applicability: slice 1 is data-only and has no product UI/routes; global recordings scope 0 remains NOT-EARNED for later UI/release gates and is not a slice-1 G4 requirement.
- Authorized builds: `npm run build -- --webpack` and `CONTENT_DIR=content/fixture npm run build -- --webpack` both exit 0. Default Turbopack remains an environment worker-port `EPERM` failure.

## Review disposition

PD-5 active trajectory, PD-15 accounting recovery, and PD-16 scoped acceptance are implemented and
consumed by the prearchive G4 path. Historical findings remain retained in the original review
records; current review metadata is refreshed only after source/report hashes are bound. No global
acceptance, recording, release, or later-slice obligation is waived.

Follow-up independent check: the PD-15 accounting filter counts only scope-zero exit-0 events as
vacuous; exit-1 NOT-EARNED events remain retained but do not become vacuous-pass blockers. The
recovered-count field now counts only the 11 exact verified historical IDs. `node tests/pd15-recovery.test.mjs`
passes; the process ratchet remains NOT-EARNED solely because its process baseline is still the template.
