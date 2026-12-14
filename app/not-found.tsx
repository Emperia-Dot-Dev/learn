import type { Metadata } from "next";
import Link from "next/link";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { github } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="shell py-24 sm:py-32">
      <h1 className="display text-[clamp(2.5rem,6vw,4.5rem)]">There is no page here</h1>
      <p className="mt-6 max-w-xl text-xl leading-relaxed text-soft">
        It may have been renamed, or nobody has written it yet. Search the library, or write it yourself.
      </p>
      <div className="mt-9">
        <SearchTrigger variant="hero" />
      </div>
      <p className="mt-6 flex flex-wrap gap-x-7">
        <Link href="/explore" className="link inline-flex min-h-11 items-center">
          Browse the library
        </Link>
        <Link href="/contribute" className="link inline-flex min-h-11 items-center">
          Add a resource
        </Link>
        <a href={github.issuesUrl} className="link inline-flex min-h-11 items-center">
          Report a broken link
        </a>
      </p>
    </div>
  );
}
