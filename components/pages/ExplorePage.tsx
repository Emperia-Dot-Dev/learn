import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryTree } from "@/components/library/CategoryTree";
import { ResourceBrowser, ResourceList } from "@/components/library/ResourceBrowser";
import { getLibrary } from "@/lib/content";
import { resourcesUnder } from "@/lib/content/navigate";
import { summarise } from "@/lib/content/summary";
import { getDictionary } from "@/lib/i18n";
import type { Language } from "@/lib/i18n/languages";
import { alternates } from "@/lib/i18n/metadata";

export function exploreMetadata(language: Language): Metadata {
  const t = getDictionary(language).meta;
  return { title: t.explore, description: t.exploreDescription, alternates: alternates(language, "/explore") };
}

export function ExplorePage({ language }: { language: Language }) {
  const library = getLibrary(language);
  const t = getDictionary(language).explore;
  const resources = resourcesUnder(library.root).map((resource) => summarise(library, resource));
  return (
    <div className="shell pt-12 pb-24 sm:pt-16">
      <h1 className="display text-[clamp(2.5rem,6vw,4.25rem)]">{t.title}</h1>
      <p className="mt-5 max-w-2xl text-xl leading-relaxed text-soft">{t.intro}</p>
      <div className="mt-12 grid gap-x-16 gap-y-10 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label={t.categories}>
          <h2 className="mb-2 font-semibold">{t.categories}</h2>
          <CategoryTree node={library.root} />
        </nav>
        <div className="min-w-0">
          <h2 className="sr-only">{t.resources}</h2>
          <Suspense fallback={<ResourceList resources={resources} />}>
            <ResourceBrowser resources={resources} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
