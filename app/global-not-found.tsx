import type { Metadata } from "next";
import { NotFoundPage } from "@/components/pages/NotFoundPage";
import { ThemeScript } from "@/components/site/ThemeScript";
import { fontVariables } from "@/components/site/fonts";
import { getDictionary } from "@/lib/i18n";
import { languageCodes, type Language } from "@/lib/i18n/languages";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { github } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = { title: "Page not found | Learn X", robots: { index: false } };

/**
 * One 404 page serves every unknown address, so the language is only known in
 * the browser. It gets the few texts it needs in all languages.
 */
export default function GlobalNotFound() {
  const texts = Object.fromEntries(
    languageCodes.map((code) => {
      const t = getDictionary(code);
      return [code, { ...t.notFound, home: t.common.home, browse: t.home.browse, add: t.home.add }];
    }),
  ) as Record<Language, Dictionary["notFound"] & { home: string; browse: string; add: string }>;
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <NotFoundPage texts={texts} reportUrl={github.issuesUrl} />
      </body>
    </html>
  );
}
