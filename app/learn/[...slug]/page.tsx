import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView, describeCategory, DocumentView, PageView, ResourceView } from "@/components/reader/views";
import { getLibrary } from "@/lib/content";
import { ancestorsOf, ownerOf } from "@/lib/content/navigate";
import type { Entry } from "@/lib/content/types";
import { site } from "@/lib/site";
import "katex/dist/katex.min.css";

/** Every page is generated at build time; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return [...getLibrary().entries.values()].map((entry) => ({ slug: entry.segments }));
}

/** Segments may arrive percent-encoded when they contain non-Latin letters. */
function findEntry(slug: string[]): Entry {
  const route = `/learn/${slug.map((segment) => encodeURIComponent(decodeURIComponent(segment))).join("/")}`;
  return getLibrary().entries.get(route) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/learn/[...slug]">): Promise<Metadata> {
  const entry = findEntry((await params).slug);
  const library = getLibrary();
  const owner = entry.kind === "category" ? undefined : ownerOf(library, entry);
  const title = owner && owner !== entry ? `${entry.title}: ${owner.title}` : entry.title;
  const description =
    entry.description ?? (entry.kind === "category" ? describeCategory(entry) : owner?.description) ?? site.description;
  return {
    title,
    description,
    alternates: { canonical: entry.route },
    openGraph: { type: entry.kind === "category" ? "website" : "article", title, description, url: entry.route },
  };
}

export default async function LearnPage({ params }: PageProps<"/learn/[...slug]">) {
  const entry = findEntry((await params).slug);
  const library = getLibrary();

  switch (entry.kind) {
    case "category":
      return <CategoryView library={library} category={entry} />;
    case "resource":
      return (
        <>
          <ResourceView library={library} resource={entry} />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": entry.type === "course" ? "Course" : "LearningResource",
                name: entry.title,
                description: entry.description,
                url: site.url + entry.route,
                educationalLevel: entry.meta.level,
                keywords: entry.meta.tags,
                license: entry.meta.license,
                about: ancestorsOf(library, entry).map((node) => node.title),
                creditText: entry.meta.author?.map(({ name }) => name).join(", "),
                provider: { "@type": "Organization", name: site.fullName, url: site.url },
                isAccessibleForFree: true,
              }).replace(/</g, "\\u003c"),
            }}
          />
        </>
      );
    case "document":
      return <DocumentView library={library} document={entry} />;
    default:
      return <PageView library={library} page={entry} />;
  }
}
