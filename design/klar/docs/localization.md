# Localization

Klar keeps two languages apart and never lets one stand in for the other.

| | App language | Learning language |
| --- | --- | --- |
| What | Navigation, buttons, feedback, hints, screen-reader text | Exam content: question stems, answers, official terms |
| Set by | `KlarProvider locale` (and `<html lang dir>`) | `KlarProvider contentLang`, default `"de"` |
| Examples | "Проверить ответ", "Question 12 of 33" | "Wer wählt den Bundeskanzler?" |
| Translated? | Yes, fully | No. Help is optional *assistance* beside it |

**Learning-language assistance** is anything that helps a learner understand German content: a translation, a gloss, a simplified German paraphrase. In Klar it is a slot, QuestionCard's `assist = { content, lang, dir }`, rendered in its own panel with its own `lang` and `dir`. Components never require per-question translation controls. Whether help appears always, on demand, or never, and where its text comes from, is a product decision for later.

Exploratory, not approved: translation, read-aloud, bookmarks, exam modes and gamification appear in previews only as patterns to evaluate.

## Built-in strings

Every string a component renders by itself lives in a `KlarMessages` object (`Klar.messages` in the bundle, `messages.ts` in the Next.js port). German is the default, and English, Russian and Ukrainian are complete reference sets. All other text (button labels, titles, hints) is passed in as props, already translated.

| Key | de | en | ru | uk |
| --- | --- | --- | --- | --- |
| `check` | Antwort prüfen | Check answer | Проверить ответ | Перевірити відповідь |
| `next` | Weiter | Next | Далее | Далі |
| `questionOf(12,33)` | Frage 12 von 33 | Question 12 of 33 | Вопрос 12 из 33 | Питання 12 з 33 |
| `resultCorrect` / `resultIncorrect` | Richtig / Falsch | Correct / Incorrect | Верно / Неверно | Правильно / Неправильно |
| `yourAnswer` / `correctAnswer` | Deine Antwort / Richtige Antwort | Your answer / Correct answer | Ваш ответ / Правильный ответ | Ваша відповідь / Правильна відповідь |
| `streakUnit(n)` | Tag, Tage | day, days | день, дня, дней | день, дні, днів |
| `learningLanguage('de')` | Lernsprache: Deutsch | Learning language: German | Язык обучения: немецкий | Мова навчання: німецька |

Klar 1.2 adds the strings its new patterns render: `close`, the six status labels (`statusCorrect` … `statusOpenLong`), `timeLeft`, `noTimeLimit`, `timeWarning`, and the navigator labels (`navigatorTile`, `navigatorAnswered`, `navigatorDone`, `navigatorOpen`, `navigatorCurrent`), in all four sets.

Address form: German uses *du*, matching the learning-app convention. Russian and Ukrainian use the polite *вы* / *ви* for adult learners. Revisit this with native-speaking reviewers.

The language name in `learningLanguage` comes from `Intl.DisplayNames` in the app language. It always names the learning language (German) and is always written in the app language, so it carries the app's `lang`, not `lang="de"`. It is lowercase in Russian and Ukrainian, as those languages write language names.

Plurals use `Intl.PluralRules`, so Russian and Ukrainian get their one/few/many forms. Percentages use `Intl.NumberFormat` ("42 %" in German, "42%" in English).

**How to configure:**

- **Client components** (AnswerGroup, AnswerOption, QuestionCard, TextField) read `KlarProvider`, and a `labels` prop overrides single keys.
- **Server-safe components** (ProgressBar, ProgressRing, StreakCounter, Achievement, Badge, Card, Feedback) don't read context. Pass `labels={resolveMessages(locale)}` in Next.js, or `labels={Klar.messages.ru}` in the bundle.
- **Next.js:** messages contain functions, so they can't cross the server→client boundary. From a Server Component, give `KlarProvider` the `locale` string; the client imports the messages itself.
- **next-intl or another library:** map your ICU messages into a `KlarMessages` object in one client module, and pass it as `messages`.

## Language attributes

- Set `<html lang={locale} dir={getDir(locale)}>` from the app language.
- AnswerGroup, the question stem and quoted answers carry `lang={contentLang}`, so screen readers switch to German pronunciation and the browser hyphenates German correctly (WCAG 3.1.2).
- The assist panel carries its own `lang` and `dir`. A Farsi or Arabic assist inside a German question reads right to left.
- Screen-reader prefixes and result labels inside an option carry the app language (`lang={messages.locale}`), so "Ответ A:" isn't read with German phonetics.

## Scripts and fonts

Bricolage Grotesque and Atkinson Hyperlegible Next cover Latin only (verified against their font files). Klar adds **Golos Text** as the Cyrillic companion in both stacks:

- `display`: Bricolage Grotesque → Golos Text
- `body`: Atkinson Hyperlegible Next → Golos Text

The browser falls back per glyph, so Latin always renders in the brand faces and Cyrillic in Golos Text, which was designed for screen legibility in Russian and Ukrainian. In Next.js, load Golos with `subsets: ['cyrillic', 'cyrillic-ext']` only, and set `adjustFontFallback: false` on the two Latin faces (see `fonts.ts`). Otherwise next/font inserts a local Arial between them and Golos, and Cyrillic renders in Arial.

Assistance in other scripts (Arabic, Persian, Tigrinya and others) falls back to system fonts until a matching face is added. Add one per script to the end of the `body` stack.

## Wrapping and hyphenation

Klar treats text in two classes. The rules are the same in `bundle.css` and in the Tailwind theme (`text-running` and `text-label-wrap` utilities, plus base defaults on headings, paragraphs and buttons).

| | Running text | Short labels |
| --- | --- | --- |
| Where | question stems, answers, explanations, card titles and descriptions, field labels and hints, feedback, assist panel | buttons, chips, badges, eyebrows, answer result tags |
| Hyphenation | `hyphens: auto` by the element's `lang`, but only for words of 10+ letters with at least 4 letters on each side (`hyphenate-limit-chars: 10 4 4`) | none (`hyphens: manual`); soft hyphens you insert are honoured |
| Line breaking | `text-wrap: pretty` (no one-word last lines); headings `text-wrap: balance` | `text-wrap: balance` (two even lines instead of one long and one short) |
| Last resort | `overflow-wrap: break-word`: a word longer than the line breaks without a hyphen | same |

What this means per language:

- **German:** long compounds break at a syllable with a hyphen ("Bundestags­abgeordneten", "Staats­angehörigkeits­recht"), while short words like "Volk" or "Frage" never do. Exam content must carry `lang="de"`, or the browser can't hyphenate it.
- **Russian and Ukrainian:** words under 10 letters ("вопросы", "питання") are never split. Long inflected words ("натурализации", "відповідальність") may be. A Cyrillic word is never split before 4 letters or with fewer than 4 left over.
- **English:** the same thresholds, so frequent short words never hyphenate.
- Browsers hyphenate only languages they have dictionaries for. Chrome, Edge, Safari and Firefox cover German, English, Russian and Ukrainian on current desktop and mobile systems. Where a dictionary is missing, words wrap whole and break without a hyphen only if they can't fit.

Text conventions (follow them in every translation):

1. Keep a number attached to its word with a no-break space (U+00A0): "Frage 12 von 33", "Вопрос 12 из 33", "7 Tage". The built-in messages already do this.
2. Russian and Ukrainian: a no-break space before an em dash ("Правильный ответ — B"), so the dash never starts a line.
3. Don't hand-insert line breaks or hyphens into translations. If one long word in a short label must break at a fixed point, use a soft hyphen (U+00AD), never a visible hyphen.
4. Never truncate exam content or answers with ellipses, and never shrink text to fit.
5. Nothing has a fixed width or height around text. Controls use `min-block-size`, so a label may wrap to two lines.
6. Side-by-side pairs wrap: the Card `aside` drops below the title, the answer result tag drops below the answer, and progress label and value stack.
7. Budget about 40% more space than German for UI labels. Russian and Ukrainian are often 20–40% longer than English.
8. Layout uses logical properties, and directional icons mirror under `dir="rtl"`.

## Validation

Run against the live previews with the real fonts (Golos Text loaded with Cyrillic subsets only, as in production), in Chromium, at 320px and 360px wide:

- **Localization lab** (KlarProvider preview) in German, English, Russian and Ukrainian, with long labels in each:
  - "Повторить вопросы о федеральной земле", "Законодательство о гражданстве и требования к натурализации", "Mecklenburg-Vorpommern"
  - A 13-word German answer option
- **Every component preview** at both widths
- After the wrapping refinement and the localized learning-language label, the full suite was rerun

Each run checks that the page doesn't scroll sideways, no element extends past the viewport, and no text is clipped.

| Preview | 320px | 360px |
| --- | --- | --- |
| Localization lab · de / en / ru / uk | pass ×4 | pass ×4 |
| All 15 component previews | pass ×15 | pass ×15 |

Result: 38 of 38 runs pass. An axe-core WCAG 2.2 A/AA scan of all 16 previews (the lab in Ukrainian) reports no violations. Rerun both after changing a component; the lab's URL hash (`#ru-320`) opens a given language and width.
