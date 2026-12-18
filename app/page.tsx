import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { GitHubIcon } from "@/components/brand/GitHubIcon";
import { CategoryIndex } from "@/components/home/CategoryIndex";
import { HeroTree } from "@/components/home/HeroTree";
import { ResourceRow } from "@/components/library/ResourceRow";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { getLibrary } from "@/lib/content";
import { resourcesUnder, subcategories } from "@/lib/content/navigate";
import { resourceTypes } from "@/lib/content/resource-types";
import { byNewest, summarise } from "@/lib/content/summary";
import { formatDate } from "@/lib/format";
import { github, site } from "@/lib/site";

const mapping = [
  { file: "course.md", result: "The course page, at", address: "/learn/it/devops/kubernetes" },
  { file: "modules/01-introduction.md", result: "The first lesson, in the sidebar and in search" },
  { file: "quizzes/quiz.md", result: "An interactive quiz with feedback and a score" },
  { file: "handbook.pdf", result: "A page with a viewer and a download button" },
];

export default function HomePage() {
  const library = getLibrary();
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
        <div>
          <h1 className="display text-[min(10.2vw,5rem)] leading-[1.08]! lg:text-[min(5.5vw,5rem)]">
            Learn anything.
            <br />
            Share everything.
          </h1>
          <p className="mt-8 max-w-xl text-xl leading-relaxed text-pretty text-soft">
            An open library of courses, tutorials, quizzes and PDFs. Every page is a file on GitHub, so anyone can write
            one, and anyone can make it better.
          </p>
          <div className="mt-9">
            <SearchTrigger variant="hero" />
          </div>
          <p className="mt-5 flex flex-wrap gap-x-7">
            <Link href="/explore" className="link inline-flex min-h-11 items-center">
              Browse the library
            </Link>
            <Link href="/contribute" className="link inline-flex min-h-11 items-center">
              Add a resource
            </Link>
          </p>
        </div>
        <HeroTree library={library} />
      </section>

      <section className="border-t border-line bg-sunken py-20 sm:py-24" aria-labelledby="categories">
        <div className="shell">
          <h2 id="categories" className="mb-10 text-xl font-semibold">
            Browse by category
          </h2>
          <CategoryIndex categories={subcategories(library.root)} />
        </div>
      </section>

      <section className="shell grid gap-x-16 gap-y-16 py-20 sm:py-28 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        {featured.length > 0 && (
          <div>
            <h2 className="display text-4xl">A good place to start</h2>
            <ul className="mt-8">
              {featured.map((resource) => (
                <li key={resource.route}>
                  <ResourceRow resource={resource} />
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <h2 className="display text-4xl">Recently added</h2>
          <ul className="mt-8">
            {recent.map((resource) => (
              <li key={resource.route} className="group relative border-t border-line py-4">
                <Link href={resource.route} className="font-medium transition-colors after:absolute after:inset-0 group-hover:text-accent">
                  {resource.title}
                </Link>
                <p className="mt-0.5 text-[0.9375rem] text-faint">
                  {resourceTypes[resource.type].label}
                  {resource.added && `, ${formatDate(resource.added)}`}
                </p>
              </li>
            ))}
          </ul>
          <Link href="/explore" className="link mt-4 inline-flex min-h-11 items-center gap-2">
            All {resources.length} resources <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="bg-ink py-20 text-paper sm:py-28 dark:bg-raised dark:text-ink" aria-labelledby="contribute">
        <div className="shell grid gap-x-16 gap-y-14 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 id="contribute" className="display text-[clamp(2.25rem,5vw,3.75rem)]">
              Add a folder.
              <br />
              Publish a course.
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-90">
              There is no form to fill in and no account to create here. Write in Markdown, open a pull request, and once it
              is merged your files become pages. You never touch the code of this site.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/contribute"
                className="button border-paper! bg-paper text-ink hover:border-accent-soft! hover:bg-accent-soft dark:border-ink! dark:bg-ink dark:text-paper dark:hover:border-accent! dark:hover:bg-accent"
              >
                How to contribute
              </Link>
              <a href={github.url} className="button border-current! hover:bg-paper hover:text-ink dark:hover:bg-ink dark:hover:text-paper">
                <GitHubIcon className="size-4" /> View on GitHub
              </a>
            </div>
          </div>
          <div>
            <p className="font-mono text-[0.9375rem] opacity-70">content/IT/DevOps/Kubernetes/</p>
            <dl className="mt-3 border-t border-current/30">
              {mapping.map(({ file, result, address }) => (
                <div key={file} className="grid gap-x-8 gap-y-1 border-b border-current/30 py-4 sm:grid-cols-[16.5rem_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[16.5rem_minmax(0,1fr)]">
                  <dt className="font-mono text-[0.9375rem] whitespace-nowrap">{file}</dt>
                  <dd className="min-w-0 opacity-90">
                    {result}
                    {address && <span className="font-mono text-[0.9375rem] break-words"> {address}</span>}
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
            url: site.url,
            description: site.description,
            publisher: { "@type": "Organization", name: site.organization.name, url: site.organization.url },
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
