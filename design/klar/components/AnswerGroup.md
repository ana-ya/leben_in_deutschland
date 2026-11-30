# AnswerGroup

The radio group that owns answer selection: it labels the options by the question, manages focus, and keeps the learner's choice through reveal.

**Boundary:** client. **Consumer provides:** `labelledBy` (id of the question stem) or `label`; `value`/`onChange` (controlled) or `defaultValue`; `revealed` and `correctValue` after checking; AnswerOptions as children. Optional `contentLang` (defaults to the provider's, `"de"`), `labels` and `letterShortcuts`.

Keyboard, following the WAI-ARIA radio group pattern:

| Key | Before reveal | After reveal (`aria-readonly`) |
| --- | --- | --- |
| Tab / Shift+Tab | one stop: the selected option, else the first | the selected option |
| ↓ → / ↑ ← | move focus **and select** (↔ mirror in RTL) | move focus only |
| Home / End | first / last, and select | first / last |
| Space / Enter | select the focused option | no change |
| A–D, 1–4 | only with `letterShortcuts`, and only while focus is in the group | no change |

Selection semantics: `aria-checked` always reflects the learner's choice, including after reveal. Results are added to each option's name ("Antwort C: Der Bundesrat, Falsch · Deine Antwort"), and nothing about the choice is lost.

- Do keep `letterShortcuts` off unless the screen has no text input; it is off by default.
- Don't disable options after reveal; read-only keeps them reviewable by keyboard and screen reader.
