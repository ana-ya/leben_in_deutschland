# Slice 1 prearchive independent review

Reviewed 2026-12-03 (Europe/Berlin) by a fresh checker after the PD-5, PD-15, PD-16 and process-baseline updates.
Maker and reviewer were separate sessions; no product or gate source was edited by the reviewer.

## Executed consumer checks

- `node scripts/check-process-ratchet.mjs --strict`: PASS; native baseline is 26/215 acceptance coverage with zero vacuous passes.
- `node scripts/gate-status.mjs --change add-content-foundation`: active trajectory and active acceptance PASS; global/release checks remain strict.
- `node scripts/check-trajectory.mjs --change add-content-foundation`: PASS after rebinding the approved `tasks.md` bytes.
- `node scripts/check-acceptance-methods.mjs --mode=artifact --change add-content-foundation`: PASS; 90 current scenario parts, 16 current method pairs, 199 later/Future obligations retained.
- Recording applicability: slice 1 is data-only and has no product UI/routes; global recordings scope 0 remains NOT-EARNED for later UI/release gates and is not a slice-1 G4 requirement.
- Authorized builds: `npm run build -- --webpack` and `CONTENT_DIR=content/fixture npm run build -- --webpack` both exit 0. Default Turbopack remains an environment worker-port `EPERM` failure.

## Review disposition

PD-5 active trajectory, PD-15 accounting recovery, PD-16 scoped acceptance, and the native process
baseline are implemented and consumed by the prearchive G4 path. Historical findings remain retained
in the original review records; current review metadata is refreshed after the approved task bytes and
report are hash-bound. No global acceptance, recording, release, or later-slice obligation is waived.

Follow-up independent check: the PD-15 accounting filter counts only scope-zero exit-0 events as
vacuous; exit-1 NOT-EARNED events remain retained but do not become vacuous-pass blockers. The
recovered-count field now counts only the 11 exact verified historical IDs. `node tests/pd15-recovery.test.mjs`
passes; the process ratchet passes its strict baseline check at 26/215 coverage with zero vacuous passes.

## Fresh post-baseline review — 2026-12-03

Independent checker: fresh pd16_review_now checker. Scoped acceptance (90 current parts), strict process ratchet (4 guards), and factory integrity (30 locked files) were rerun with exit 0. Active trajectory correctly rejected changed task/report hashes before refresh. Design and existing recovery-test hashes matched; only archive tasks 6.12 and 6.13 remain unchecked.

Blocking validation finding PB-1: `node tests/pd15-recovery.test.mjs` exits 1 at line 29 because it requires process-ratchet exit 1/pending-baseline after the new baseline now returns PASS/0. The earlier passing-test statement above is historical and does not describe this final state. The implementing agent must deliberately reconcile this test with earned-baseline semantics, preserve its eleven-event recovery assertions, and rerun it before clean review is restored. No product/framework edits, archive or release approval occurred in this review.

### PB-1 resolution

Independently reviewed the deliberate two-assertion transition from pending-baseline exit 1 to earned-baseline PASS/exit 0 in `tests/pd15-recovery.test.mjs`. All eleven-event identity/count/history assertions and the no-vacuous-pass assertion remain unchanged. Independently reran that test, `check-pd15-recovery.mjs`, and `check-process-ratchet.mjs --strict`: all exited 0. PB-1 is fixed; its initial failure is retained above. Source/report bindings were refreshed for this reviewed tree; selected G4 consumer results are checked separately from global/release failures.

Final executed consumer check: `node scripts/gate-status.mjs --change add-content-foundation` reports **G4 PASS** with traceability, active trajectory, active acceptance, process ratchet and integrity all PASS. The command exits 1 because global G6/G7 remain FAIL; default trajectory/recordings are NOT-EARNED and global acceptance FAIL. Direct selected trajectory also exits 0. This verifies the prearchive deterministic subset only; lint/build/test/OpenSpec/smoke evidence remains in the cited validation reports, and archive/merge/release is not authorized by this review.
