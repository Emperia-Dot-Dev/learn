import type { TranslationInfo } from "../content/translation";
import { languages, type Language } from "./languages";

/**
 * Direction of an entry's own text. Untranslated pages are English; on the
 * English site the browser decides, since examples may be in any language.
 */
export const directionOf = (language: Language, translation?: TranslationInfo): "ltr" | "rtl" | "auto" =>
  language === "en" ? "auto" : translation?.state === "missing" ? "ltr" : languages[language].direction;
