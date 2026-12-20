import { ExplorePage, exploreMetadata } from "@/components/pages/ExplorePage";
import { languageOf } from "@/lib/i18n/params";

export async function generateMetadata({ params }: PageProps<"/[lang]/explore">) {
  return exploreMetadata(await languageOf(params));
}

export default async function Page({ params }: PageProps<"/[lang]/explore">) {
  return <ExplorePage language={await languageOf(params)} />;
}
