import Link from "next/link";
import { Isolated } from "@/components/i18n/Isolated";
import { Trail } from "./Trail";
import type { ResourceSummary } from "@/lib/content/summary";
import type { ClientDictionary } from "@/lib/i18n";
import { fill, formatDate } from "@/lib/i18n/format";
import { typeLabels } from "@/lib/i18n/labels";
import type { Language } from "@/lib/i18n/languages";

/** One resource in a list: what it is, what it covers, and what it asks of the reader. */
export function ResourceRow({
  resource,
  language,
  t,
  showTrail = true,
}: {
  resource: ResourceSummary;
  language: Language;
  t: Pick<ClientDictionary, "common" | "types" | "levels">;
  showTrail?: boolean;
}) {
  const facts = [
    resource.level && t.levels[resource.level],
    resource.duration,
    resource.updated && fill(t.common.updated, { date: formatDate(language, resource.updated) }),
  ];
  return (
    <article className="group relative grid gap-x-8 gap-y-1 border-t border-line py-6 md:grid-cols-[8.5rem_minmax(0,1fr)]">
      <p className="flex items-center gap-2.5 text-[0.9375rem] text-faint md:mt-1 md:self-start">
        <span className="diamond text-[0.75rem] transition-transform duration-300 group-hover:scale-150" aria-hidden="true" />
        {typeLabels(t, resource.type).label}
      </p>
      <div>
        <h3 className="text-xl font-semibold tracking-[-0.012em]">
          <Link href={resource.route} className="transition-colors after:absolute after:inset-0 group-hover:text-accent">
            <Isolated>{resource.title}</Isolated>
          </Link>
        </h3>
        {resource.description && (
          <p className="mt-1.5 max-w-2xl leading-relaxed text-soft">
            <Isolated>{resource.description}</Isolated>
          </p>
        )}
        <p className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] text-faint">
          {showTrail && resource.trail.length > 0 && <span><Trail names={resource.trail} /></span>}
          {facts.map((fact) => fact && <Isolated key={fact}>{fact}</Isolated>)}
        </p>
      </div>
    </article>
  );
}
