import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { MarkdownText } from "@/components/markdown/MarkdownText";
import { github, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Why Learn X exists, how it works without a database, and its relationship with Emperia Dot Dev.",
  alternates: { canonical: "/about" },
};

const sections: { title: string; text: string }[] = [
  {
    title: "Why it exists",
    text: `
Good explanations are everywhere, and hard to keep. They sit in lecture notes that nobody outside the course can open, in chat threads that scroll away, and on blogs that disappear with their hosting.

When someone finds a mistake in one of them, there is usually no way to fix it.

Open-source software solved this long ago: put the work in public, let anyone propose a change, and review it together. Learn X applies the same idea to learning material.
`,
  },
  {
    title: "How it works",
    text: `
There is no database and no admin panel. The library is a folder called \`content\` in a [GitHub repository](${github.url}).

- A folder is a category, and folders inside it are subcategories.
- A folder with an entry file, such as \`course.md\`, is a resource.
- When a change is approved, the site reads the folder again and rebuilds itself.

Navigation, search, quizzes and PDF pages all come from those files. Every page links to its source, and its complete history is public.
`,
  },
  {
    title: "What we believe",
    text: `
**Knowledge belongs to everyone.** Reading needs no account and costs nothing, and the site does not track you.

**Contributing should be easy.** If you can write a document, you can publish a course. Not knowing how to program is no obstacle.

**Authors deserve credit.** Each resource names its authors, its contributors and its licence.

**Nothing is ever finished.** Every page can be corrected by whoever notices the mistake.
`,
  },
  {
    title: "Learn X and Emperia Dot Dev",
    text: `
[Emperia Dot Dev](${site.organization.url}) is a software company based in Tunis. It started Learn X and maintains the code.

It does not own the knowledge. Authors keep the rights to what they write, and the code is released under the [MIT License](${github.blob("LICENSE")}). Anyone can fork the whole project and run their own library.
`,
  },
];

export default function AboutPage() {
  return (
    <div className="shell pt-12 pb-28 sm:pt-16">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <h1 className="display max-w-4xl text-[clamp(2.75rem,7vw,5rem)]">A library anyone can add a shelf to.</h1>
          <p className="mt-7 max-w-2xl text-xl leading-relaxed text-soft">
            Learn X is a free, open-source collection of learning material. It is written by the people who use it.
          </p>
        </div>
        <LogoMark className="hidden h-56 text-ink lg:block" />
      </div>

      <div className="mt-20">
        {sections.map(({ title, text }) => (
          <section key={title} className="grid gap-x-16 gap-y-5 border-t border-ink py-12 lg:grid-cols-[1fr_1.9fr]">
            <h2 className="display text-[clamp(1.75rem,3.5vw,2.5rem)]">{title}</h2>
            <MarkdownText className="max-w-2xl">{text}</MarkdownText>
          </section>
        ))}
      </div>

      <p className="flex flex-wrap gap-3 border-t border-ink pt-12">
        <Link href="/contribute" className="button button-solid">
          Contribute a resource
        </Link>
        <Link href="/explore" className="button button-line">
          Explore the library
        </Link>
      </p>
    </div>
  );
}
