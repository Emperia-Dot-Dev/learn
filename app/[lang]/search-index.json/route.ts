import { searchIndexResponse } from "@/lib/content/responses";
import { translatedLanguages } from "@/lib/i18n/languages";
import { languageOf } from "@/lib/i18n/params";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => translatedLanguages.map((lang) => ({ lang }));

export async function GET(_request: Request, { params }: RouteContext<"/[lang]/search-index.json">) {
  return searchIndexResponse(await languageOf(params));
}
