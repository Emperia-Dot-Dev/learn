import { quizKeyResponse, quizParams } from "@/lib/content/responses";
import { translatedLanguages } from "@/lib/i18n/languages";
import { languageOf } from "@/lib/i18n/params";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  translatedLanguages.flatMap((lang) => quizParams(lang).map(({ slug }) => ({ lang, slug })));

export async function GET(_request: Request, { params }: RouteContext<"/[lang]/quiz-key/[...slug]">) {
  return quizKeyResponse(await languageOf(params), (await params).slug);
}
