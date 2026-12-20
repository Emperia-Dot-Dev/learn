import type { ReactNode } from "react";
import { SiteDocument, siteMetadata, siteViewport } from "@/components/site/SiteDocument";
import "../globals.css";

export const metadata = siteMetadata("en");
export const viewport = siteViewport;

/** English is the original language and has no prefix in its addresses. */
export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <SiteDocument language="en">{children}</SiteDocument>;
}
