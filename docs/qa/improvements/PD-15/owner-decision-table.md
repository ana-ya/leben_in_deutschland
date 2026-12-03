# PD-15 owner decision table — eleven historical observations

Prepared 2026-12-02 (Europe/Berlin), after PD-5 GREEN `4187580` and PD-5 active GREEN `8cb90d8`.
This table requests owner dispositions; it does not apply any disposition. The immutable event
fingerprints, original bytes, dirty provenance and battery correlations are in
`recovery-events.proposed.json`. The recovery validator and per-event transition are not installed.

Recommended disposition means **mechanism repaired / ambiguity retained**: the current accounting
mechanism may stop treating the historical observation as an unresolved current defect after the
approved PD-15 validator, family contract evidence and the exact owner decision are recorded. It
does not rewrite the historical result, turn unknown raw output into PASS, or earn missing product
evidence. The confirmed raw PASS row additionally retains the historical incorrect-producer verdict.

| Event line | Timestamp UTC | Family | Preserved historical fact | Correlated rejecting battery | Recommended owner disposition | Owner decision |
|---:|---|---|---|---|---|---|
| 26 | 2026-11-30 09:52:16 | trajectory | Wrapper NOT-EARNED; raw producer verdict unknown | line 40, `qa-verify` exit 1, overall NOT-EARNED | Approve conditional mechanism-repaired / ambiguity-retained closure after PD-15 validator and trajectory evidence |  |
| 32 | 2026-11-30 09:52:17 | unit | Wrapper NOT-EARNED; raw producer verdict unknown | line 40, `qa-verify` exit 1, overall NOT-EARNED | Approve conditional mechanism-repaired / ambiguity-retained closure after unit-family contract evidence |  |
| 33 | 2026-11-30 09:52:18 | integration | Wrapper NOT-EARNED; raw producer verdict unknown | line 40, `qa-verify` exit 1, overall NOT-EARNED | Approve conditional mechanism-repaired / ambiguity-retained closure after integration-family contract evidence |  |
| 34 | 2026-11-30 09:52:18 | browser E2E | Wrapper NOT-EARNED; raw producer verdict unknown | line 40, `qa-verify` exit 1, overall NOT-EARNED | Approve conditional mechanism-repaired / ambiguity-retained closure after E2E empty-scope and veto controls |  |
| 35 | 2026-11-30 09:52:18 | eval | Wrapper NOT-EARNED; raw producer verdict unknown | line 40, `qa-verify` exit 1, overall NOT-EARNED | Approve conditional mechanism-repaired / ambiguity-retained closure after eval zero-case and malformed-summary controls |  |
| 58 | 2026-11-30 12:42:50 | trajectory | Wrapper NOT-EARNED; raw producer verdict unknown | line 72, `qa-verify` exit 1, overall NOT-EARNED | Approve conditional mechanism-repaired / ambiguity-retained closure after PD-15 validator and trajectory evidence |  |
| 64 | 2026-11-30 12:42:51 | unit | Wrapper NOT-EARNED; raw producer verdict unknown | line 72, `qa-verify` exit 1, overall NOT-EARNED | Approve conditional mechanism-repaired / ambiguity-retained closure after unit-family contract evidence |  |
| 65 | 2026-11-30 12:42:52 | integration | Wrapper NOT-EARNED; raw producer verdict unknown | line 72, `qa-verify` exit 1, overall NOT-EARNED | Approve conditional mechanism-repaired / ambiguity-retained closure after integration-family contract evidence |  |
| 66 | 2026-11-30 12:42:53 | browser E2E | Wrapper NOT-EARNED; raw producer verdict unknown | line 72, `qa-verify` exit 1, overall NOT-EARNED | Approve conditional mechanism-repaired / ambiguity-retained closure after E2E empty-scope and veto controls |  |
| 67 | 2026-11-30 12:42:53 | eval | Wrapper NOT-EARNED; raw producer verdict unknown | line 72, `qa-verify` exit 1, overall NOT-EARNED | Approve conditional mechanism-repaired / ambiguity-retained closure after eval zero-case and malformed-summary controls |  |
| 96 | 2026-11-30 16:27:11 | trajectory | Wrapper NOT-EARNED; retained report confirms producer raw PASS; wrapper/battery overall Fail | line 99, `qa-verify` exit 1, overall Fail | Approve conditional mechanism-repaired closure **with confirmed historical incorrect producer verdict retained** after PD-15 validator and trajectory evidence |  |

All rows remain pending until the owner fills the final column. The recommended disposition is
conditional on the same validator, source identities, independent review, current due-evidence
failure controls and exact-event hashes described in `recovery-procedure.md` and
`recovery-independent-review.md`. A rejection or request to retain any row unresolved is valid;
the validator must preserve that row as blocking. No count-based blanket resolution is allowed.

## Owner approval (2026-12-03)

The owner approved all eleven recommended dispositions in one consolidated approval, conditional
on the installed validator, per-event evidence and independent review. The machine-readable
approval is `owner-dispositions.json`; it does not rewrite this historical table or turn unknown
producer output into product evidence. Any failed condition remains unresolved.
