import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { I18nProvider } from "@/components/i18n/I18n";
import { Pip } from "@/components/pip/Pip";
import { SearchDialog } from "@/components/search/SearchDialog";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { ThemeScript } from "@/components/site/ThemeScript";
import { getLibrary } from "@/lib/content";
import { clientDictionary, getDictionary } from "@/lib/i18n";
import { languages, type Language } from "@/lib/i18n/languages";
import { site } from "@/lib/site";
import { fontVariables } from "./fonts";

export function siteMetadata(language: Language): Metadata {
  const t = getDictionary(language).meta;
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.fullName}: ${t.tagline}`, template: `%s | ${site.name}` },
    description: t.description,
    applicationName: site.name,
    creator: site.organization.name,
    openGraph: { type: "website", siteName: site.fullName, locale: languages[language].locale.replace("-", "_") },
    twitter: { card: "summary_large_image" },
  };
}

export const siteViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6f0" },
    { media: "(prefers-color-scheme: dark)", color: "#131214" },
  ],
};

/** The frame around every page: document, header, footer and search, in one language. */
export function SiteDocument({ language, children }: { language: Language; children: ReactNode }) {
  const suggestions = getLibrary(language).root.children.map((node) => ({ href: node.route, label: node.title }));
  const { direction } = languages[language];
  return (
    // The theme script sets data-theme before React starts.
    <html lang={language} dir={direction === "rtl" ? "rtl" : undefined} className={fontVariables} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- this is the root layout of the app router */}
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="fixed start-3 top-3 z-50 -translate-y-20 bg-ink px-4 py-2.5 text-paper transition-transform focus:translate-y-0"
        >
          {getDictionary(language).common.skip}
        </a>
        <I18nProvider language={language} t={clientDictionary(language)}>
          <Header language={language} />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer language={language} />
          <SearchDialog suggestions={suggestions} />
          <Pip />
        </I18nProvider>
      </body>
    </html>
  );
}
