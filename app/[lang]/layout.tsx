import { SiteDocument, siteMetadata, siteViewport } from "@/components/site/SiteDocument";
import { translatedLanguages } from "@/lib/i18n/languages";
import { languageOf } from "@/lib/i18n/params";
import "../globals.css";

/** Only the languages we translate exist; /en and anything else is a 404 or a redirect. */
export const dynamicParams = false;

export const generateStaticParams = () => translatedLanguages.map((lang) => ({ lang }));

export const viewport = siteViewport;

export async function generateMetadata({ params }: LayoutProps<"/[lang]">) {
  return siteMetadata(await languageOf(params));
}

export default async function TranslatedLayout({ children, params }: LayoutProps<"/[lang]">) {
  return <SiteDocument language={await languageOf(params)}>{children}</SiteDocument>;
}
