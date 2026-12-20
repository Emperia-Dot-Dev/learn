/**
 * Languages with prepared translations. English is the original and has no
 * prefix in its addresses; the others live under /fr, /ar...
 *
 * To add one: add it here, add a dictionary in lib/i18n/dictionaries, and
 * translate the content (docs/TRANSLATING.md).
 */
export const languages = {
  en: { name: "English", direction: "ltr", locale: "en" },
  fr: { name: "Français", direction: "ltr", locale: "fr" },
  // Tunisian Arabic formatting: Arabic month names with Western digits.
  ar: { name: "العربية", direction: "rtl", locale: "ar-TN" },
  es: { name: "Español", direction: "ltr", locale: "es" },
  de: { name: "Deutsch", direction: "ltr", locale: "de" },
} as const;

export type Language = keyof typeof languages;

export const languageCodes = Object.keys(languages) as Language[];
export const translatedLanguages = languageCodes.filter((code) => code !== "en");

export const isLanguage = (value: string | undefined): value is Language =>
  value !== undefined && Object.hasOwn(languages, value);

export const prefixOf = (language: Language) => (language === "en" ? "" : `/${language}`);

/** The same page in another language: `/explore` → `/fr/explore`. */
export const localise = (path: string, language: Language) =>
  language === "en" ? path : path === "/" ? `/${language}` : `/${language}${path}`;

/** Splits an address into its language and the English path behind it. */
export function splitPath(pathname: string): { language: Language; path: string } {
  const [, first, ...rest] = pathname.split("/");
  return isLanguage(first) && first !== "en"
    ? { language: first, path: `/${rest.join("/")}` }
    : { language: "en", path: pathname };
}
