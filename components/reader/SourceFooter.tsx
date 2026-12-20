import { Pencil } from "lucide-react";
import { TextWithLink } from "@/components/i18n/TextWithLink";
import type { Entry, Resource } from "@/lib/content/types";
import { getDictionary } from "@/lib/i18n";
import { fill, formatDate } from "@/lib/i18n/format";
import { splitPath, type Language } from "@/lib/i18n/languages";
import { github } from "@/lib/site";

const action = "link inline-flex min-h-11 items-center gap-2";

/** Who made this page, under which terms, and how to improve it. Edits always go to the English original. */
export function SourceFooter({ language, resource, entry }: { language: Language; resource: Resource; entry: Entry }) {
  const { reader: t, translation } = getDictionary(language);
  const source = `content/${entry.path}`;
  const isText = entry.kind !== "document";
  const isTranslated = "translation" in entry && entry.translation !== undefined && entry.translation.state !== "missing";
  const contributors = resource.history?.contributors ?? [];
  const { license, source: published } = resource.meta;

  return (
    <footer className="mt-16 border-t border-line pt-6 text-[0.9375rem] leading-relaxed text-faint">
      {isTranslated && (
        <p className="flex flex-wrap items-center gap-x-6">
          <span className="py-2">{translation.credit}</span>
          <a href={splitPath(entry.route).path} hrefLang="en" className={action}>
            {translation.original}
          </a>
          <a href={github.reportUrl} className={action}>
            {translation.report}
          </a>
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        {isText && (
          <a href={github.edit(source)} className={action}>
            <Pencil className="size-4" aria-hidden="true" /> {t.suggestEdit}
          </a>
        )}
        <a href={github.blob(source)} className={action}>
          {t.viewSource}
        </a>
      </div>
      <p className="mt-2">
        {license ? fill(t.licence, { name: license }) : t.noLicence}{" "}
        {published && (
          <>
            <TextWithLink
              text={fill(t.firstPublished, { host: new URL(published).hostname })}
              link={(host) => (
                <a href={published} rel="noopener noreferrer" className="link">
                  {host}
                </a>
              )}
            />{" "}
          </>
        )}
        {resource.history && fill(t.lastUpdated, { date: formatDate(language, resource.history.updated) })}
      </p>
      {contributors.length > 0 && (
        <p className="mt-1">
          {t.contributors}{" "}
          {contributors.map((person, index) => (
            <span key={person.login ?? person.name}>
              {index > 0 && ", "}
              {person.login ? (
                <a href={`https://github.com/${person.login}`} className="link">
                  {person.name}
                </a>
              ) : (
                person.name
              )}
            </span>
          ))}
        </p>
      )}
    </footer>
  );
}
