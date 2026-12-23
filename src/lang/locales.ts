export const urlLocales = ["en", "ru", "ua", "es", "pl", "de", "fr"] as const;
export type UrlLocale = typeof urlLocales[number];
export type Locale = Exclude<UrlLocale, "ua"> | "uk";

export function isUrlLocale(value: string): value is UrlLocale {
  return urlLocales.includes(value as UrlLocale);
}

export function toLocale(value: UrlLocale): Locale {
  return value === "ua" ? "uk" : value;
}

export function toUrlLocale(value: Locale): UrlLocale {
  return value === "uk" ? "ua" : value;
}

export const locales = urlLocales.map(toLocale);

export const languageNames: Record<Locale, string> = {
  en: "English",
  ru: "Русский",
  uk: "Українська",
  es: "Español",
  pl: "Polski",
  de: "Deutsch",
  fr: "Français",
};

export const htmlLang: Record<Locale, string> = {
  en: "en-US",
  ru: "ru-RU",
  uk: "uk-UA",
  es: "es-ES",
  pl: "pl-PL",
  de: "de-DE",
  fr: "fr-FR",
};
