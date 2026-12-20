"use client";

import { createContext, use, useMemo, type ReactNode } from "react";
import type { ClientDictionary } from "@/lib/i18n";
import { localise, type Language } from "@/lib/i18n/languages";

interface I18n {
  language: Language;
  t: ClientDictionary;
  /** Address of a page in the current language. */
  to: (path: string) => string;
}

const Context = createContext<I18n | null>(null);

export function I18nProvider({ language, t, children }: { language: Language; t: ClientDictionary; children: ReactNode }) {
  const value = useMemo(() => ({ language, t, to: (path: string) => localise(path, language) }), [language, t]);
  return <Context value={value}>{children}</Context>;
}

export function useI18n(): I18n {
  const value = use(Context);
  if (!value) throw new Error("useI18n needs an I18nProvider above it.");
  return value;
}
