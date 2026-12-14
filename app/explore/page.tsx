import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryTree } from "@/components/library/CategoryTree";
import { ResourceBrowser, ResourceList } from "@/components/library/ResourceBrowser";
import { getLibrary } from "@/lib/content";
import { resourcesUnder } from "@/lib/content/navigate";
import { summarise } from "@/lib/content/summary";

export const metadata: Metadata = {
  title: "Explore the library",
  description: "Browse and filter every course, tutorial, roadmap, cheat sheet, quiz and PDF on Learn X.",
  alternates: { canonical: "/explore" },
};

export default function ExplorePage() {
  const library = getLibrary();
  const resources = resourcesUnder(library.root).map((resource) => summarise(library, resource));
  return (
    <div className="shell pt-12 pb-24 sm:pt-16">
      <h1 className="display text-[clamp(2.5rem,6vw,4.25rem)]">The library</h1>
      <p className="mt-5 max-w-2xl text-xl leading-relaxed text-soft">
        Everything the community has published. Pick a category, or narrow the list down.
      </p>
      <div className="mt-12 grid gap-x-16 gap-y-10 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Categories">
          <h2 className="mb-2 font-semibold">Categories</h2>
          <CategoryTree node={library.root} />
        </nav>
        <div className="min-w-0">
          <h2 className="sr-only">Resources</h2>
          <Suspense fallback={<ResourceList resources={resources} />}>
            <ResourceBrowser resources={resources} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
