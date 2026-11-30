# Chip

A toggle button for filters (topic area, Bundesland, wrong answers).

**Boundary:** shared. **Consumer provides:** label, `selected`, `onToggle(next)`, optional `icon` and `count`. Selected chips fill with ink and show a check; `aria-pressed` reflects the state.

Text expansion: labels wrap to two lines inside the chip; the corner radius keeps the pill shape at one line and softens to a rounded rectangle at two.

- Do wrap a set in `role="group"` with an `aria-label` in the app language.
