import { notFound } from "next/navigation";
import { isLanguage, type Language } from "./languages";

/** The language of a route below `app/[lang]`. */
export async function languageOf(params: Promise<{ lang: string }>): Promise<Language> {
  const { lang } = await params;
  return isLanguage(lang) ? lang : notFound();
}
