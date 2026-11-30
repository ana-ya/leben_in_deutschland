# IconButton

A 48×48 icon-only button with a required accessible name; becomes a toggle when given `pressed`.

**Boundary:** shared. **Consumer provides:** `icon`, `label` in the app language (becomes `aria-label` and tooltip), `onClick`, and optional `pressed` and `variant` (`quiet`, `outline`, `inverse`).

The question tools shown in previews (read aloud, bookmark) are **exploratory examples**, not approved features. Put any such tools in QuestionCard's `tools` slot.

- Do use `variant="inverse"` on `surface-inverse`; focus switches to `focus-ring-inverse`.
- Don't use an IconButton for a primary action.
