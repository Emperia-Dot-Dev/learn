import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/library/Breadcrumbs";
import type { Library } from "@/lib/content/discover";
import { ancestorsOf } from "@/lib/content/navigate";
import type { Entry } from "@/lib/content/types";

export function PageHeader({
  library,
  entry,
  description = entry.description,
  children,
}: {
  library: Library;
  entry: Entry;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="pb-10">
      <Breadcrumbs trail={ancestorsOf(library, entry).map((node) => ({ href: node.route, label: node.title }))} />
      <h1 dir="auto" className="display mt-4 text-[clamp(2.25rem,5.5vw,3.5rem)]">{entry.title}</h1>
      {description && <p dir="auto" className="mt-5 max-w-2xl text-xl leading-relaxed text-pretty text-soft">{description}</p>}
      {children}
    </header>
  );
}
