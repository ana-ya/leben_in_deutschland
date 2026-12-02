# Slice 1 final applicable G4 validation

Validated 2026-12-03 (Europe/Berlin), after PD-15 reseal `71cd83c`.

## Passed

- PD-15 validator: 11 exact historical records conditionally recovered; original records and line-96 raw `PASS` retained.
- Unit tests: 389 passed, 1 skipped; lint: 0 errors; typecheck: passed.
- OpenSpec strict validation: 10/10 passed.
- Factory integrity: 30 locked files, passed.
- PD-16 and PD-5 targeted evidence remains GREEN under their scoped contracts.

## Intentionally blocking

- `check-process-ratchet --strict`: FAIL, 9 current zero-scope observations remain after excluding only the 11 verified historical records.
- `qa-verify`: FAIL, 181 acceptance-artifact failures; recordings and trajectory are NOT-EARNED with scope 0.
- `gate-status`: G4/G6/G7 FAIL; global/release checks remain strict.
- Active OpenSpec review/task evidence is not clean, so archive conditions are not earned.

## Build diagnosis

`npm run build` fails in both sandboxed and escalated runs at Turbopack worker process port binding (`Operation not permitted`) while processing `app/globals.css.css`. This is an environment/tooling failure, not an implementation assertion; prior unrestricted-build evidence is retained in `docs/qa/phase-4/pd5-postfix-unrestricted-build.txt`. No source workaround or gate weakening was applied.

Slice 1 is not archived, merged or pushed.
