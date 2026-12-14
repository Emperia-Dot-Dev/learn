import { ArrowRight, Download, ExternalLink, FileText } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryTree } from "@/components/library/CategoryTree";
import { ContributePrompt } from "@/components/library/ContributePrompt";
import { ResourceBrowser, ResourceList } from "@/components/library/ResourceBrowser";
import { ResourceRow } from "@/components/library/ResourceRow";
import { Rendered } from "@/components/markdown/Rendered";
import { formatBytes } from "@/lib/content/assets";
import type { Library } from "@/lib/content/discover";
import { flattenOutline, ownerOf, readingOrder, relatedResources, resourcesUnder } from "@/lib/content/navigate";
import { isQuiz } from "@/lib/content/quiz-data";
import { resourceTypes } from "@/lib/content/resource-types";
import { summarise } from "@/lib/content/summary";
import type { Category, Document, Page, Resource } from "@/lib/content/types";
import { plural } from "@/lib/format";
import { parseMarkdown } from "@/lib/markdown/parse";
import { toHast, withoutTitle } from "@/lib/markdown/to-hast";
import { PageHeader } from "./PageHeader";
import { PageNav } from "./PageNav";
import { PdfViewer } from "./PdfViewer";
import { QuizSection } from "./QuizSection";
import { ReaderLayout } from "./ReaderLayout";
import { SourceFooter } from "./SourceFooter";

const renderBody = (library: Library, entry: Page | Resource) =>
  toHast(withoutTitle(parseMarkdown(entry.body).children), { library, file: entry.path });

function neighbours(resource: Resource, current: Page | Resource) {
  const pages = readingOrder(resource);
  const index = pages.indexOf(current);
  return { previous: pages[index - 1], next: pages[index + 1] };
}

export function CategoryView({ library, category }: { library: Library; category: Category }) {
  const resources = resourcesUnder(category).map((resource) => summarise(library, resource));
  const hasSubcategories = category.children.some((child) => child.kind === "category");
  return (
    <div className="shell pt-8 pb-24 lg:pt-10">
      <PageHeader library={library} entry={category} />
      <div className={`grid gap-x-16 gap-y-10 ${hasSubcategories ? "lg:grid-cols-[14rem_minmax(0,1fr)]" : ""}`}>
        {hasSubcategories && (
          <nav aria-label={`Categories in ${category.title}`}>
            <h2 className="mb-2 font-semibold">Categories</h2>
            <CategoryTree node={category} />
          </nav>
        )}
        <div className="min-w-0">
          <h2 className="sr-only">Resources</h2>
          {resources.length > 0 && (
            <Suspense fallback={<ResourceList resources={resources} />}>
              <ResourceBrowser resources={resources} />
            </Suspense>
          )}
          <ContributePrompt category={category} isEmpty={resources.length === 0} />
        </div>
      </div>
    </div>
  );
}

export async function ResourceView({ library, resource }: { library: Library; resource: Resource }) {
  const quiz = isQuiz(resource);
  const { tree, headings } = quiz ? { tree: undefined, headings: [] } : await renderBody(library, resource);
  const { meta } = resource;
  const lessons = flattenOutline(resource.outline);
  const { next } = neighbours(resource, resource);
  const related = relatedResources(library, resource);
  const facts = [
    ["Type", resourceTypes[resource.type].label],
    ["Level", meta.level],
    ["Time", meta.duration],
    ["Lessons", lessons.length > 0 ? String(lessons.length) : undefined],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
  const soleDocument = resource.type === "book" && resource.documents.length === 1 ? resource.documents[0] : undefined;

  return (
    <ReaderLayout resource={resource} current={resource} headings={headings}>
      <article>
        <PageHeader library={library} entry={resource}>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-ink pt-4">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-faint">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
            {meta.author && (
              <div>
                <dt className="text-sm text-faint">{meta.author.length > 1 ? "Authors" : "Author"}</dt>
                <dd className="font-medium">
                  {meta.author.map(({ name, url }, index) => (
                    <span key={name}>
                      {index > 0 && ", "}
                      {url ? (
                        <a href={url} rel="noopener noreferrer" className="link">
                          {name}
                        </a>
                      ) : (
                        name
                      )}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>
          {next && next.kind === "lesson" && (
            <Link href={next.route} className="button button-solid mt-8">
              Start with “{next.title}” <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </PageHeader>

        {(meta.objectives || meta.prerequisites) && (
          <div className="mb-12 grid gap-x-12 gap-y-8 border-y border-line py-7 sm:grid-cols-[1.5fr_1fr]">
            {meta.objectives && (
              <section>
                <h2 className="font-semibold">What you will be able to do</h2>
                <ul className="mt-3 space-y-2 text-soft">
                  {meta.objectives.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="diamond mt-2 text-[0.75rem]" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {meta.prerequisites && (
              <section>
                <h2 className="font-semibold">Before you start</h2>
                <ul className="mt-3 space-y-2 text-soft">
                  {meta.prerequisites.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {tree && tree.children.length > 0 && (
          <div className="prose" dir="auto">
            <Rendered tree={tree} />
          </div>
        )}
        {quiz && <QuizSection library={library} entry={resource} />}

        {soleDocument && (
          <section className="mt-12">
            <h2 className="sr-only">Read the document</h2>
            <DocumentActions document={soleDocument} />
            <PdfViewer url={soleDocument.asset.url} title={soleDocument.title} />
          </section>
        )}

        {lessons.length > 0 && (
          <section className="mt-16">
            <h2 className="display text-3xl">Lessons</h2>
            <ol className="mt-5">
              {lessons.map((lesson) => (
                <li key={lesson.route} className="group relative border-t border-line py-4 last:border-b">
                  <Link href={lesson.route} className="font-medium transition-colors after:absolute after:inset-0 group-hover:text-accent">
                    {lesson.title}
                  </Link>
                  {lesson.description && <p className="mt-0.5 text-[0.9375rem] text-soft">{lesson.description}</p>}
                </li>
              ))}
            </ol>
          </section>
        )}

        {!soleDocument && resource.documents.length + resource.attachments.length > 0 && (
          <section className="mt-16">
            <h2 className="display text-3xl">Files</h2>
            <ul className="mt-5">
              {resource.documents.map((document) => (
                <FileRow key={document.route} title={document.title} href={document.route} asset={document.asset} />
              ))}
              {resource.attachments.map((asset) => (
                <FileRow key={asset.url} title={asset.name} asset={asset} />
              ))}
            </ul>
          </section>
        )}

        {resource.children.length > 0 && (
          <section className="mt-16">
            <h2 className="display text-3xl">In this folder</h2>
            <ul className="mt-5">
              {resource.children.flatMap(resourcesUnder).map((child) => (
                <li key={child.route}>
                  <ResourceRow resource={summarise(library, child)} showTrail={false} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {next && next.kind !== "lesson" && <PageNav next={next} />}

        {meta.tags && meta.tags.length > 0 && (
          <ul aria-label="Tags" className="mt-14 flex flex-wrap gap-2" data-print="hide">
            {meta.tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={`/explore?tag=${encodeURIComponent(tag)}`}
                  prefetch={false}
                  className="inline-block border border-line-strong px-3 py-1.5 text-[0.9375rem] text-soft transition-colors hover:border-accent hover:text-accent"
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <SourceFooter resource={resource} entry={resource} />
      </article>

      {related.length > 0 && (
        <section className="mt-16" data-print="hide">
          <h2 className="display text-3xl">Related</h2>
          <ul className="mt-5">
            {related.map((other) => (
              <li key={other.route}>
                <ResourceRow resource={summarise(library, other)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </ReaderLayout>
  );
}

export async function PageView({ library, page }: { library: Library; page: Page }) {
  const resource = ownerOf(library, page)!;
  const quiz = isQuiz(page);
  const { tree, headings } = quiz ? { tree: undefined, headings: [] } : await renderBody(library, page);
  return (
    <ReaderLayout resource={resource} current={page} headings={headings}>
      <article>
        <PageHeader library={library} entry={page} />
        {tree && (
          <div className="prose" dir="auto">
            <Rendered tree={tree} />
          </div>
        )}
        {quiz && <QuizSection library={library} entry={page} />}
        <PageNav {...neighbours(resource, page)} />
        <SourceFooter resource={resource} entry={page} />
      </article>
    </ReaderLayout>
  );
}

export function DocumentView({ library, document }: { library: Library; document: Document }) {
  const resource = ownerOf(library, document)!;
  return (
    <ReaderLayout resource={resource} current={document}>
      <article>
        <PageHeader
          library={library}
          entry={document}
          description={`A PDF from “${resource.title}”, ${formatBytes(document.asset.size)}.`}
        />
        <DocumentActions document={document} />
        <PdfViewer url={document.asset.url} title={document.title} />
        <SourceFooter resource={resource} entry={document} />
      </article>
    </ReaderLayout>
  );
}

function DocumentActions({ document: { asset } }: { document: Document }) {
  return (
    <div className="mb-5 flex flex-wrap gap-3">
      <a href={asset.url} download={asset.name} className="button button-solid">
        <Download className="size-4" aria-hidden="true" /> Download ({formatBytes(asset.size)})
      </a>
      <a href={asset.url} target="_blank" rel="noopener" className="button button-line">
        <ExternalLink className="size-4" aria-hidden="true" /> Open in a new tab
      </a>
    </div>
  );
}

function FileRow({ title, href, asset }: { title: string; href?: string; asset: Document["asset"] }) {
  return (
    <li className="flex items-center gap-4 border-t border-line py-2.5 last:border-b">
      <FileText className="size-5 shrink-0 text-faint" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">
        {href ? (
          <Link href={href} className="link font-medium">
            {title}
          </Link>
        ) : (
          <span className="font-mono text-[0.9375rem]">{title}</span>
        )}
      </span>
      <span className="text-sm text-faint">
        {asset.extension.toUpperCase()}, {formatBytes(asset.size)}
      </span>
      <a href={asset.url} download={asset.name} className="flex size-11 items-center justify-center text-soft hover:text-accent" aria-label={`Download ${asset.name}`}>
        <Download className="size-[1.15rem]" aria-hidden="true" />
      </a>
    </li>
  );
}

export const describeCategory = (category: Category) =>
  category.description ?? `${plural(resourcesUnder(category).length, "learning resource")} about ${category.title}.`;
