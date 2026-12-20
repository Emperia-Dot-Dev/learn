import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { TextWithLink } from "@/components/i18n/TextWithLink";
import { getDictionary } from "@/lib/i18n";
import { localise, type Language } from "@/lib/i18n/languages";
import { github, site } from "@/lib/site";

export function Footer({ language }: { language: Language }) {
  const t = getDictionary(language).footer;
  const to = (path: string) => localise(path, language);
  const groups = [
    {
      title: t.library,
      links: [
        { href: to("/explore"), label: t.exploreAll },
        { href: to("/learn/learn-x/writing-guide"), label: t.writingGuide },
        { href: to("/about"), label: getDictionary(language).common.about },
      ],
    },
    {
      title: t.takePart,
      links: [
        { href: to("/contribute"), label: t.contribute },
        { href: github.issuesUrl, label: t.suggest },
        { href: github.pullsUrl, label: t.review },
        { href: github.contributorsUrl, label: t.contributors },
      ],
    },
    {
      title: t.projectTitle,
      links: [
        { href: github.url, label: t.source },
        { href: github.blob("COLLABORATION.md"), label: t.handbook },
        { href: github.blob("LICENSE"), label: t.license },
      ],
    },
  ];

  return (
    <footer className="mt-auto border-t border-line bg-sunken">
      <div className="shell grid gap-12 py-14 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <LogoMark className="h-14 text-ink" />
          <p className="display mt-6 max-w-xs text-2xl">{t.motto}</p>
          <p className="mt-3 max-w-xs text-[0.9375rem] leading-relaxed text-faint">
            <TextWithLink
              text={t.project}
              link={(words) => (
                <a href={site.organization.url} className="link">
                  {words}
                </a>
              )}
            />
          </p>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-[0.9375rem] font-semibold">{group.title}</h2>
            <ul className="mt-3">
              {group.links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="inline-block py-1.5 text-[0.9375rem] text-soft transition-colors hover:text-accent">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
