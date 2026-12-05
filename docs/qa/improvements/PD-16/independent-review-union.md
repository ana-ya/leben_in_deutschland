# PD-16 union repair — independent review

Status: RED regression found; corrective patch pending. The executed GREEN
evidence before this finding is `green-two-archive-union.txt`; the active
inventory RED is `red-active-inventory-regression.txt`.

Scope is limited to the reviewed archive union, explicit current-part binding,
and the existing incremental consumer. Global/default/release acceptance remains
unchanged. NFR-7 is retained as an explicit NOT-EARNED obligation; no waiver or
synthetic timing evidence is introduced.
