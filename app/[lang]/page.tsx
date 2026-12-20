import { HomePage } from "@/components/pages/HomePage";
import { alternates } from "@/lib/i18n/metadata";
import { languageOf } from "@/lib/i18n/params";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  return { alternates: alternates(await languageOf(params), "/") };
}

export default async function Page({ params }: PageProps<"/[lang]">) {
  return <HomePage language={await languageOf(params)} />;
}
