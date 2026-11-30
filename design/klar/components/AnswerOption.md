# AnswerOption

One answer inside AnswerGroup: a letter tile, the answer text in the learning language, and after reveal a result label in the app language.

**Boundary:** client. **Consumer provides:** `value`, `letter` and the answer text. Its state comes from the group and can't be set directly.

| Derived state | When | Shows |
| --- | --- | --- |
| default | not chosen | white, `ink-400` border, 4px bottom edge |
| selected | chosen, not revealed | `ink-900` border, ink letter tile |
| correct | revealed, this is the right answer | green, check tile; "Richtig · Deine Antwort" if chosen, else "Richtige Antwort" |
| incorrect | revealed, chosen and wrong | red, x tile, "Falsch · Deine Antwort" |
| dimmed | revealed, neither chosen nor right | quiet border, secondary text |

The chosen option also keeps a 2px ink ring after reveal, so "your answer" is visible without colour. Result words, icons and the ring together carry the meaning.

Text expansion: the result label sits beside the answer when it fits and drops below it on narrow screens. Long German answers hyphenate (they carry `lang="de"`) and never truncate.
