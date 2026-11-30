# ProgressBar

Progress through a session or the catalogue.

**Boundary:** server-safe. **Consumer provides:** `value`, `max`, `label`, optional `valueDisplay`, a spoken `valueText` and `labels`/`locale` for the default label and percent formatting (`Intl.NumberFormat`: "42 %" in German, "42%" in English).

`segments` (one entry per question: `todo`, `answered`, `current`, `correct`, `incorrect`) is an **exploratory exam-mode pattern**. Wrong segments are hatched, so they differ from correct ones without colour, and `valueText` must state the counts.
