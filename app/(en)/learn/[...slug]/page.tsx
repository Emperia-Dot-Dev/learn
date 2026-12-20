import { LearnPage, learnMetadata, learnParams } from "@/components/pages/LearnPage";

/** Every page is generated at build time; anything else is a 404. */
export const dynamicParams = false;

export const generateStaticParams = () => learnParams("en");

export async function generateMetadata({ params }: PageProps<"/learn/[...slug]">) {
  return learnMetadata("en", (await params).slug);
}

export default async function Page({ params }: PageProps<"/learn/[...slug]">) {
  return <LearnPage language="en" slug={(await params).slug} />;
}
