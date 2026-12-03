export const LOCALES = ["de", "en", "ru"] as const;
export type Locale = (typeof LOCALES)[number];

export type AppMessages = {
  productName: string;
  contentLanguage: string;
  navigation: { start: string; topics: string; progress: string; settings: string; label: string };
  shell: { skip: string; language: string; languageButton: string; placeholder: string };
  setup: {
    title: string;
    body: string;
    steps: readonly string[];
    reload: string;
    warning: string;
  };
  languageDialog: { title: string; note: string; close: string };
};

const catalogue: Record<Locale, AppMessages> = {
  de: {
    productName: "Leben in Deutschland",
    contentLanguage: "Lernsprache: Deutsch",
    navigation: { label: "Hauptnavigation", start: "Start", topics: "Themen", progress: "Fortschritt", settings: "Einstellungen" },
    shell: { skip: "Zum Inhalt springen", language: "Sprache der App", languageButton: "DE – Sprache: Deutsch", placeholder: "Dieser Bereich wird in einer späteren Version ergänzt." },
    setup: { title: "Inhalte fehlen", body: "Die Fragen sind auf diesem Computer noch nicht vorbereitet. Lade die beiden Quell-PDFs herunter und starte den Import wie in der README beschrieben.", steps: ["Lege den BAMF-Katalog und die Antwort-PDF in den Quellenordner.", "Führe npm run content:ingest aus.", "Lade die App neu."], reload: "Neu laden", warning: "Inhalte konnten nicht geladen werden." },
    languageDialog: { title: "Sprache der App", note: "Die Prüfungsfragen bleiben immer auf Deutsch.", close: "Schließen" },
  },
  en: {
    productName: "Leben in Deutschland",
    contentLanguage: "Learning language: German",
    navigation: { label: "Main navigation", start: "Start", topics: "Topics", progress: "Progress", settings: "Settings" },
    shell: { skip: "Skip to content", language: "App language", languageButton: "EN – App language: English", placeholder: "This area will be added in a later version." },
    setup: { title: "Content missing", body: "The questions are not set up on this computer yet. Download the two source PDFs and run the import, as described in the README.", steps: ["Put the BAMF catalogue and the answer PDF in the source folder.", "Run npm run content:ingest.", "Reload the app."], reload: "Reload", warning: "The content could not be loaded." },
    languageDialog: { title: "App language", note: "Exam questions always stay in German.", close: "Close" },
  },
  ru: {
    productName: "Leben in Deutschland",
    contentLanguage: "Язык обучения: немецкий",
    navigation: { label: "Главная навигация", start: "Главная", topics: "Темы", progress: "Прогресс", settings: "Настройки" },
    shell: { skip: "Перейти к содержимому", language: "Язык приложения", languageButton: "RU – Язык приложения: русский", placeholder: "Этот раздел появится в следующей версии." },
    setup: { title: "Нет содержимого", body: "Вопросы на этом компьютере ещё не подготовлены. Скачайте оба исходных PDF и запустите импорт, как описано в README.", steps: ["Положите каталог BAMF и PDF с ответами в папку источников.", "Выполните npm run content:ingest.", "Перезагрузите приложение."], reload: "Перезагрузить", warning: "Не удалось загрузить содержимое." },
    languageDialog: { title: "Язык приложения", note: "Вопросы экзамена всегда остаются на немецком.", close: "Закрыть" },
  },
};

export function supportedLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function getMessages(locale: Locale): AppMessages {
  return catalogue[locale];
}

export const languageNames: Record<Locale, string> = { de: "Deutsch", en: "English", ru: "Русский" };
