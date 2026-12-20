import type { Language } from "./languages";

const french = (text: string) => text.replace(/ (?=[:;?!»%])/g, "\u00a0").replace(/« /g, "«\u00a0");

/**
 * French puts a space before : ; ? ! and inside « ». It must not break, or a
 * line could start with a lone colon. Works on a text or on everything in an
 * object; other languages are returned as they are.
 */
export function typeset<T>(value: T, language: Language): T {
  if (language !== "fr") return value;
  if (typeof value === "string") return french(value) as T;
  if (Array.isArray(value)) return value.map((item) => typeset(item, language)) as T;
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, typeset(item, language)])) as T;
  }
  return value;
}
