"use client";

import { createContext, use, useEffect, useMemo, type ReactNode } from "react";
import type { ClientDictionary } from "@/lib/i18n";
import { RIGHT_TO_LEFT_COPY } from "@/lib/i18n/google";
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

  // Google changes the page before React starts, so React renders it again and
  // drops the direction that the theme script had set.
  useEffect(() => {
    if (new RegExp(RIGHT_TO_LEFT_COPY).test(window.location.href)) document.documentElement.dir = "rtl";
  }, []);

  return <Context value={value}>{children}</Context>;
}

export function useI18n(): I18n {
  const value = use(Context);
  if (!value) throw new Error("useI18n needs an I18nProvider above it.");
  return value;
}
