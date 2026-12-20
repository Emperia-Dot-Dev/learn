import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { GitHubIcon } from "@/components/brand/GitHubIcon";
import { CategoryIndex } from "@/components/home/CategoryIndex";
import { HeroTree } from "@/components/home/HeroTree";
import { ResourceRow } from "@/components/library/ResourceRow";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { getLibrary } from "@/lib/content";
import { resourcesUnder, subcategories } from "@/lib/content/navigate";
import { byNewest, summarise } from "@/lib/content/summary";
import { getDictionary } from "@/lib/i18n";
import { count, formatDate } from "@/lib/i18n/format";
import { typeLabels } from "@/lib/i18n/labels";
import { localise, type Language } from "@/lib/i18n/languages";
import { github, site } from "@/lib/site";

export function HomePage({ language }: { language: Language }) {
  const library = getLibrary(language);
  const dictionary = getDictionary(language);
  const t = dictionary.home;
  const to = (path: string) => localise(path, language);
  const mapping = [
    { file: "course.md", result: t.mapping.course, address: to("/learn/it/devops/kubernetes") },
    { file: "modules/01-introduction.md", result: t.mapping.lesson },
    { file: "quizzes/quiz.md", result: t.mapping.quiz },
    { file: "handbook.pdf", result: t.mapping.pdf },
  ];
  const resources = resourcesUnder(library.root);
  const featured = resources
    .filter((resource) => resource.meta.featured)
    .slice(0, 4)
    .map((resource) => summarise(library, resource));
  const recent = resources
    .map((resource) => summarise(library, resource))
    .sort(byNewest("added"))
    .slice(0, 6);

  return (
    <>
      <section className="shell grid gap-x-16 gap-y-14 pt-14 pb-20 sm:pt-20 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-center lg:pb-28">
        <div className="min-w-0">
          <h1 className="display text-[min(10.2vw,5rem)] leading-[1.08]! lg:text-[min(5.5vw,5rem)]">
            {t.title[0]}
            <br />
            {t.title[1]}
          </h1>
          <p className="mt-8 max-w-xl text-xl leading-relaxed text-pretty text-soft">
            {t.intro}
          </p>
          <div className="mt-9">
            <SearchTrigger variant="hero" />
          </div>
          <p className="mt-5 flex flex-wrap gap-x-7">
            <Link href={to("/explore")} className="link inline-flex min-h-11 items-center">
              {t.browse}
            </Link>
            <Link href={to("/contribute")} className="link inline-flex min-h-11 items-center">
              {t.add}
            </Link>
          </p>
        </div>
        <HeroTree library={library} />
      </section>

      <section className="border-t border-line bg-sunken py-20 sm:py-24" aria-labelledby="categories">
        <div className="shell">
          <h2 id="categories" className="mb-10 text-xl font-semibold">
            {t.byCategory}
          </h2>
          <CategoryIndex language={language} categories={subcategories(library.root)} />
        </div>
      </section>

      <section className="shell grid gap-x-16 gap-y-16 py-20 sm:py-28 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        {featured.length > 0 && (
          <div>
            <h2 className="display text-4xl">{t.featured}</h2>
            <ul className="mt-8">
              {featured.map((resource) => (
                <li key={resource.route}>
                  <ResourceRow resource={resource} language={language} t={dictionary} />
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <h2 className="display text-4xl">{t.recent}</h2>
          <ul className="mt-8">
            {recent.map((resource) => (
              <li key={resource.route} className="group relative border-t border-line py-4">
                <Link href={resource.route} className="font-medium transition-colors after:absolute after:inset-0 group-hover:text-accent">
                  {resource.title}
                </Link>
                <p className="mt-0.5 text-[0.9375rem] text-faint">
                  <bdi>{typeLabels(dictionary, resource.type).label}</bdi>
                  {resource.added && (
                    <>
                      {" · "}
                      <bdi>{formatDate(language, resource.added)}</bdi>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
          <Link href={to("/explore")} className="link mt-4 inline-flex min-h-11 items-center gap-2">
            {count(language, resources.length, t.all)} <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="bg-ink py-20 text-paper sm:py-28 dark:bg-raised dark:text-ink" aria-labelledby="contribute">
        <div className="shell grid gap-x-16 gap-y-14 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 id="contribute" className="display text-[clamp(2.25rem,5vw,3.75rem)]">
              {t.publishTitle[0]}
              <br />
              {t.publishTitle[1]}
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-90">
              {t.publish}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href={to("/contribute")}
                className="button border-paper! bg-paper text-ink hover:border-accent-soft! hover:bg-accent-soft dark:border-ink! dark:bg-ink dark:text-paper dark:hover:border-accent! dark:hover:bg-accent"
              >
                {t.how}
              </Link>
              <a href={github.url} className="button border-current! hover:bg-paper hover:text-ink dark:hover:bg-ink dark:hover:text-paper">
                <GitHubIcon className="size-4" /> {t.viewOnGitHub}
              </a>
            </div>
          </div>
          <div>
            <p dir="ltr" translate="no" className="font-mono text-[0.9375rem] opacity-80 rtl:text-right">content/IT/DevOps/Kubernetes/</p>
            <dl className="mt-3 border-t border-current/30">
              {mapping.map(({ file, result, address }) => (
                <div key={file} className="grid gap-x-8 gap-y-1 border-b border-current/30 py-4 sm:grid-cols-[16.5rem_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[16.5rem_minmax(0,1fr)]">
                  <dt translate="no" className="font-mono text-[0.9375rem] whitespace-nowrap">
                    <bdi dir="ltr">{file}</bdi>
                  </dt>
                  <dd className="min-w-0 opacity-90">
                    {result}
                    {address && (
                      <>
                        {" "}
                        <bdi dir="ltr" translate="no" className="font-mono text-[0.9375rem] break-words">
                          {address}
                        </bdi>
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: site.fullName,
            url: site.url + to("/"),
            inLanguage: language,
            description: dictionary.meta.description,
            publisher: { "@type": "Organization", name: site.organization.name, url: site.organization.url },
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
