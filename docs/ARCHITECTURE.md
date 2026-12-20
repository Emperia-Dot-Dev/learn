# Architecture

For people who work on the site itself. To add content, read [COLLABORATION.md](../COLLABORATION.md) instead.

## From a folder to a page

```mermaid
flowchart LR
    C[content/] --> D[discover]
    G[git log] --> D
    D --> L[Library]
    L --> P[Pages]
    L --> S[search-index.json]
    L --> Q[quiz-key/*]
    L --> F[public/files]
    L --> V[validate]
```

`discover()` reads the directory once and returns a `Library`: the tree of categories and resources, a map from address to entry, a map from file to address, the published assets, and a list of diagnostics. Everything else is a view of that object. The site, the validator and the tests all use the same function, so the check on a pull request cannot disagree with the site.

| Module | Responsibility |
| --- | --- |
| `lib/content/discover.ts` | Walks the directory, decides what each folder is, assigns addresses |
| `lib/content/resource-types.ts` | The kinds of resource, and their entry files |
| `lib/content/schema.ts`, `frontmatter.ts` | Metadata: a forgiving Zod schema, YAML only |
| `lib/content/links.ts` | Where a link in a Markdown file points |
| `lib/content/quiz.ts`, `quiz-data.ts` | Reads quizzes, separates questions from answers |
| `lib/content/validate.ts` | Turns problems into explanations |
| `lib/content/check-files.ts` | Judges the files of a pull request one by one, also those the site would leave out |
| `lib/content/history.ts` | Dates and contributors from git |
| `lib/content/translation.ts` | Reads translations, notices outdated ones, compares their structure |
| `lib/i18n/` | Languages, interface texts, plural forms and dates |
| `lib/pip/` | Pip's answers in each language, and how he picks one |
| `lib/markdown/to-hast.ts` | Markdown to a sanitised tree |
| `components/markdown/Rendered.tsx` | That tree to React elements |

## Decisions

**Problems are collected, not thrown.** A broken file is skipped and reported. One contribution can never take the site down, and contributors see all their problems at once.

**Everything is static.** All routes are generated during the build with `dynamicParams = false`. Nothing reads `content/` at run time, so no server file system is needed.

**Files are copied to `public/files`.** `scripts/prepare-content.ts` does this before every build, under slugged names. PDFs then come straight from the CDN, with support for range requests and without a size limit for responses. In development, `getLibrary()` copies new files on each request.

**Plain Markdown, not MDX.** MDX is code. It would run during the build and in the browser of every reader, and a reviewer would have to read each lesson as a program.

**Sanitise first, decorate later.** In `to-hast.ts`, raw HTML is parsed and filtered through GitHub's allow-list before our own steps add highlighting, formulas and callouts. The tree is turned into React elements directly, so no contributed HTML string is ever injected. The one exception is the SVG that Mermaid draws, which Mermaid sanitises itself (`securityLevel: "strict"`).

**Quiz answers are separate.** The page contains only the questions. The answers are a static file under `/quiz-key/`, requested on submit. They remain visible in the source on GitHub. This is practice, not an exam.

**Search runs in the browser.** The index is one static JSON file with titles, tags, headings and the first 600 characters of each page. It is loaded when search is first opened. If it grows beyond about 1 MB compressed, split it by top-level category or build it with [Pagefind](https://pagefind.app).

**English is the original, translations are a layer.** `discover()` can read the library in another language: it walks the same folders, takes the text of `translations/<language>/` where there is one, and keeps everything else from the English file. Addresses are therefore the same in every language, apart from the prefix. A page without a translation appears in English with a notice, and each translation stores a hash of its original, so that a changed page is marked as outdated. English has no prefix and its own root layout, `app/(en)`; the others share `app/[lang]`. The pages themselves are in `components/pages`.

**Other languages go through Google.** The menu links to Google's translated copy instead of loading a script, so nothing is sent to Google unless the reader chooses it. Code, formulas and names are marked `translate="no"`.

**Pip has prepared answers.** `lib/pip/engine.ts` matches keywords, and looks up any subject in a question with the search of the site. Nothing is sent anywhere. Only the small drawing is part of every page; the chat and the answers are downloaded when someone opens it. To teach him something, add an `IntentId` in `lib/pip/types.ts` and an answer in every language; the tests check that each suggested question leads somewhere. Pages with `data-reading` make him take out his book.

**Dates come from git.** Build machines use shallow clones, which would make every file look new. `history.ts` fetches the full history first, and leaves dates out if it cannot.

## Add a kind of resource

Add one entry to `resourceTypes` in `lib/content/resource-types.ts`:

```ts
podcast: {
  label: "Podcast",
  plural: "Podcasts",
  entryFiles: ["podcast.md"],
  description: "Conversations to listen to.",
},
```

Discovery, validation, search, filters and the contribute page pick it up. Add a folder of the same name to `templates/` to offer it there. If the kind needs its own layout, extend `ResourceView` in `components/reader/views.tsx`.

## Where future features fit

Entries have a stable identity, their address. Anything personal can refer to it without changing the content model:

- **Progress, bookmarks, streaks, recommendations:** keyed by address. `readingOrder()` already lists the pages of a resource. Start with browser storage, and add accounts when people ask to switch devices.
- **Ratings, comments and discussions:** keyed by address too, for example with GitHub Discussions.
- **Contributor profiles:** group `history.contributors` over all resources.
- **Versions of a course:** a `versions/` folder, or git tags.
- **Assistants:** the library is available as Markdown, with metadata and links resolved.

None of this exists yet, and nothing in the code pretends that it does.

## Interface

The visual language comes from the logo: a stem, thin arms and a diamond where an arm ends. It marks tree branches, the current lesson and list items. Colours are defined once in `app/globals.css` as paper, ink and one crimson, for both themes. Bodoni Moda is for titles only, Geist for reading and Geist Mono for paths and code.
