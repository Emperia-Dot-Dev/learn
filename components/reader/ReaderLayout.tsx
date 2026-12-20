import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { Isolated } from "@/components/i18n/Isolated";
import type { Entry, Resource } from "@/lib/content/types";
import type { Language } from "@/lib/i18n/languages";
import type { Heading } from "@/lib/markdown/to-hast";
import { hasOutline, Outline } from "./Outline";
import { TableOfContents } from "./TableOfContents";

/**
 * Three columns on wide screens: the resource's outline, the text, and the
 * headings of the page. On small screens the outline folds into a panel above
 * the text.
 */
export function ReaderLayout({
  language,
  resource,
  current,
  headings = [],
  children,
}: {
  language: Language;
  resource: Resource;
  current: Entry;
  headings?: Heading[];
  children: ReactNode;
}) {
  const outline = hasOutline(resource);
  return (
    <div
      className={`shell grid gap-x-12 pb-24 xl:gap-x-16 ${
        outline
          ? "lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_13rem]"
          : "xl:grid-cols-[minmax(0,1fr)_13rem]"
      }`}
    >
      {outline && (
        <>
          <details className="group -mx-5 border-b border-line px-5 lg:hidden">
            <summary className="flex min-h-13 list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
              <span className="truncate"><Isolated>{resource.title}</Isolated></span>
              <ChevronDown className="size-5 shrink-0 text-faint transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="pt-1 pb-6">
              <Outline language={language} resource={resource} current={current} />
            </div>
          </details>
          <div className="max-lg:hidden" data-print="hide">
            <div className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto py-10 pe-2 ps-1">
              <p className="mb-4 font-semibold"><Isolated>{resource.title}</Isolated></p>
              <Outline language={language} resource={resource} current={current} />
            </div>
          </div>
        </>
      )}

      <div className={`min-w-0 pt-8 lg:pt-10 ${outline ? "" : "mx-auto w-full max-w-3xl"}`}>{children}</div>

      {headings.length > 1 && (
        <div className="max-xl:hidden" data-print="hide">
          <div className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto py-10">
            <TableOfContents headings={headings} />
          </div>
        </div>
      )}
    </div>
  );
}
