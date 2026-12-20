import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView, describeCategory, DocumentView, PageView, ResourceView } from "@/components/reader/views";
import { getLibrary } from "@/lib/content";
import { ancestorsOf, ownerOf } from "@/lib/content/navigate";
import type { Entry } from "@/lib/content/types";
import { getDictionary } from "@/lib/i18n";
import { prefixOf, splitPath, type Language } from "@/lib/i18n/languages";
import { alternates } from "@/lib/i18n/metadata";
import { site } from "@/lib/site";
import "katex/dist/katex.min.css";

export const learnParams = (language: Language) =>
  [...getLibrary(language).entries.values()].map((entry) => ({ slug: entry.segments }));

/** Segments may arrive percent-encoded when they contain non-Latin letters. */
function findEntry(language: Language, slug: string[]): Entry {
  const path = slug.map((segment) => encodeURIComponent(decodeURIComponent(segment))).join("/");
  return getLibrary(language).entries.get(`${prefixOf(language)}/learn/${path}`) ?? notFound();
}

export function learnMetadata(language: Language, slug: string[]): Metadata {
  const entry = findEntry(language, slug);
  const library = getLibrary(language);
  const owner = entry.kind === "category" ? undefined : ownerOf(library, entry);
  const title = owner && owner !== entry ? `${entry.title}: ${owner.title}` : entry.title;
  const description =
    entry.description ??
    (entry.kind === "category" ? describeCategory(language, entry) : owner?.description) ??
    getDictionary(language).meta.description;
  const links = alternates(language, splitPath(entry.route).path);
  // An untranslated page is a copy of the English one; search engines should list only that.
  const isCopy = "translation" in entry && entry.translation?.state === "missing";
  return {
    title,
    description,
    alternates: isCopy ? { canonical: splitPath(entry.route).path } : links,
    openGraph: { type: entry.kind === "category" ? "website" : "article", title, description, url: entry.route },
  };
}

export function LearnPage({ language, slug }: { language: Language; slug: string[] }) {
  const entry = findEntry(language, slug);
  const library = getLibrary(language);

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
                inLanguage: entry.translation?.state === "missing" ? "en" : language,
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
