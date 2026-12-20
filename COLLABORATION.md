# Contributor handbook

Everything you need to add to Learn X, from the first idea to the published page. You do not have to read it in one go. If you are new to GitHub, follow the chapters in order. If not, the [short version](#the-short-version) may be enough.

**Start:** [Short version](#the-short-version) · [1. Philosophy](#1-philosophy) · [2. Who can contribute](#2-who-can-contribute) · [3. Fork](#3-fork-the-repository) · [4. Clone](#4-clone-it-optional)

**Create:** [5. Category](#5-create-a-category) · [6. Course](#6-create-a-course) · [7. Tutorials and others](#7-create-tutorials-documentation-and-the-rest) · [8. PDFs](#8-add-pdfs) · [9. Images](#9-add-images) · [10. Markdown](#10-write-markdown) · [11. Quizzes](#11-create-quizzes)

**Submit:** [12. Test](#12-test-your-content) · [13. Pull request](#13-submit-a-pull-request) · [14. What happens next](#14-what-happens-after-you-submit)

**Rules:** [15. Quality](#15-quality) · [16. Copyright](#16-copyright-and-plagiarism) · [17. Academic integrity](#17-academic-integrity) · [18. Accessibility](#18-accessibility) · [19. Names](#19-naming-conventions) · [20. Common mistakes](#20-common-mistakes)

## The short version

1. Create a folder in `content/`, inside the category where it belongs.
2. Put one entry file in it: `course.md`, `tutorial.md`, `quiz.md`...
3. Add lessons, quizzes, images and PDFs if you have them.
4. Open a pull request.

The [contribute page](https://learn.emperia.dev/contribute) does the first two steps with you in the browser.

## 1. Philosophy

Most good explanations are lost: in closed course platforms, old chats and blogs that went offline. Learn X keeps them in one public place where anyone can read them, correct them and build on them.

Three ideas follow from that:

- **The files are the site.** There is no hidden database. What you see in `content/` is what gets published.
- **Writing is enough.** Nobody should have to learn programming to share what they know about history or chemistry.
- **Small is welcome.** A corrected typo is a contribution. So is one good exercise.

## 2. Who can contribute

You. Students, teachers, professionals and self-taught people all explain things differently, and readers need that variety. You do not have to be an expert. Someone who understood a subject last month often remembers best what was confusing about it.

You need a free [GitHub account](https://github.com/signup) and something to share. Ways to help without writing a resource:

- Fix a mistake, with **Suggest an edit** at the end of any page
- Report a wrong translation, with the link at the end of a translated page
- [Suggest a topic](https://github.com/Emperia-Dot-Dev/learn/issues/new/choose)
- Review an [open pull request](https://github.com/Emperia-Dot-Dev/learn/pulls) on a subject you know

## 3. Fork the repository

A **fork** is your own copy of the project on GitHub, where you can change anything without affecting the original.

**In the browser:** open any file or folder in this repository and start to edit or add something. GitHub offers to create the fork for you. This is the easiest way for a single page or a small change.

**By hand:** press **Fork** at the top right of the [repository](https://github.com/Emperia-Dot-Dev/learn), then **Create fork**.

## 4. Clone it (optional)

You can do everything in the browser. For a longer course it is more comfortable to work on your computer, where you can see a preview. You need [Git](https://git-scm.com/downloads), and [Node.js](https://nodejs.org) 20.9 or later for the preview.

```bash
git clone https://github.com/YOUR-NAME/learn.git
cd learn
npm install
```

Create a **branch**, a named line of work, for each contribution:

```bash
git switch -c add-kubernetes-course
```

## 5. Create a category

Create a folder. That is all.

```text
content/
└── Physics/
    └── Optics/
        └── Lenses/
            └── tutorial.md
```

This creates the categories *Physics* and *Physics / Optics*. Categories can be nested as deeply as necessary, though two or three levels are easier to browse. Look through [`content/`](content) first, since your subject may already have a place.

A folder without any resource in it is not shown. To give a category a better title or a description, add an optional `category.md`:

```markdown
---
title: Physics
description: From falling apples to black holes.
---
```

## 6. Create a course

Copy [`templates/course`](templates/course) to start, or create the files yourself:

```text
content/IT/DevOps/Kubernetes/
├── course.md                 required
├── handbook.pdf              optional
├── cluster.png               optional
├── modules/                  optional
│   ├── 01-introduction.md
│   ├── 02-pods.md
│   └── 03-networking/        a folder groups several lessons
│       ├── 01-services.md
│       ├── 02-ingress.md
│       └── quiz.md
├── quizzes/                  optional
│   └── final-quiz.md
└── resources.md              optional
```

| File | Required | What happens with it |
| --- | --- | --- |
| `course.md` | **Yes** | The course page |
| `modules/*.md` | No | Lessons, in the order of their numbers |
| `quiz.md` or `quizzes/*.md` | No | Interactive quizzes |
| `resources.md` | No | A page for further reading |
| `*.pdf` | No | A page with a viewer and a download button |
| Images | No | Shown where your pages use them |
| Source and data files | No | Offered as downloads |

A complete `course.md`:

```markdown
---
title: Kubernetes basics
description: Run and update containers on a cluster.
author:
  name: Amira Ben Salah
  url: https://example.com
level: Beginner
duration: 4 hours
license: CC BY 4.0
tags:
  - Kubernetes
  - DevOps
objectives:
  - Explain what a cluster does for you
  - Deploy an application and update it without downtime
prerequisites:
  - The Docker course, or equivalent experience
---

# Kubernetes basics

One server is easy to look after. Twenty are not...
```

The part between the `---` lines is called **frontmatter**. Every field is optional:

| Field | Example | Note |
| --- | --- | --- |
| `title` | `Kubernetes basics` | Otherwise the first heading or the folder name |
| `description` | `Run containers on a cluster.` | One sentence, shown in lists and search results |
| `author` | `Amira Ben Salah` | Or a list of names, or a name with a `url` |
| `level` | `Beginner` | `Beginner`, `Intermediate` or `Advanced` |
| `duration` | `4 hours` | Your honest estimate |
| `tags` | `Kubernetes, DevOps` | A list, or separated by commas |
| `objectives` | a list | What readers can do afterwards |
| `prerequisites` | a list | What they should know before |
| `license` | `CC BY 4.0` | See [Copyright](#16-copyright-and-plagiarism) |
| `source` | `https://...` | Where it was first published |
| `order` | `2` | Position among its neighbours, instead of a number in the name |
| `draft` | `true` | Keeps it off the site for now |

Lessons are ordinary Markdown files and need no frontmatter at all. A `title` and a `description` improve the overview.

## 7. Create tutorials, documentation and the rest

Every kind of resource works in the same way: a folder with an entry file. The **name of the file** decides what it is.

| You want to share | Entry file | Template |
| --- | --- | --- |
| Lessons in a deliberate order | `course.md` | [course](templates/course) |
| One guide to one result | `tutorial.md` | [tutorial](templates/tutorial) |
| Reference material or notes | `documentation.md` | [documentation](templates/documentation) |
| What to learn, and in which order | `roadmap.md` | [roadmap](templates/roadmap) |
| The essentials on one page | `cheatsheet.md` | [cheatsheet](templates/cheatsheet) |
| A book or another PDF | `book.md` | [book](templates/book) |
| Exercises and challenges | `problems.md` | [problems](templates/problems) |
| Questions with answers | `quiz.md` | [quiz](templates/quiz) |
| A hands-on assignment | `project.md` | [project](templates/project) |

A minimal tutorial is one file, `content/IT/Linux/SSH-Keys/tutorial.md`:

````markdown
---
title: Log in with an SSH key
description: Replace your server password with something safer.
author: Your name
license: CC BY 4.0
tags: Linux, SSH
---

# Log in with an SSH key

At the end of this guide you log in to your server without a password.

## Step 1: Create a key

```bash
ssh-keygen -t ed25519
```
````

Any resource can have quizzes, PDFs and more pages. Put additional pages in `pages/` (or `modules/`, which does the same).

## 8. Add PDFs

Put the file in the folder of your resource. It is listed in the sidebar and gets its own page.

- **The name becomes the title.** `Exam-2024-Solutions.pdf` is better than `scan_003(1).pdf`.
- **The limit is 50 MB.** Below 15 MB is kinder to people on mobile connections.
- **Use text, not photos of text.** A scanned page cannot be searched or read aloud. If the content matters, write it in Markdown.
- **You need permission.** See [Copyright](#16-copyright-and-plagiarism).

If the PDF *is* the resource, use `book.md`, and describe in it what the document contains.

## 9. Add images

Put the image in the folder and use a path relative to the file you are writing:

```markdown
![Two nodes running three pods](cluster.png)
![The same cluster after an update](images/after-update.png)
![From a lesson, one folder up](../cluster.png)
```

PNG is best for screenshots, JPEG or WebP for photos and SVG for drawings. Keep them below 2 MB. Do not link to images on other websites, because they disappear.

Simple diagrams are better written as [Mermaid](https://mermaid.js.org/intro/) code, since others can correct them.

## 10. Write Markdown

If it looks right on GitHub, it looks right on Learn X.

````markdown
## A section

Text with **bold**, *italics*, `code` and a [link](https://example.com).
An empty line starts a new paragraph.

- A list
- of points

1. Numbered
2. steps

| Column | Another |
| --- | --- |
| Cell | Cell |

> [!TIP]
> Also NOTE, IMPORTANT, WARNING and CAUTION.

```python title="greet.py" {2}
def greet(name):
    return f"Hello, {name}!"
```

Inline math: $a^2 + b^2 = c^2$

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

```mermaid
flowchart LR
    Idea --> Draft --> Published
```

<details>
<summary>Solution</summary>

Hidden until someone opens it.

</details>
````

The [writing guide](https://learn.emperia.dev/learn/learn-x/writing-guide) shows each of these next to its result.

Some things are left out on purpose: scripts, embedded pages and custom styles are removed, and MDX or JSX is shown as plain text. This keeps every page safe to open.

**Links to other pages** use the path of the file, so that they work on GitHub too:

```markdown
[Next lesson](02-pods.md)
[The Docker course](../Docker/course.md)
```

## 11. Create quizzes

A quiz is a list of questions with checkboxes:

```markdown
---
title: Check your understanding
---

## Question 1

What is the smallest thing Kubernetes deploys?

- [ ] A container
- [x] A pod
- [ ] A node

Explanation: A pod wraps one or more containers that share a network address.

## Question 2

Which of these are true?

- [x] A pod can contain several containers
- [x] Pods are replaced, not repaired
- [ ] A pod keeps its IP address forever
```

1. Each question starts with a heading (`##`).
2. The text before the answers is the question. It may contain code, formulas and images.
3. `- [x]` marks a correct answer, `- [ ]` a wrong one. With several correct answers, readers have to find all of them.
4. Everything after the answers is the explanation. It is optional, and the part people learn from.

Good wrong answers are mistakes that people really make. Say in the explanation why the tempting one is wrong.

## 12. Test your content

**In the browser**, the *Preview* tab on GitHub shows most of it. The check on your pull request does the rest.

**On your computer**, ask for a report first:

```bash
npm run validate
```

```text
error      content/IT/DevOps/Kubernetes/course.md:24
           Link "modules/01-intro.md" does not work. There is no file at
           content/IT/DevOps/Kubernetes/modules/01-intro.md.
           Fix: Use a path relative to this file, such as ./diagram.png or ../02-containers.md.
```

*Errors* have to be fixed. *Suggestions* are advice.

To check only the files you added or changed, and see the address each one will get:

```bash
npm run validate:added
```

Then look at the result:

```bash
npm run dev
```

Open <http://localhost:3000>. Reload the page after you change a file.

## 13. Submit a pull request

A **pull request** asks the maintainers to take over the changes from your fork.

**In the browser:**

1. Press **Commit changes...**, describe the change in a few words and press **Propose changes**.
2. GitHub shows what you changed. Press **Create pull request**.
3. Fill in the short form and press **Create pull request** again.

To add more files to the same pull request, open your fork, choose the branch you created (often called `patch-1`), go to the folder and use **Add file**.

**On your computer:**

```bash
git add content
git commit -m "Add Kubernetes course"
git push --set-upstream origin add-kubernetes-course
```

GitHub prints a link. Open it and press **Create pull request**.

One resource per pull request is easiest to review. It does not have to be finished: create it as a *draft* if you would like early feedback.

## 14. What happens after you submit

1. **An automatic check** looks at your files within minutes. If it fails, open **Details** next to it. The report names the file, the line and the fix, and the same notes appear next to your text under *Files changed*. Under **Added Markdown** you find every Markdown file you added or changed, with its address on the site or what is wrong with it. The first check of a new contributor may have to wait until a maintainer starts it.
2. **A maintainer reads it** for correctness, clarity and copyright. Expect questions and suggestions, also if it is very good.
3. **You change what is needed** by editing the files on the same branch. The pull request updates itself.
4. **It is merged.** The site rebuilds, and your resource is online a few minutes later, with your name on it.

If nobody has answered after a week, write a comment. We may have missed it.

## 15. Quality

**Write in English.** Every resource is written in English first, so that everyone can review it and improve it. Please do not submit translations, or resources in other languages: the maintainers translate the library after a contribution is merged. Your English does not have to be perfect, and reviewers will help you with it. Examples in other languages are welcome where they are the subject, as in a language course.

Maintainers ask these questions, and you can too:

- **Is it correct?** Commands were run, calculations were checked, claims have a source.
- **Is it clear who it is for?** State the level and the prerequisites.
- **Does it show before it explains?** An example first, then the rule.
- **Is it complete in itself?** Readers reach the promised result without searching elsewhere.
- **Will it last?** Name the versions you used. Avoid "the new" and "currently".

It does not have to be perfect, and it does not have to be in formal language. Write as you would explain it to a colleague.

We do not publish advertising, resources whose purpose is to sell something, or instructions meant to harm people.

## 16. Copyright and plagiarism

By opening a pull request you confirm that you **have the right** to share the material under the licence you state.

| Material | May I add it? |
| --- | --- |
| Text, code, drawings and PDFs that you made | Yes |
| Work under an open licence, such as CC BY | Yes. State licence, author and `source`, and follow its conditions |
| Works in the public domain | Yes. Say why they are, and give the source |
| Something your teacher, school or employer made | Only with their written permission |
| A textbook or paper that is "free to download" | Not unless its licence allows sharing copies. Link to it instead |
| Text copied from a website or a book | No. Explain it in your own words, and credit the source |
| A short quotation | Yes, marked as a quotation and with its source |
| Screenshots of software | Usually, if they serve to explain it |

**State the licence** in the entry file:

```yaml
license: CC BY 4.0
source: https://example.com/original
```

If you state none, your own text is published under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): anyone may reuse and adapt it, also commercially, as long as they credit you. You remain the author and keep your rights. The MIT License covers the software of this site, not your text.

**Plagiarism**, presenting the work of others as your own, gets a contribution removed, also after it was published. Translating or rephrasing a text without credit is plagiarism too.

If you find your own work here without your consent, [tell us](https://github.com/Emperia-Dot-Dev/learn/issues/new/choose) or write to contact@emperia.dev. We take it offline while we look into it.

## 17. Academic integrity

Learn X is for understanding, not for handing in.

- **Do not publish** current exams, graded assignments or their solutions. Old exams are fine if your institution allows it.
- **Do publish** exercises you invented, with full reasoning in the solutions.
- **Cite what you rely on.** Name the textbook or the paper, with a link where possible.
- **AI tools are tools.** You may use them, but you check every statement, example and source yourself. Text that nobody has verified is not accepted. If a substantial part was generated, say so in the pull request.

## 18. Accessibility

Some readers use a screen reader, a keyboard or a small phone. A few habits help all of them:

- **Describe images** in the brackets: `![Graph of x squared, touching zero at the origin](parabola.png)`. Write what matters, not "image of a graph".
- **Use headings in order**: `##`, then `###`. Do not use bold text as a heading.
- **Write links that make sense alone**: "see the Docker course", not "click here".
- **Never rely on colour alone.** "The red line" needs a label as well.
- **Do not post code as a screenshot.** It cannot be copied, searched or read aloud.
- **Explain abbreviations** the first time, and leave out "simply", "just" and "obviously".

## 19. Naming conventions

| | Do | Avoid |
| --- | --- | --- |
| Folders | `Linear-Algebra` | `linear algebra (final) v2` |
| Lessons | `01-introduction.md` | `Lesson one.md` |
| Files | `exercise-solutions.pdf` | `scan0001.pdf` |

- Use dashes for spaces. Spaces work too, but make links harder to write.
- Two digits keep lessons sorted: `01`, `02` ... `10`. The numbers are not shown and are not part of the address.
- The name of a folder is its address. Choose well, because renaming it later breaks links from elsewhere.
- Capitals matter in links: `Diagram.png` and `diagram.png` are different files.
- Names starting with `_` or `.` are ignored.
- Use English names. They become the address of the page in every language.

## 20. Common mistakes

| What you see | Why | What to do |
| --- | --- | --- |
| "This folder has material in it but no entry file" | `course.md` or a similar file is missing or misspelled | Add it, directly in the folder of the resource |
| "This file is outside the content folder" | It was added at the top of the repository, or in a folder with another name | Move it into `content/` |
| "This file sits directly in a category" | Each resource needs its own folder | Move `SSH.md` to `SSH/tutorial.md` |
| "The frontmatter is not valid YAML" | Often a colon in a title | Use quotes: `title: "Docker: the basics"` |
| "The frontmatter block is never closed" | The second `---` is missing | Add it on its own line after the last field |
| "Link ... does not work" | Typing error, wrong folder or wrong capitals | Compare it with the name of the file. `../` goes up one folder |
| "This code block is never closed" | The closing backticks are missing | Add a line with three backticks after the code |
| "This question has no correct answer" | No answer is marked | Use `- [x]` for the right one |
| "This answer is not recognised as a checkbox" | A space is missing | `- [ ] Answer`, with a space inside and after the brackets |
| "This formula cannot be displayed" | A mistake in the LaTeX, or a price | Write money as `\$5` |
| "This would be published at ..., which ... already uses" | Two names lead to the same address | Rename one |
| "Files of type .zip cannot be published" | Archives cannot be reviewed | Add the files one by one, or link to a repository |
| My new page shows "There is no page here" in the local preview | The preview has not noticed the new file yet | Reload once more |
| My resource is missing on the site | It may be marked `draft: true`, or not merged yet | Remove the line, or be patient |

Still stuck? Ask in your pull request or [open an issue](https://github.com/Emperia-Dot-Dev/learn/issues). An unclear instruction is a mistake in this handbook, and we would like to fix it.
