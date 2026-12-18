import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResourceBuilder } from "@/components/contribute/ResourceBuilder";
import { MarkdownText } from "@/components/markdown/MarkdownText";
import { getLibrary } from "@/lib/content";
import { resourceTypeIds, resourceTypes } from "@/lib/content/resource-types";
import { readTemplates } from "@/lib/content/templates";
import type { ContentNode } from "@/lib/content/types";
import { github } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contribute",
  description: "Publish a course, tutorial, quiz or PDF on Learn X with one folder and one pull request. No code and no new account.",
  alternates: { canonical: "/contribute" },
};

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

const steps: { title: string; text: string }[] = [
  {
    title: "Sign in to GitHub",
    text: "GitHub is where the files of this site live. A free account is all you need.",
  },
  {
    title: "Open the editor",
    text: "Answer the three questions above and press “Write it on GitHub”. The first time, GitHub asks to fork the repository: that is your own copy to work in. Accept it.",
  },
  {
    title: "Replace the template text",
    text: "Keep the lines between the two --- markers; they hold the title and description. The Preview tab shows how the rest will look.",
  },
  {
    title: "Press “Commit changes”",
    text: "Then “Propose changes”. To add lessons, images or PDFs, open the same folder in your fork and choose Add file. Uploading several files at once works too.",
  },
  {
    title: "Open the pull request",
    text: "Press “Create pull request” and fill in the short form. This asks us to add your folder to the library.",
  },
];

const afterwards: { title: string; text: string }[] = [
  {
    title: "A check runs within minutes",
    text: "It looks for missing files, broken links and quizzes without a right answer. If something is wrong, it names the file, the line and the fix.",
  },
  {
    title: "A person reads it",
    text: "A maintainer may suggest changes. That is a conversation, not an exam.",
  },
  {
    title: "It is published",
    text: "Once merged, the site rebuilds itself. Your pages appear in the navigation and in search, with your name on them.",
  },
];

const files: { file: string; need: string; purpose: string }[] = [
  ...resourceTypeIds.map((id) => ({
    file: resourceTypes[id].entryFiles[0],
    need: "One of these",
    purpose: `Makes the folder a ${resourceTypes[id].label.toLowerCase().replace("pdf", "PDF")}`,
  })),
  { file: "modules/", need: "Optional", purpose: "Lessons, as numbered Markdown files" },
  { file: "quizzes/ or quiz.md", need: "Optional", purpose: "Interactive quizzes" },
  { file: "resources.md", need: "Optional", purpose: "Links for further reading" },
  { file: "PDF files", need: "Optional", purpose: "Shown in a viewer, offered as downloads" },
  { file: "Images", need: "Optional", purpose: "Used in your pages" },
];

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

function Steps({ items }: { items: typeof steps }) {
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

export default function ContributePage() {
  const templates = readTemplates(/* turbopackIgnore: true */ process.cwd());
  const builder = {
    templates,
    categories: listCategories(getLibrary().root.children),
    newFileUrl: github.newFileBase,
  };
  const heading = "display text-[clamp(2rem,4.5vw,3rem)]";

  return (
    <div className="shell pt-12 pb-28 sm:pt-16">
      <h1 className="display max-w-4xl text-[clamp(2.75rem,7vw,5rem)]">Know something? Write it down here.</h1>
      <p className="mt-7 max-w-2xl text-xl leading-relaxed text-soft">
        A resource is a folder with a Markdown file in it. You can create one in the browser, without installing anything
        and without seeing the code of this site.
      </p>

      <section id="start" className="mt-14 scroll-mt-24">
        <h2 className="sr-only">Start a resource</h2>
        <Suspense fallback={<div className="h-120 border border-line bg-sunken" />}>
          <ResourceBuilder {...builder} />
        </Suspense>
      </section>

      <section className="mt-24">
        <h2 className={heading}>From here to a pull request</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-soft">
          A pull request is a proposal: “please add these files”. If you have never made one, this is a good place to start.
        </p>
        <Steps items={steps} />
      </section>

      <section className="mt-24">
        <h2 className={heading}>What goes in the folder</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-soft">
          One entry file says what the folder is. Everything else is optional, and can be added later.
        </p>
        <div className="mt-8 grid gap-x-14 gap-y-10 lg:grid-cols-2">
          <MarkdownText className="min-w-0">{folderExample}</MarkdownText>
          <div className="table-scroll min-w-0" tabIndex={0} role="region" aria-label="Files in a resource folder">
            <table className="w-full text-left text-[0.9375rem]">
              <thead>
                <tr className="border-b border-ink">
                  <th className="py-2.5 pr-5 font-semibold">File</th>
                  <th className="py-2.5 pr-5 font-semibold">Required</th>
                  <th className="py-2.5 font-semibold">Purpose</th>
                </tr>
              </thead>
              <tbody>
                {files.map(({ file, need, purpose }) => (
                  <tr key={file} className="border-b border-line">
                    <td className="py-2.5 pr-5 font-mono whitespace-nowrap">{file}</td>
                    <td className="py-2.5 pr-5 whitespace-nowrap text-faint">{need}</td>
                    <td className="py-2.5 text-soft">{purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mt-24">
        <h2 className={heading}>What the files look like</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-soft">
          Markdown is plain text with a few signs for headings, lists and links. The{" "}
          <Link href="/learn/learn-x/writing-guide" className="link">
            writing guide
          </Link>{" "}
          shows everything it can do here, including formulas and diagrams.
        </p>
        <div className="mt-8 grid gap-x-8 gap-y-8 lg:grid-cols-2">
          <MarkdownText className="min-w-0">{courseExample}</MarkdownText>
          <MarkdownText className="min-w-0">{quizExample}</MarkdownText>
        </div>
      </section>

      <section className="mt-24 grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className={heading}>Prefer your own editor?</h2>
          <p className="mt-4 text-lg leading-relaxed text-soft">
            <a href={github.forkUrl} className="link">
              Fork the repository
            </a>{" "}
            and work on your computer. Larger courses are easier this way, and you can preview them exactly as they will be
            published. The preview needs Node.js 20 or later.
          </p>
        </div>
        <MarkdownText className="min-w-0">{localWorkflow}</MarkdownText>
      </section>

      <section className="mt-24">
        <h2 className={heading}>After you submit</h2>
        <Steps items={afterwards} />
      </section>

      <section className="mt-24 bg-sunken p-7 sm:p-12">
        <h2 className={heading}>What we ask of you</h2>
        <MarkdownText className="mt-6 max-w-3xl">
          {`
- **Write it yourself, or have permission.** Free to download does not mean free to republish. This matters most for PDFs and books.
- **Say under which licence.** If you state none, your own text is published under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): anyone may reuse it and must credit you.
- **Credit your sources.** Quote, link and name the people whose work you build on.
- **Check your facts and run your code.** If you used an AI assistant, you are still the author, and responsible for every sentence.
- **Write for everyone.** Describe your images, explain abbreviations, and keep "simply" and "obviously" out of it.
`}
        </MarkdownText>
        <p className="mt-8 flex flex-wrap gap-3">
          <a href={github.blob("COLLABORATION.md")} className="button button-solid">
            Read the contributor handbook
          </a>
          <a href={github.blob("README.md")} className="button button-line">
            Project README
          </a>
          <a href={github.issuesUrl} className="button button-line">
            Suggest a topic instead
          </a>
        </p>
      </section>
    </div>
  );
}
