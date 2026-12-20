import { languages, type Language } from "./languages";

/** Text for each plural form a language has; `other` covers the rest. */
export type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** Replaces `{name}` placeholders. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));

/** Picks the plural form for a number: Arabic has six, French treats 0 as singular. */
export function count(language: Language, value: number, forms: Plural): string {
  const rule = new Intl.PluralRules(languages[language].locale).select(value);
  return fill(forms[rule] ?? forms.other, { count: value });
}

/** Fixed locale and time zone, so the server and the browser print the same text. */
export const formatDate = (language: Language, iso: string) =>
  new Intl.DateTimeFormat(languages[language].locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

/** Cuts `before [link] after` into its three parts. */
export function splitLink(text: string): [before: string, link: string, after: string] {
  const [, before = text, link = "", after = ""] = /^([^[]*)\[([^\]]*)\]([\s\S]*)$/.exec(text) ?? [];
  return [before, link, after];
}
