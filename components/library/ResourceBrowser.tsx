"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useMemo, type ReactNode } from "react";
import { useI18n } from "@/components/i18n/I18n";
import { isolatedText } from "@/components/i18n/Isolated";
import { TextWithLink } from "@/components/i18n/TextWithLink";
import { resourceTypeIds } from "@/lib/content/resource-types";
import { levels } from "@/lib/content/levels";
import { byNewest, type ResourceSummary } from "@/lib/content/summary";
import { count, fill } from "@/lib/i18n/format";
import { typeLabels } from "@/lib/i18n/labels";
import { languages } from "@/lib/i18n/languages";
import { tokenize } from "@/lib/tokenize";
import { ResourceRow } from "./ResourceRow";

const FILTERS = ["q", "type", "level", "tag", "sort"] as const;
type Filters = Partial<Record<(typeof FILTERS)[number], string>>;

/**
 * Filterable list of resources. The filters live in the address, so a filtered
 * view can be shared and the back button works.
 */
export function ResourceBrowser({ resources, showTrail }: { resources: ResourceSummary[]; showTrail?: boolean }) {
  const params = useSearchParams();
  const filters: Filters = Object.fromEntries(FILTERS.map((name) => [name, params.get(name) ?? undefined]));

  function change(name: keyof Filters, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(name, value);
    else next.delete(name);
    const search = next.toString();
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
  }

  return (
    <ResourceList
      resources={resources}
      showTrail={showTrail}
      filters={filters}
      onChange={change}
      onClear={() => window.history.replaceState(null, "", window.location.pathname)}
    />
  );
}

/** The list itself. Rendered unfiltered on the server, so it works before and without JavaScript. */
export function ResourceList({
  resources,
  showTrail = true,
  filters = {},
  onChange,
  onClear,
}: {
  resources: ResourceSummary[];
  showTrail?: boolean;
  filters?: Filters;
  onChange?: (name: keyof Filters, value: string) => void;
  onClear?: () => void;
}) {
  const id = useId();
  const { language, t, to } = useI18n();
  const { locale } = languages[language];

  const options = useMemo(() => {
    const tags = new Map<string, number>();
    for (const tag of resources.flatMap((resource) => resource.tags)) tags.set(tag, (tags.get(tag) ?? 0) + 1);
    return {
      types: resourceTypeIds.filter((type) => resources.some((resource) => resource.type === type)),
      levels: levels.filter((level) => resources.some((resource) => resource.level === level)),
      tags: [...tags].sort(([a], [b]) => a.localeCompare(b, locale)),
      hasDates: resources.some((resource) => resource.updated),
    };
  }, [resources, locale]);

  const sort = filters.sort ?? "title";
  const shown = useMemo(() => {
    const words = tokenize(filters.q ?? "");
    return resources
      .filter((resource) => {
        if (filters.type && resource.type !== filters.type) return false;
        if (filters.level && resource.level !== filters.level) return false;
        if (filters.tag && !resource.tags.includes(filters.tag)) return false;
        if (words.length === 0) return true;
        const haystack = tokenize(
          [resource.title, resource.description, ...resource.tags, ...resource.trail].filter(Boolean).join(" "),
        );
        return words.every((word) => haystack.some((candidate) => candidate.startsWith(word)));
      })
      .sort(sort === "updated" ? byNewest("updated") : (a, b) => a.title.localeCompare(b.title, locale));
  }, [resources, filters.q, filters.type, filters.level, filters.tag, sort, locale]);

  const isFiltered = Boolean(filters.q || filters.type || filters.level || filters.tag);

  const select = (name: "type" | "level" | "tag" | "sort", label: string, children: ReactNode) => (
    <div>
      <label htmlFor={`${id}-${name}`} className="mb-1.5 block text-sm text-faint">
        {label}
      </label>
      <select
        id={`${id}-${name}`}
        className="field"
        value={filters[name] ?? ""}
        onChange={(event) => onChange?.(name, event.target.value)}
      >
        {children}
      </select>
    </div>
  );

  return (
    <div>
      <search className="grid grid-cols-2 gap-x-4 gap-y-4 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <label htmlFor={`${id}-q`} className="mb-1.5 block text-sm text-faint">
            {t.browser.word}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-faint" aria-hidden="true" />
            <input
              id={`${id}-q`}
              type="search"
              className="field ps-9!"
              value={filters.q ?? ""}
              onChange={(event) => onChange?.("q", event.target.value)}
              readOnly={!onChange}
            />
          </div>
        </div>
        {select(
          "type",
          t.browser.type,
          <>
            <option value="">{t.browser.allTypes}</option>
            {options.types.map((type) => (
              <option key={type} value={type}>
                {typeLabels(t, type).plural}
              </option>
            ))}
          </>,
        )}
        {select(
          "level",
          t.browser.level,
          <>
            <option value="">{t.browser.allLevels}</option>
            {options.levels.map((level) => (
              <option key={level} value={level}>
                {t.levels[level]}
              </option>
            ))}
          </>,
        )}
        {select(
          "tag",
          t.browser.tag,
          <>
            <option value="">{t.browser.allTags}</option>
            {options.tags.map(([tag, count]) => (
              <option key={tag} value={tag}>
                {isolatedText(tag)} ({count})
              </option>
            ))}
          </>,
        )}
        {select(
          "sort",
          t.browser.sort,
          <>
            <option value="">{t.browser.byTitle}</option>
            {options.hasDates && <option value="updated">{t.browser.byUpdate}</option>}
          </>,
        )}
      </search>

      <div className="mt-8 flex min-h-11 items-center justify-between gap-4">
        <p role="status" className="text-[0.9375rem] text-faint">
          {isFiltered
            ? fill(t.browser.filtered, {
                shown: shown.length,
                total: count(language, resources.length, t.common.resources),
              })
            : count(language, resources.length, t.common.resources)}
        </p>
        {isFiltered && (
          <button type="button" onClick={onClear} className="link min-h-11 text-[0.9375rem]">
            {t.browser.clear}
          </button>
        )}
      </div>

      {shown.length > 0 ? (
        <ul>
          {shown.map((resource) => (
            <li key={resource.route}>
              <ResourceRow resource={resource} language={language} t={t} showTrail={showTrail} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t border-line py-10 text-soft">
          <TextWithLink
            text={t.browser.nothing}
            link={(words) => (
              <Link href={to("/contribute")} className="link">
                {words}
              </Link>
            )}
          />
        </p>
      )}
    </div>
  );
}
