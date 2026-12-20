import type { ReactNode } from "react";
import { Isolated } from "@/components/i18n/Isolated";
import { Breadcrumbs } from "@/components/library/Breadcrumbs";
import type { Library } from "@/lib/content/discover";
import { ancestorsOf } from "@/lib/content/navigate";
import { directionOf } from "@/lib/i18n/direction";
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
      <Breadcrumbs language={library.language} trail={ancestorsOf(library, entry).map((node) => ({ href: node.route, label: node.title }))} />
      <div dir={directionOf(library.language, "translation" in entry ? entry.translation : undefined)}>
        <h1 className="display mt-4 text-[clamp(2.1rem,5.5vw,3.5rem)]"><Isolated>{entry.title}</Isolated></h1>
        {description && <p className="mt-5 max-w-2xl text-xl leading-relaxed text-pretty text-soft">{description}</p>}
      </div>
      {children}
    </header>
  );
}
