import { getMessages, LOCALES, supportedLocale, type Locale } from "./messages.ts";

export { LOCALES, supportedLocale };
export const DEFAULT_LOCALE: Locale = "de";
export const LOCALE_STORAGE_KEY = "lid.app-language";

export function getDir(locale: Locale): "ltr" {
  void locale;
  return "ltr";
}

export function readStoredLocale(value: string | null): Locale {
  return value && supportedLocale(value) ? value : DEFAULT_LOCALE;
}

export function messageFor(locale: Locale) {
  return getMessages(locale);
}
