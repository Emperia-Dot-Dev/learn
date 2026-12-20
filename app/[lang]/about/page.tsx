import { AboutPage, aboutMetadata } from "@/components/pages/AboutPage";
import { languageOf } from "@/lib/i18n/params";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  return aboutMetadata(await languageOf(params));
}

export default async function Page({ params }: PageProps<"/[lang]/about">) {
  return <AboutPage language={await languageOf(params)} />;
}
