# QuestionCard

A **reference composition**, not a product screen: it shows how the components combine for one question, with German content inside an app in another language.

**Boundary:** client. **Consumer provides:** `question`, `options`, `correctIndex`, optional `explanation` (+ `explanationLang`), `category`/`categoryLabel`, `index`/`total`, `contentLang` (default `"de"`), `labels`, `onAnswer(correct, index)`, `onNext()`.

Language model:

- Stem and options render with `lang={contentLang}`, German by default.
- Chrome ("Antwort prüfen", "Question 12 of 33", feedback titles) comes from the app language via KlarProvider or `labels`.
- `assist` = `{ content, lang, dir?, title? }`: optional learning-language help (a gloss, a simplified German version, a translation from your own source) with its own `lang` and `dir`. It shows only when you pass it. There is no per-question translation toggle; whether and how assistance appears is a product decision.
- `tools` is an empty slot. Read-aloud, bookmarks and similar are exploratory and not built in.

Flow, an exploratory learn-mode sketch: choose → "Antwort prüfen" (if nothing is chosen, an inline message appears, linked to the group, and focus returns to it) → reveal (the choice is kept; focus moves to "Weiter") → "Weiter".
