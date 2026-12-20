import type { Language } from "../i18n/languages";
import { typeset } from "../i18n/typography";
import type { Knowledge } from "./types";

/** Pip's answers in one language, downloaded when the chat is first opened. */
const loaders: Record<Language, () => Promise<{ default: Knowledge }>> = {
  en: () => import("./en"),
  fr: () => import("./fr"),
  ar: () => import("./ar"),
  es: () => import("./es"),
  de: () => import("./de"),
};

export const loadKnowledge = async (language: Language): Promise<Knowledge> => typeset((await loaders[language]()).default, language);
