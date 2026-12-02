# Slice 1 final applicable G4 validation

Validated 2026-12-03 (Europe/Berlin), after the PD-15 and PD-14 reseals.

## Passed

- PD-15 validator: 11 exact historical records conditionally recovered; original records and line-96 raw `PASS` retained.
- Unit tests: 389 passed, 1 skipped; lint: 0 errors; typecheck: passed.
- OpenSpec strict validation: 10/10 passed.
- Factory integrity: 30 locked files, passed.
- Dependency remediation: committed zero-vulnerability audit artifact,
  compatibility test and `npm ls tar` all verify the approved `tar@8.0.5`
  override; a fresh online `npm audit` attempt was unavailable due registry
  DNS (`ENOTFOUND`) and is not treated as a green audit result.
- Native process ratchet: strict baseline check passed at 26/215 acceptance
  coverage (12.1%) with zero vacuous passes; update dependency is acyclic.
- PD-16 and PD-5 targeted evidence remains GREEN under their scoped contracts.

## Intentionally blocking

- Global `qa-verify`: FAIL, 181 acceptance-artifact failures; recordings and
  trajectory are NOT-EARNED with scope 0. These are later-slice/release
  obligations and remain strict; they are not slice-1 data-foundation evidence.
- The change-scoped G4 result is pending the refreshed independent review
  binding after the approved task-document update; no global failure is being
  reclassified as a slice-1 pass.

## Build diagnosis

`npm run build` fails in both sandboxed and escalated runs at Turbopack worker process port binding (`Operation not permitted`) while processing `app/globals.css.css`. This is an environment/tooling failure, not an implementation assertion; prior unrestricted-build evidence is retained in `docs/qa/phase-4/pd5-postfix-unrestricted-build.txt`. No source workaround or gate weakening was applied.

Slice 1 is archived locally, not merged or pushed. Slice 2 has not started.
