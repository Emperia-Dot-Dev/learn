<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-lockup-dark.svg">
    <img src="public/brand/logo-lockup-light.svg" alt="Learn X" width="380">
  </picture>
</p>

<p align="center"><strong>Learn anything. Share everything.</strong></p>

<p align="center">
  <a href="https://learn.emperia.dev">learn.emperia.dev</a> ·
  <a href="COLLABORATION.md">Contributor handbook</a> ·
  <a href="https://learn.emperia.dev/contribute">Add a resource</a> ·
  <a href="https://github.com/Emperia-Dot-Dev/learn/issues/new/choose">Suggest a topic</a>
</p>

Learn X is an open library of courses, tutorials, roadmaps, cheat sheets, quizzes and PDFs. The community writes it, and every page is a file in this repository.

To publish a course, you add a folder with a Markdown file to [`content/`](content) and open a pull request. Once it is merged, the course is on the site: with navigation, search, quizzes and PDF viewer. You do not need to know React, run a database or register anywhere but on GitHub.

## Screenshots

| | |
| --- | --- |
| ![Homepage with the tagline, a search field and the folder tree of the library](docs/screenshots/home.webp) | ![Course page with lessons in the sidebar, learning objectives and a diagram](docs/screenshots/course.webp) |
| ![Lesson in the dark theme, with highlighted code and a callout](docs/screenshots/lesson-dark.webp) | ![Quiz after submitting, with the right answers and explanations](docs/screenshots/quiz.webp) |

## Features

- **The folder is the CMS.** Categories, courses, lessons, quizzes and files are discovered in `content/`. Nothing is registered by hand.
- **Nine kinds of resource:** courses, tutorials, documentation, roadmaps, cheat sheets, books and PDFs, problem sets, quizzes and projects.
- **Markdown as on GitHub,** plus highlighted code, LaTeX formulas, Mermaid diagrams and callouts.
- **Interactive quizzes** written as checkbox lists. The answers are only sent after the reader submits.
- **Search** across titles, tags, headings and text. It runs in the browser and tolerates typos.
- **PDFs** with a viewer, a download button and a sensible fallback on phones.
- **Five languages:** English, French, Arabic, Spanish and German, with their own addresses and a right-to-left layout where needed. A menu offers every other language through Google Translate.
- **Pip,** a small robot with glasses who answers questions about the site, finds pages and reads along. His answers are prepared, so there is no AI and nothing leaves the browser.
- **Dates and contributors** taken from the git history.
- **A check for pull requests** that names the file, the line and the fix.
- **Light and dark themes,** keyboard navigation and a layout made for reading.
- **Static and private.** No accounts, no tracking and no server code at run time.

## Add something

**Write in English.** The maintainers translate the library into the other languages of the site.

The quickest way needs only a browser: the [contribute page](https://learn.emperia.dev/contribute) asks three questions and opens GitHub's editor with a template. The [contributor handbook](COLLABORATION.md) explains every step in detail. This is the short version.

### A course

```text
content/IT/DevOps/Kubernetes/
├── course.md                 required: makes the folder a course
├── handbook.pdf              gets a viewer page
├── cluster.png               used in a lesson
├── modules/
│   ├── 01-introduction.md    lessons, in the order of their numbers
│   └── 02-pods.md
├── quizzes/
│   └── quiz.md
└── resources.md              further reading
```

The path becomes the address: `learn.emperia.dev/learn/it/devops/kubernetes`. If the categories do not exist yet, creating the folders creates them.

```markdown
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

Your text starts here.
```

Only the file itself is required. Without a title, the first heading or the folder name is used.

### A tutorial

One folder, one file: `content/IT/Linux/SSH-Keys/tutorial.md`.

The name of the file decides what the folder is. Use `documentation.md`, `roadmap.md`, `cheatsheet.md`, `book.md`, `problems.md`, `quiz.md` or `project.md` for the other kinds. [`templates/`](templates) has a starting point for each.

### A quiz

Put `quiz.md` next to `course.md`, or several files in `quizzes/`:

```markdown
## Question 1

Which command lists running containers?

- [ ] `docker images`
- [x] `docker ps`
- [ ] `docker pull`

Explanation: `docker ps` shows running containers only.
```

Mark more than one answer with `[x]` and readers are asked to select all that apply.

### PDFs and images

Put them in the folder of the resource. PDFs are listed by themselves. Images are used with a relative path:

```markdown
![Two nodes running three pods](cluster.png)
```

## How content discovery works

1. [`discover.ts`](lib/content/discover.ts) walks through `content/` when the site is built.
2. A folder with an entry file, such as `course.md`, is a **resource**. Every other folder is a **category**, at any depth.
3. Names become addresses: `C++` → `cpp`, `Théorie des graphes` → `theorie-des-graphes`, `01-introduction.md` → `introduction`.
4. Metadata is checked with Zod. A wrong field is reported and skipped, so that one mistake never breaks the site.
5. Next.js generates a static page for every entry, plus the search index and the sitemap.

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) has the details, including how to add a new kind of resource.

## Run it locally

You need [Node.js](https://nodejs.org) 20.9 or later.

```bash
git clone https://github.com/Emperia-Dot-Dev/learn.git
cd learn
npm install
npm run dev
```

Open <http://localhost:3000>. After changing a file in `content/`, reload the page.

| Command | What it does |
| --- | --- |
| `npm run dev` | Preview with your changes |
| `npm run validate` | Check `content/` and explain what to fix |
| `npm run validate:added` | Check only the Markdown files you added or changed |
| `npm run build` | Build the site as it will be published |
| `npm start` | Serve that build |
| `npm test` | Test the content engine |
| `npm run translate` | Translate new and changed pages ([for maintainers](docs/TRANSLATING.md)) |
| `npm run check` | Validation, lint, types and tests together |

## Structure

```text
app/            pages and routes
components/     interface, grouped by purpose
lib/content/    content engine: discovery, validation, quizzes, search
lib/markdown/   Markdown to safe HTML trees
lib/i18n/       languages and interface texts
lib/pip/        what Pip knows, in every language
content/        the library itself, in English
translations/   the library in other languages, same paths as content/
templates/      starting points for contributors
scripts/        prepare and validate content
tests/          tests for the content engine
docs/           architecture notes
.github/        checks, issue forms and pull request template
```

Built with [Next.js](https://nextjs.org) (App Router), TypeScript, Tailwind CSS, Zod, unified (remark and rehype), Shiki, KaTeX, Mermaid, MiniSearch and Lucide.

## Licence

The **software** is released under the [MIT License](LICENSE).

The **learning material is not**, or not automatically. Each resource states its own licence, and books, PDFs and images may belong to third parties with different terms. Original text without a stated licence is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Read [content/LICENSE.md](content/LICENSE.md) before you reuse anything.

Contributors need the right to share what they submit. "Free to download" is not a licence. The [handbook](COLLABORATION.md#16-copyright-and-plagiarism) explains what is fine and what is not.

The Bodoni Moda font in `assets/` is under the [SIL Open Font License](assets/OFL.txt).

## Maintainers

Learn X is maintained by [Emperia Dot Dev](https://emperia.dev) with its [contributors](https://github.com/Emperia-Dot-Dev/learn/graphs/contributors). Reach us through [issues](https://github.com/Emperia-Dot-Dev/learn/issues) or at contact@emperia.dev. Please read the [code of conduct](CODE_OF_CONDUCT.md), and report vulnerabilities as described in [SECURITY.md](SECURITY.md).
