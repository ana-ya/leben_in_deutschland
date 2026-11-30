# Card

The container for topics, Bundesländer, stats and tips. Becomes one large tap target with `href` or `onClick`.

**Boundary:** server-safe when static or given `href`; client when given `onClick`. **Consumer provides:** `title`, optional `eyebrow`, `description`, `aside` (ProgressRing, Badge) and `children`, all in the app language.

Variants: default, `sunken`, `inverse`; `size="lg"` for heroes. On narrow screens the `aside` wraps below the title instead of squeezing it, and long titles hyphenate.

- Do make the whole card the link; don't nest buttons inside an interactive card.
- Don't stack cards inside cards.
