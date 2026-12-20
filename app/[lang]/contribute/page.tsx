import { ContributePage, contributeMetadata } from "@/components/pages/ContributePage";
import { languageOf } from "@/lib/i18n/params";

export async function generateMetadata({ params }: PageProps<"/[lang]/contribute">) {
  return contributeMetadata(await languageOf(params));
}

export default async function Page({ params }: PageProps<"/[lang]/contribute">) {
  return <ContributePage language={await languageOf(params)} />;
}
