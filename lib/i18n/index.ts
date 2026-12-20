import ar from "./dictionaries/ar";
import de from "./dictionaries/de";
import en, { type Dictionary } from "./dictionaries/en";
import es from "./dictionaries/es";
import fr from "./dictionaries/fr";
import type { Language } from "./languages";
import { typeset } from "./typography";

const dictionaries: Record<Language, Dictionary> = { en, fr: typeset(fr, "fr"), ar, es, de };

export const getDictionary = (language: Language): Dictionary => dictionaries[language];

/** The texts that interactive components need; only these are sent to the browser. */
const clientSections = ["common", "language", "search", "types", "levels", "browser", "markdown", "quiz", "builder", "reader", "pip"] as const;

export type ClientDictionary = Pick<Dictionary, (typeof clientSections)[number]>;

export const clientDictionary = (language: Language): ClientDictionary =>
  Object.fromEntries(clientSections.map((section) => [section, dictionaries[language][section]])) as ClientDictionary;
