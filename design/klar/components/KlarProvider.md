# KlarProvider

Sets the **app language** (UI chrome, feedback, screen-reader text) separately from the **learning language** (questions and answers, German by default), and supplies the messages that client components render.

**Boundary:** client. **Consumer provides:** `locale` (e.g. `"ru"`), optional `dir` (defaults to `getDir(locale)`), `contentLang` (default `"de"`), and `messages` overrides.

The preview is a localization lab: switch the app language (de, en, ru, uk) and the width (320px, 360px, full) to see every component with long real-world labels. The exam content stays German throughout. The label above the answers uses `messages.learningLanguage('de')`, which gives "Lernsprache: Deutsch", "Learning language: German", "Язык обучения: немецкий" or "Мова навчання: німецька".

- Do set `<html lang dir>` from the same locale; KlarProvider does not render a wrapper element.
- Do name the learning language with `messages.learningLanguage(contentLang)`; never hard-code "Lernsprache: Deutsch".
- Do keep `contentLang="de"`: the test is in German, and translation is assistance, not a replacement.
- Server-safe components can't read the provider. Pass them `labels={resolveMessages(locale)}` (Next.js) or `labels={Klar.messages.ru}` (bundle).
- Don't pass message objects (they contain plural functions) from a Server Component into a client component. Pass the `locale` string instead.
