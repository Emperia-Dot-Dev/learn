import Link from "next/link";
import type { Category } from "@/lib/content/types";

/** Invitation shown where a visitor has just seen what a category lacks. */
export function ContributePrompt({ category, isEmpty }: { category: Category; isEmpty: boolean }) {
  return (
    <aside className={`bg-sunken p-7 sm:p-9 ${isEmpty ? "" : "mt-16"}`}>
      <h2 className="display text-3xl">
        {isEmpty ? `Nothing about ${category.title} yet` : `What is missing in ${category.title}?`}
      </h2>
      <p className="mt-3 max-w-xl leading-relaxed text-soft">
        Anyone can add a resource. It is a folder with a Markdown file, and you can create it in the browser.
      </p>
      <Link href={`/contribute?category=${encodeURIComponent(category.path)}#start`} prefetch={false} className="button button-solid mt-6">
        Add a resource here
      </Link>
    </aside>
  );
}
