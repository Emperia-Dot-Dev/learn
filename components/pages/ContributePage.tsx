import type { Metadata } from "next";
import { Suspense } from "react";
import { ResourceBuilder } from "@/components/contribute/ResourceBuilder";
import { MarkdownText } from "@/components/markdown/MarkdownText";
import { getLibrary } from "@/lib/content";
import { resourceTypeIds, resourceTypes } from "@/lib/content/resource-types";
import { readTemplates } from "@/lib/content/templates";
import type { ContentNode } from "@/lib/content/types";
import { TextWithLink } from "@/components/i18n/TextWithLink";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/format";
import { typeLabels } from "@/lib/i18n/labels";
import type { Language } from "@/lib/i18n/languages";
import { alternates } from "@/lib/i18n/metadata";
import { github } from "@/lib/site";

/** Contributions are written in English, so these examples are the same in every language. */
const folderExample = `
\`\`\`text title="content/IT/DevOps/Kubernetes/"
course.md                  the course page
handbook.pdf               gets a viewer and a download button
cluster.png                used in a lesson
modules/
    01-introduction.md     lessons, in the order of their numbers
    02-pods.md
quizzes/
    quiz.md                becomes an interactive quiz
resources.md               links for further reading
\`\`\`
`;

const courseExample = `
\`\`\`markdown title="course.md"
---
title: Kubernetes basics
description: Run and update containers on a cluster.
author: Your name
level: Beginner
duration: 4 hours
license: CC BY 4.0
tags:
  - Kubernetes
  - DevOps
---

# Kubernetes basics

Why does this subject matter, and to whom?
\`\`\`
`;

const quizExample = `
\`\`\`markdown title="quizzes/quiz.md"
## Question 1

What is the smallest thing Kubernetes deploys?

- [ ] A container
- [x] A pod
- [ ] A node

Explanation: A pod wraps one or more
containers that share a network address.
\`\`\`
`;

const localWorkflow = `
\`\`\`bash
git clone https://github.com/YOUR-NAME/learn.git
cd learn
git switch -c add-kubernetes-course

cp -r templates/course content/IT/DevOps/Kubernetes
# write, then check your files and preview them

npm install
npm run validate
npm run dev

git add content
git commit -m "Add Kubernetes course"
git push --set-upstream origin add-kubernetes-course
\`\`\`
`;

function listCategories(nodes: ContentNode[], parents: string[] = []): { path: string; label: string }[] {
  return nodes.flatMap((node) =>
    node.kind === "category"
      ? [
          { path: node.path, label: [...parents, node.title].join(" / ") },
          ...listCategories(node.children, [...parents, node.title]),
        ]
      : [],
  );
}

function Steps({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className="mt-8 max-w-3xl">
      {items.map(({ title, text }, index) => (
        <li key={title} className="grid grid-cols-[2.75rem_1fr] border-t border-line py-5 sm:grid-cols-[4.5rem_1fr]">
          <span className="display text-3xl text-accent" aria-hidden="true">
            {index + 1}
          </span>
          <div>
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="mt-1 leading-relaxed text-soft">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function contributeMetadata(language: Language): Metadata {
  const t = getDictionary(language).meta;
  return { title: t.contribute, description: t.contributeDescription, alternates: alternates(language, "/contribute") };
}

export function ContributePage({ language }: { language: Language }) {
  const dictionary = getDictionary(language);
  const t = dictionary.contribute;
  const heading = "display text-[clamp(2rem,4.5vw,3rem)]";
  const intro = "mt-4 max-w-2xl text-lg leading-relaxed text-soft";
  const files: { file: string; isName: boolean; required: string; purpose: string }[] = [
    ...resourceTypeIds.map((id) => ({
      file: resourceTypes[id].entryFiles[0],
      isName: true,
      required: t.table.oneOfThese,
      purpose: fill(t.table.makes, { type: typeLabels(dictionary, id).label }),
    })),
    { file: "modules/", isName: true, required: t.table.optional, purpose: t.table.modules },
    {
      file: fill(t.table.or, { first: "quizzes/", second: "quiz.md" }),
      isName: true,
      required: t.table.optional,
      purpose: t.table.quizzes,
    },
    { file: "resources.md", isName: true, required: t.table.optional, purpose: t.table.resources },
    { file: t.table.pdfs, isName: false, required: t.table.optional, purpose: t.table.pdfsPurpose },
    { file: t.table.images, isName: false, required: t.table.optional, purpose: t.table.imagesPurpose },
  ];

  return (
    <div className="shell pt-12 pb-28 sm:pt-16">
      <h1 className="display max-w-4xl text-[clamp(2.5rem,7vw,5rem)]">{t.title}</h1>
      <p className="mt-7 max-w-2xl text-xl leading-relaxed text-soft">{t.intro}</p>

      <section id="start" className="mt-14 scroll-mt-24">
        <h2 className="sr-only">{t.start}</h2>
        <Suspense fallback={<div className="h-120 border border-line bg-sunken" />}>
          <ResourceBuilder
            templates={readTemplates(/* turbopackIgnore: true */ process.cwd())}
            categories={listCategories(getLibrary(language).root.children)}
            newFileUrl={github.newFileBase}
          />
        </Suspense>
      </section>

      <section className="mt-12 grid gap-x-16 gap-y-3 border-y border-ink py-9 lg:grid-cols-[1fr_1.9fr]">
        <h2 className="display text-[clamp(1.75rem,3.5vw,2.5rem)]">{t.englishTitle}</h2>
        <p className="max-w-2xl text-lg leading-relaxed text-soft">{t.english}</p>
      </section>

      <section className="mt-24">
        <h2 className={heading}>{t.stepsTitle}</h2>
        <p className={intro}>{t.stepsIntro}</p>
        <Steps items={t.steps} />
      </section>

      <section className="mt-24">
        <h2 className={heading}>{t.folderTitle}</h2>
        <p className={intro}>{t.folderIntro}</p>
        <div className="mt-8 grid gap-x-14 gap-y-10 lg:grid-cols-2">
          <MarkdownText language={language} className="min-w-0">
            {folderExample}
          </MarkdownText>
          <div className="table-scroll min-w-0" tabIndex={0} role="region" aria-label={t.table.label}>
            <table className="w-full text-start text-[0.9375rem]">
              <thead>
                <tr className="border-b border-ink">
                  {[t.table.file, t.table.required, t.table.purpose].map((title) => (
                    <th key={title} className="py-2.5 pe-5 text-start font-semibold last:pe-0">
                      {title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {files.map(({ file, isName, required, purpose }) => (
                  <tr key={file} className="border-b border-line">
                    <td className={`py-2.5 pe-5 whitespace-nowrap ${isName ? "font-mono" : "font-medium"}`}>
                      <bdi translate={isName ? "no" : undefined}>{file}</bdi>
                    </td>
                    <td className="py-2.5 pe-5 whitespace-nowrap text-faint">{required}</td>
                    <td className="py-2.5 text-soft">{purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mt-24">
        <h2 className={heading}>{t.filesTitle}</h2>
        <MarkdownText language={language} className="mt-4 max-w-2xl">
          {t.filesIntro}
        </MarkdownText>
        <div className="mt-8 grid gap-x-8 gap-y-8 lg:grid-cols-2">
          <MarkdownText language={language} className="min-w-0">
            {courseExample}
          </MarkdownText>
          <MarkdownText language={language} className="min-w-0">
            {quizExample}
          </MarkdownText>
        </div>
      </section>

      <section className="mt-24 grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className={heading}>{t.editorTitle}</h2>
          <p className={intro}>
            <TextWithLink
              text={t.editor}
              link={(words) => (
                <a href={github.forkUrl} className="link">
                  {words}
                </a>
              )}
            />
          </p>
        </div>
        <MarkdownText language={language} className="min-w-0">
          {localWorkflow}
        </MarkdownText>
      </section>

      <section className="mt-24">
        <h2 className={heading}>{t.afterTitle}</h2>
        <Steps items={t.after} />
      </section>

      <section className="mt-24 bg-sunken p-7 sm:p-12">
        <h2 className={heading}>{t.rulesTitle}</h2>
        <MarkdownText language={language} className="mt-6 max-w-3xl">
          {t.rules}
        </MarkdownText>
        <p className="mt-8 flex flex-wrap gap-3">
          <a href={github.blob("COLLABORATION.md")} className="button button-solid">
            {t.handbook}
          </a>
          <a href={github.blob("README.md")} className="button button-line">
            {t.readme}
          </a>
          <a href={github.issuesUrl} className="button button-line">
            {t.suggest}
          </a>
        </p>
      </section>
    </div>
  );
}
