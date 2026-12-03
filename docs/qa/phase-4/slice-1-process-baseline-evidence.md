# Slice 1 process-ratchet baseline evidence

Run: 2026-12-03 (Europe/Berlin).

## Dependency check

The baseline procedure is acyclic:

```text
ledger-report -> trace/process-health.json
trace/process-health.json + telemetry.config.json -> check-process-ratchet --update
check-process-ratchet --update -> quality/process-baseline.json
quality/process-baseline.json + current process-health -> check-process-ratchet --strict
```

`--update` requires measured `acceptanceCoverage` and `vacuousPasses`, rejects
failed guards and rejects any loosening against an existing baseline. It does
not consume the strict gate result or any archive result, so the baseline does
not depend on itself or on G4.

## Executed native sequence

- `node scripts/ledger-report.mjs`: exit 0; 276 ledger events, one existing
  claim-divergence warning; `vacuousPasses: 0`, acceptance coverage 26/215.
- `node scripts/check-process-ratchet.mjs --update`: exit 0; wrote the
  baseline from measured coverage (12.1%) and zero vacuous passes.
- `node scripts/check-process-ratchet.mjs --strict`: exit 0; 4 guards pass.
- `node scripts/check-factory-integrity.mjs`: exit 0 with the expected
  quality-tier drift warning before reseal.

The baseline records current process quality; it does not lower a threshold,
turn later-slice obligations into slice-1 evidence, or waive any gate.
