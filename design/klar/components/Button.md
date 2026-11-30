# Button

Triggers an action. `primary` (ink, with a tactile bottom edge) is the one thing the screen is for.

**Boundary:** shared (no hooks; client only when a client parent passes `onClick`). **Consumer provides:** a verb-first label in the app language, `onClick` or `href`, and optional `iconLeft`/`iconRight`. Button has **no built-in text**: while `loading`, swap the label yourself ("Wird gespeichert").

| Variant | Use |
| --- | --- |
| `primary` | The main action. **One per view.** |
| `accent` | Signal yellow. Only for a celebratory start. Never beside a primary. |
| `secondary` | Alternatives: "Später", "Zurück". |
| `ghost` | Low-priority escapes. Underlined, so it reads as an action without colour. |
| `danger` | Destructive actions, behind a confirmation. |

States: hover, pressed (sinks 3px onto its edge), focus (3px `focus-ring`), `loading` (spinner and `aria-busy`), `disabled` (`aria-disabled`, so it stays focusable).

Text expansion: the label wraps at spaces onto a second line rather than overflowing, and the height grows from `control-md`/`control-lg`. Labels are not hyphenated.

- Do use `size="lg"` + `fullWidth` for the sticky bottom CTA on mobile.
- Do budget for about 40% longer labels than German; Russian and Ukrainian often run 20–40% longer than English.
- Don't put two `primary` buttons, or a `primary` and an `accent`, side by side.
