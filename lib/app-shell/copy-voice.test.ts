import { describe, expect, it } from "vitest";
import { LOCALES, getMessages, languageNames, type Locale } from "./messages.ts";

// @trace NFR-26
// Klar voice, automated part (app-shell spec "Slice 2 UI copy follows the Klar voice"):
// no emoji and digits instead of number words. Tone (du/вы, sentence case,
// verb-first buttons, A2-B1) is graded by the copy-tone eval, not here.

type Entry = { path: string; value: string };

function catalogueEntries(value: unknown, prefix = ""): Entry[] {
  if (typeof value === "string") return [{ path: prefix, value }];
  if (Array.isArray(value)) return value.flatMap((child, index) => catalogueEntries(child, `${prefix}[${index}]`));
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => catalogueEntries(child, prefix ? `${prefix}.${key}` : key));
  }
  return [];
}

function allCatalogueEntries(): Array<Entry & { locale: Locale }> {
  return LOCALES.flatMap((locale) => [
    ...catalogueEntries(getMessages(locale)).map((entry) => ({ ...entry, locale })),
    { path: `languageNames.${locale}`, value: languageNames[locale], locale },
  ]);
}

const PICTOGRAPHIC = /\p{Extended_Pictographic}/u;

function emojiHits(entries: Entry[]): Entry[] {
  return entries.filter((entry) => PICTOGRAPHIC.test(entry.value));
}

// Committed list of spelled-out number words 1 to 12, with the inflected forms
// that precede a noun. German "ein/eine/einen" are excluded because they are
// also the indefinite article ("eins" stays); the spec scenario records this.
const NUMBER_WORDS: Record<Locale, string[]> = {
  de: ["eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"],
  en: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"],
  ru: [
    "один", "одна", "одно", "одни", "одного", "одной", "одну", "одним", "одному", "одном",
    "два", "две", "двух", "двум", "двумя", "три", "трёх", "трех", "трём", "трем", "тремя",
    "четыре", "четырёх", "четырех", "четырём", "четырем", "четырьмя",
    "пять", "пяти", "пятью", "шесть", "шести", "шестью", "семь", "семи", "семью", "восемь", "восьми", "восемью",
    "девять", "девяти", "девятью", "десять", "десяти", "десятью", "одиннадцать", "одиннадцати", "двенадцать", "двенадцати",
  ],
};

// Count nouns (word starts) the app counts or will count.
const COUNT_NOUNS: Record<Locale, string[]> = {
  de: ["frage", "antwort", "pdf", "thema", "themen", "tag", "minute", "sekunde", "schritt", "datei", "bild", "punkt", "fehler", "versuch", "prüfung", "sprache", "stunde", "woche", "monat", "mal", "land", "länder"],
  en: ["question", "answer", "pdf", "topic", "day", "minute", "second", "step", "file", "image", "point", "mistake", "error", "attempt", "exam", "language", "hour", "week", "month", "time", "state"],
  ru: ["вопрос", "ответ", "pdf", "тем", "день", "дня", "дней", "минут", "секунд", "шаг", "файл", "изображен", "балл", "ошиб", "попыт", "экзамен", "язык", "час", "недел", "месяц", "раз", "земл"],
};

const WORD = /[\p{L}\p{N}-]+/gu;

// A listed number word directly before a count noun ("zwei Fragen"); one
// modifier word in between is also flagged ("two source PDFs"), which is
// stricter than the spec's "directly before". German compounds put the counted
// noun last ("Übungsfragen", "Quell-PDFs"), so German matches the last
// hyphen part anywhere in the word; English and Russian match word starts.
function isCountNoun(locale: Locale, word: string): boolean {
  if (locale === "de") {
    const last = word.split("-").at(-1)!;
    return COUNT_NOUNS.de.some((noun) => last.startsWith(noun) || last.includes(noun));
  }
  return COUNT_NOUNS[locale].some((noun) => word.startsWith(noun));
}

function numberWordHits(entries: Array<Entry & { locale: Locale }>): Array<Entry & { phrase: string }> {
  const hits: Array<Entry & { phrase: string }> = [];
  for (const entry of entries) {
    const words: string[] = entry.value.toLowerCase().match(WORD) ?? [];
    words.forEach((word, index) => {
      if (!NUMBER_WORDS[entry.locale].includes(word)) return;
      for (const next of words.slice(index + 1, index + 3)) {
        if (isCountNoun(entry.locale, next)) {
          hits.push({ ...entry, phrase: words.slice(index, words.indexOf(next, index) + 1).join(" ") });
          return;
        }
      }
    });
  }
  return hits;
}

describe("Klar voice in the UI catalogues (NFR-26)", () => {
  const entries = allCatalogueEntries();

  it("scans every value of all three catalogues", () => {
    expect(new Set(entries.map((entry) => entry.locale))).toEqual(new Set(LOCALES));
    expect(entries.length).toBeGreaterThan(60);
  });

  it("No emoji: 0 Extended_Pictographic matches", () => {
    expect(emojiHits(entries)).toEqual([]);
  });

  it("No emoji: the detector flags a planted emoji", () => {
    expect(emojiHits([{ path: "planted", value: "Weiter 👉" }])).toHaveLength(1);
  });

  it("Digits, not number words: 0 number words before a count noun", () => {
    expect(numberWordHits(entries)).toEqual([]);
  });

  it("Digits, not number words: the detector flags planted phrases in all three languages", () => {
    const planted = [
      { path: "planted", locale: "de" as const, value: "Du hast zwei Fragen offen." },
      { path: "planted", locale: "en" as const, value: "Download the two source PDFs." },
      { path: "planted", locale: "ru" as const, value: "Осталось два вопроса." },
    ];
    expect(numberWordHits(planted).map((hit) => hit.phrase)).toEqual(["zwei fragen", "two source pdfs", "два вопроса"]);
    expect(numberWordHits([{ path: "ok", locale: "de", value: "Du hast 2 Fragen offen." }])).toEqual([]);
  });

  it("Digits, not number words: the detector flags compounds, inflections and time nouns", () => {
    const planted = [
      { path: "planted", locale: "de" as const, value: "Lade die zwei Quell-PDFs herunter." },
      { path: "planted", locale: "de" as const, value: "Noch zwei Übungsfragen." },
      { path: "planted", locale: "de" as const, value: "In zwei Wochen." },
      { path: "planted", locale: "en" as const, value: "Try again in two weeks." },
      { path: "planted", locale: "ru" as const, value: "Из пяти вопросов." },
      { path: "planted", locale: "ru" as const, value: "Ещё одну попытку." },
      { path: "planted", locale: "ru" as const, value: "Два раза." },
    ];
    expect(numberWordHits(planted)).toHaveLength(planted.length);
    expect(numberWordHits([{ path: "ok", locale: "de", value: "Lade die beiden Quell-PDFs herunter." }])).toEqual([]);
  });
});
