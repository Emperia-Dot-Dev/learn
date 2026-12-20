import Link from "next/link";
import { Isolated } from "@/components/i18n/Isolated";
import type { ReactNode } from "react";
import type { Entry, OutlineItem, Resource } from "@/lib/content/types";
import { getDictionary } from "@/lib/i18n";
import type { Language } from "@/lib/i18n/languages";

/** Navigation inside a resource: lessons, quizzes and files. */
export function Outline({ language, resource, current }: { language: Language; resource: Resource; current: Entry }) {
  const t = getDictionary(language).reader;
  const link = (route: string, title: string, hint?: string, isQuiz = false) => {
    const isCurrent = route === current.route;
    return (
      <li key={route} className="relative border-s border-line-strong ps-5">
        {isCurrent && <span className="diamond absolute top-3 -start-[0.3rem] text-[1.1rem]" aria-hidden="true" />}
        <Link
          href={route}
          data-quiz={isQuiz ? "" : undefined}
          aria-current={isCurrent ? "page" : undefined}
          className={`block py-1.5 leading-snug transition-colors hover:text-accent ${isCurrent ? "font-semibold text-ink" : "text-soft"}`}
        >
          <Isolated>{title}</Isolated>
          {hint && <bdi className="mx-2 text-sm font-normal text-faint">{hint}</bdi>}
        </Link>
      </li>
    );
  };

  const renderItems = (items: OutlineItem[]): ReactNode =>
    items.map((item) =>
      item.kind === "section" ? (
        <li key={item.title} className="pt-4 first:pt-0">
          <p className="pb-1 font-semibold text-ink">{item.title}</p>
          <ul>{renderItems(item.items)}</ul>
        </li>
      ) : (
        link(item.route, item.title, item.kind === "quiz" ? t.quizHint : undefined, item.kind === "quiz")
      ),
    );

  const group = (title: string, children: ReactNode) => (
    <section className="mt-6">
      <h3 className="pb-1 font-semibold">{title}</h3>
      <ul>{children}</ul>
    </section>
  );

  return (
    <nav aria-label={resource.title} className="text-[0.9375rem]">
      <ul>{link(resource.route, t.overview)}</ul>
      {resource.outline.length > 0 && (
        <section className="mt-6">
          <h3 className="sr-only">{t.lessons}</h3>
          <ul>{renderItems(resource.outline)}</ul>
        </section>
      )}
      {resource.quizzes.length > 0 &&
        group(t.quizzes, resource.quizzes.map((quiz) => link(quiz.route, quiz.title, undefined, true)))}
      {resource.documents.length > 0 &&
        group(t.documents, resource.documents.map((item) => link(item.route, item.title, "PDF")))}
      {resource.furtherReading &&
        group(t.more, link(resource.furtherReading.route, resource.furtherReading.title))}
    </nav>
  );
}

/** Whether a resource has anything to navigate between. */
export const hasOutline = (resource: Resource) =>
  resource.outline.length + resource.quizzes.length + resource.documents.length > 0 ||
  resource.furtherReading !== undefined;
