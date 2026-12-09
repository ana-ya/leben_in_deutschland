import type { Locale } from "./messages.ts";

// TabBar labels wrap inside 80 px cells at 320 px. Browsers without a hyphenation dictionary for
// the app language (Linux Chromium and WebKit in CI run 48276570234) otherwise fall back to
// anywhere-breaks ("Einstellunge / n"). Soft hyphens mark the correct syllable breaks; they are
// invisible unless the label wraps there. Presentation only: the catalogue text stays plain.
const SHY = "­";
const BREAKS: Record<Locale, Record<string, string[]>> = {
  de: { Themen: ["The", "men"], Fortschritt: ["Fort", "schritt"], Einstellungen: ["Ein", "stel", "lun", "gen"] },
  en: { Topics: ["Top", "ics"], Progress: ["Pro", "gress"], Settings: ["Set", "tings"] },
  ru: { Главная: ["Глав", "ная"], Прогресс: ["Про", "гресс"], Настройки: ["На", "строй", "ки"] },
};

export function navLabelWithBreaks(locale: Locale, label: string): string {
  return label
    .split(/(\s+)/)
    .map((word) => BREAKS[locale][word]?.join(SHY) ?? word)
    .join("");
}
