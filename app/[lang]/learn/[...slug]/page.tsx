import { LearnPage, learnMetadata, learnParams } from "@/components/pages/LearnPage";
import { isLanguage } from "@/lib/i18n/languages";
import { languageOf } from "@/lib/i18n/params";

export const dynamicParams = false;

export const generateStaticParams = ({ params: { lang } }: { params: { lang: string } }) =>
  isLanguage(lang) ? learnParams(lang) : [];

export async function generateMetadata({ params }: PageProps<"/[lang]/learn/[...slug]">) {
  return learnMetadata(await languageOf(params), (await params).slug);
}

export default async function Page({ params }: PageProps<"/[lang]/learn/[...slug]">) {
  return <LearnPage language={await languageOf(params)} slug={(await params).slug} />;
}
