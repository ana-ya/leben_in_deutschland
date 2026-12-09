# Owner approval — earn NFR-26, NFR-27 and NFR-31 in slice 2 (2026-12-09)

Owner, in chat: "earn them in slice 2, go ahead". This answered a plan that proposed:

1. Earn NFR-26, NFR-27 and NFR-31 in slice 2 instead of moving them; due dates and gates unchanged.
2. Split NFR-27 by scenario: the two UI-catalogue scenarios are earned in slice 2; the S1 Bundesland list
   scenario stays with onboarding (slice 4), where the welcome screen is built.
3. Change the integrity-locked `quality/eval-baseline.json` only to ADD the `copy-tone` dimension (tighten-only,
   `check-eval-ratchet --update`), as part of earning NFR-26 under the PD-16 incremental acceptance, with an
   independent review and an integrity reseal.

The archived slice 2 delta (`openspec/changes/archive/2026-12-03-add-app-shell/`, branch `slice/2-app-shell`,
not merged) gains the three slice 2 requirements because the PD-16 checker binds scenario parts only from the
reviewed archive specs; the baseline spec is synced the same way `openspec archive` would.
