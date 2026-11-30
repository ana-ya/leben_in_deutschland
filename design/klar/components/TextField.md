# TextField

A labelled single-line input.

**Boundary:** client (`useId`). **Consumer provides:** a visible `label`, optional `hint`, `error` and `icon`, and native input props. All text is in the app language.

States: default (`ink-400` border), hover, focus, error (`aria-invalid` and `aria-describedby`), disabled. The icon and padding use logical properties, so they mirror in RTL.

- Do write errors as "what happened + what to do".
- Do set `inputMode`, `autoComplete` and, for names, `lang`/`spellCheck` that match what the user types.
