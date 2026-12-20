import type { Level } from "@/lib/content/levels";
import type { ResourceTypeId } from "@/lib/content/resource-types";
import type { Plural } from "../format";

/**
 * Every text of the interface, in English. The other dictionaries must have
 * exactly the same keys; TypeScript checks it.
 *
 * - `{name}` is replaced when the page is made. Keep it as it is.
 * - `[words]` in a sentence become a link. Keep exactly one pair of brackets.
 * - Texts marked "Markdown" may contain links, code and bold text.
 */
const en = {
  meta: {
    tagline: "Learn anything. Share everything.",
    description:
      "An open library of courses, tutorials, roadmaps, quizzes and PDFs. Written by the community, reviewed on GitHub, free for everyone.",
    explore: "Explore the library",
    exploreDescription: "Browse and filter every course, tutorial, roadmap, cheat sheet, quiz and PDF on Learn X.",
    contribute: "Contribute",
    contributeDescription:
      "Publish a course, tutorial, quiz or PDF on Learn X with one folder and one pull request. No code and no new account.",
    about: "About",
    aboutDescription: "Why Learn X exists, how it works without a database, and its relationship with Emperia Dot Dev.",
    category: { one: "{count} learning resource about {title}.", other: "{count} learning resources about {title}." } as Plural,
  },

  common: {
    skip: "Skip to content",
    home: "Learn X, home",
    mainNavigation: "Main",
    explore: "Explore",
    contribute: "Contribute",
    about: "About",
    menu: "Menu",
    github: "Learn X on GitHub",
    theme: "Switch between light and dark theme",
    breadcrumb: "Breadcrumb",
    library: "Library",
    resources: { one: "{count} resource", other: "{count} resources" } as Plural,
    updated: "Updated {date}",
  },

  language: {
    button: "Language: {name}",
    translateTo: "Translate to",
    other: "Another language",
    choose: "Choose a language",
    translate: "Translate",
    note: "Google translates the page automatically, on its own copy of this site. It can see what you read there.",
  },

  /** The rest of what Pip says is in lib/pip. */
  pip: {
    open: "Ask Pip, your guide",
    hint: "New here? I'm Pip. Ask me anything about this library.",
  },

  footer: {
    motto: "Knowledge belongs to everyone.",
    project: "Learn X is an open-source project by [Emperia Dot Dev], built with its community.",
    library: "Library",
    exploreAll: "Explore everything",
    writingGuide: "Writing guide",
    takePart: "Take part",
    contribute: "Contribute a resource",
    suggest: "Suggest a topic",
    review: "Review open pull requests",
    contributors: "Contributors",
    projectTitle: "Project",
    source: "Source on GitHub",
    handbook: "Contributor handbook",
    license: "MIT License (code)",
  },

  search: {
    open: "Search",
    hero: "Search courses, lessons, topics",
    dialog: "Search Learn X",
    label: "Search courses, lessons and topics",
    placeholder: "Docker, eigenvalues, C++...",
    close: "Close search",
    results: "Results",
    count: { one: "{count} result", other: "{count} results" } as Plural,
    failed: "Search could not be loaded. Check your connection and type again, or [browse the library].",
    nothing: "Nothing here about “{query}” yet.",
    writeIt: "Know the subject? [Write the first resource].",
    categories: "Or start from a category",
    kinds: { category: "Category", lesson: "Lesson", quiz: "Quiz", document: "PDF" },
  },

  /** Kinds of resource. New ones fall back to the English labels in resource-types.ts. */
  types: {
    course: { label: "Course", plural: "Courses", description: "Lessons in a deliberate order, with quizzes and PDFs." },
    tutorial: { label: "Tutorial", plural: "Tutorials", description: "One guide that gets the reader to one result." },
    documentation: {
      label: "Documentation",
      plural: "Documentation",
      description: "Reference material and notes to look things up in.",
    },
    roadmap: { label: "Roadmap", plural: "Roadmaps", description: "What to learn, and in which order." },
    cheatsheet: { label: "Cheat sheet", plural: "Cheat sheets", description: "The essentials of a topic, condensed." },
    book: { label: "Book or PDF", plural: "Books and PDFs", description: "A document to read online or download." },
    problems: { label: "Problem set", plural: "Problem sets", description: "Exercises and challenges to practise with." },
    quiz: { label: "Quiz", plural: "Quizzes", description: "Multiple-choice questions with explanations." },
    project: { label: "Project", plural: "Projects", description: "A hands-on assignment to build something real." },
  } as Partial<Record<ResourceTypeId, { label: string; plural: string; description: string }>>,

  levels: {
    Beginner: "Beginner",
    Intermediate: "Intermediate",
    Advanced: "Advanced",
  } as Record<Level, string>,

  browser: {
    word: "Filter by word",
    type: "Type",
    allTypes: "All types",
    level: "Level",
    allLevels: "All levels",
    tag: "Tag",
    allTags: "All tags",
    sort: "Sort by",
    byTitle: "Title, A to Z",
    byUpdate: "Recently updated",
    /** `{total}` is a text such as "10 resources". */
    filtered: "{shown} of {total}",
    clear: "Clear filters",
    nothing: "No resource matches these filters. Remove one, or [add what is missing].",
  },

  home: {
    /** Two lines. */
    title: ["Learn anything.", "Share everything."],
    intro:
      "An open library of courses, tutorials, quizzes and PDFs. Every page is a file on GitHub, so anyone can write one, and anyone can make it better.",
    browse: "Browse the library",
    add: "Add a resource",
    tree: "A look inside the library",
    yourTopic: "your-topic",
    byCategory: "Browse by category",
    featured: "A good place to start",
    recent: "Recently added",
    all: { one: "All {count} resources", other: "All {count} resources" } as Plural,
    /** Two lines. */
    publishTitle: ["Add a folder.", "Publish a course."],
    publish:
      "There is no form to fill in and no account to create here. Write in Markdown, open a pull request, and once it is merged your files become pages. You never touch the code of this site.",
    how: "How to contribute",
    viewOnGitHub: "View on GitHub",
    mapping: {
      course: "The course page, at",
      lesson: "The first lesson, in the sidebar and in search",
      quiz: "An interactive quiz with feedback and a score",
      pdf: "A page with a viewer and a download button",
    },
  },

  explore: {
    title: "The library",
    intro: "Everything the community has published. Pick a category, or narrow the list down.",
    categories: "Categories",
    resources: "Resources",
    categoriesIn: "Categories in {title}",
    empty: "Nothing about {title} yet",
    missing: "What is missing in {title}?",
    invite: "Anyone can add a resource. It is a folder with a Markdown file, and you can create it in the browser.",
    addHere: "Add a resource here",
  },

  reader: {
    overview: "Overview",
    lessons: "Lessons",
    quizzes: "Quizzes",
    documents: "Documents",
    more: "More",
    files: "Files",
    inThisFolder: "In this folder",
    related: "Related",
    tags: "Tags",
    quizHint: "Quiz",
    type: "Type",
    level: "Level",
    time: "Time",
    author: "Author",
    authors: "Authors",
    start: "Start with “{title}”",
    objectives: "What you will be able to do",
    prerequisites: "Before you start",
    readDocument: "Read the document",
    previousAndNext: "Previous and next",
    previous: "Previous",
    next: "Next",
    onThisPage: "On this page",
    pdfFrom: "A PDF from “{title}”, {size}.",
    /** Added to the description of a PDF on translated pages. Empty in English. */
    pdfLanguage: "",
    download: "Download ({size})",
    downloadFile: "Download {name}",
    newTab: "Open in a new tab",
    noEmbed:
      "This browser does not show PDFs inside a page. Open the document in its own tab, or download it to read it later.",
    suggestEdit: "Suggest an edit",
    viewSource: "View source on GitHub",
    licence: "Licence: {name}.",
    noLicence: "No licence is stated for this resource.",
    firstPublished: "First published at [{host}].",
    lastUpdated: "Last updated {date}.",
    contributors: "Contributors:",
  },

  /** Only shown on translated pages, so the English texts are never seen. */
  translation: {
    missing: "This page has not been translated yet, so you are reading the English original.",
    missingAction: "Translate it with Google",
    outdated: "The English original has been improved since this translation was made.",
    outdatedAction: "Read the latest version",
    credit: "Translated from English with the help of AI.",
    original: "Read the original",
    report: "Report a translation mistake",
  },

  markdown: {
    note: "Note",
    tip: "Tip",
    important: "Important",
    warning: "Warning",
    caution: "Caution",
    sectionLink: "Link to this section",
    table: "Table",
    copy: "Copy",
    copyCode: "Copy code",
    copied: "Copied",
    diagram: "Diagram. Its text version follows.",
    diagramText: "Diagram as text",
    done: "Done",
    toDo: "To do",
  },

  quiz: {
    question: "Question {number}",
    correct: "Correct",
    incorrect: "Not quite",
    selectAll: "Select all that apply.",
    yourAnswerCorrect: "Your answer, correct",
    correctAnswer: "Correct answer",
    yourAnswer: "Your answer",
    why: "Why",
    score: "{score} of {total} correct",
    perfect: "Every answer is right.",
    review: "Each question below shows the right answer, and the reason where the author gave one.",
    retry: "Try again",
    submit: "Submit answers",
    checking: "Checking...",
    failed: "The answers could not be loaded. Check your connection and submit again.",
    incomplete: {
      one: "{count} question still needs an answer.",
      other: "{count} questions still need an answer.",
    } as Plural,
    progress: "{done} of {total} answered",
    noScript: "Checking the answers needs JavaScript.",
  },

  builder: {
    what: "What are you sharing?",
    where: "Where does it belong?",
    chooseCategory: "Choose a category",
    newCategory: "A new category",
    newCategoryName: "Name of the new category. Use / for a category inside another.",
    title: "What is it called?",
    titlePlaceholder: "Kubernetes basics",
    preview: "What will be created",
    publishedAt: "Published at",
    write: "Write it on GitHub",
    notReady: "Choose a category and a title first",
    hint: "Opens GitHub's editor with the template filled in. The first time, GitHub asks you to fork the project. If the editor then opens empty, come back and press the button again.",
    copyTemplate: "Copy the template",
  },

  contribute: {
    title: "Know something? Write it down here.",
    intro:
      "A resource is a folder with a Markdown file in it. You can create one in the browser, without installing anything and without seeing the code of this site.",
    start: "Start a resource",
    englishTitle: "Write in English. We translate it.",
    english:
      "Every resource is written in English first, so that everyone can review it and improve it. Once it is merged, we translate it into the other languages of this site. Your English does not have to be perfect: reviewers will help you with it.",
    stepsTitle: "From here to a pull request",
    stepsIntro:
      "A pull request is a proposal: “please add these files”. If you have never made one, this is a good place to start.",
    steps: [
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
        text: "Write in English. Keep the lines between the two --- markers; they hold the title and description. The Preview tab shows how the rest will look.",
      },
      {
        title: "Press “Commit changes”",
        text: "Then “Propose changes”. To add lessons, images or PDFs, open the same folder in your fork and choose Add file. Uploading several files at once works too.",
      },
      {
        title: "Open the pull request",
        text: "Press “Create pull request” and fill in the short form. This asks us to add your folder to the library.",
      },
    ],
    folderTitle: "What goes in the folder",
    folderIntro: "One entry file says what the folder is. Everything else is optional, and can be added later.",
    table: {
      label: "Files in a resource folder",
      file: "File",
      required: "Required",
      purpose: "Purpose",
      oneOfThese: "One of these",
      optional: "Optional",
      /** `{type}` is a label such as "Course". */
      makes: "Makes the folder a resource of this kind: {type}",
      or: "{first} or {second}",
      pdfs: "PDF files",
      images: "Images",
      modules: "Lessons, as numbered Markdown files",
      quizzes: "Interactive quizzes",
      resources: "Links for further reading",
      pdfsPurpose: "Shown in a viewer, offered as downloads",
      imagesPurpose: "Used in your pages",
    },
    filesTitle: "What the files look like",
    /** Markdown. Keep the address of the link. */
    filesIntro:
      "Markdown is plain text with a few signs for headings, lists and links. The [writing guide](/learn/learn-x/writing-guide) shows everything it can do here, including formulas and diagrams.",
    editorTitle: "Prefer your own editor?",
    editor:
      "[Fork the repository] and work on your computer. Larger courses are easier this way, and you can preview them exactly as they will be published. The preview needs Node.js 20 or later.",
    afterTitle: "After you submit",
    after: [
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
      {
        title: "We translate it",
        text: "Until then, readers in other languages see your English text.",
      },
    ],
    rulesTitle: "What we ask of you",
    /** Markdown list. Keep the address of the link. */
    rules: `- **Write in English.** We take care of the translations, so please do not submit your own.
- **Write it yourself, or have permission.** Free to download does not mean free to republish. This matters most for PDFs and books.
- **Say under which licence.** If you state none, your own text is published under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): anyone may reuse it and must credit you.
- **Credit your sources.** Quote, link and name the people whose work you build on.
- **Check your facts and run your code.** If you used an AI assistant, you are still the author, and responsible for every sentence.
- **Write for everyone.** Describe your images, explain abbreviations, and keep "simply" and "obviously" out of it.`,
    handbook: "Read the contributor handbook",
    readme: "Project README",
    suggest: "Suggest a topic instead",
  },

  about: {
    title: "A library anyone can add a shelf to.",
    intro: "Learn X is a free, open-source collection of learning material. It is written by the people who use it.",
    /** Markdown. Keep `{github}`, `{license}` and `{emperia}`: they become addresses. */
    sections: [
      {
        title: "Why it exists",
        text: `Good explanations are everywhere, and hard to keep. They sit in lecture notes that nobody outside the course can open, in chat threads that scroll away, and on blogs that disappear with their hosting.

When someone finds a mistake in one of them, there is usually no way to fix it.

Open-source software solved this long ago: put the work in public, let anyone propose a change, and review it together. Learn X applies the same idea to learning material.`,
      },
      {
        title: "How it works",
        text: `There is no database and no admin panel. The library is a folder called \`content\` in a [GitHub repository]({github}).

- A folder is a category, and folders inside it are subcategories.
- A folder with an entry file, such as \`course.md\`, is a resource.
- When a change is approved, the site reads the folder again and rebuilds itself.

Navigation, search, quizzes and PDF pages all come from those files. Every page links to its source, and its complete history is public.`,
      },
      {
        title: "In your language",
        text: `Contributors write in English, so that everyone can review everything. We translate the library into other languages with the help of AI, and correct what readers report.

A page that has no translation yet appears in English. For any other language, the menu at the top opens a copy translated by Google.`,
      },
      {
        title: "What we believe",
        text: `**Knowledge belongs to everyone.** Reading needs no account and costs nothing, and the site does not track you.

**Contributing should be easy.** If you can write a document, you can publish a course. Not knowing how to program is no obstacle.

**Authors deserve credit.** Each resource names its authors, its contributors and its licence.

**Nothing is ever finished.** Every page can be corrected by whoever notices the mistake.`,
      },
      {
        title: "Learn X and Emperia Dot Dev",
        text: `[Emperia Dot Dev]({emperia}) is a software company based in Tunis. It started Learn X and maintains the code.

It does not own the knowledge. Authors keep the rights to what they write, and the code is released under the [MIT License]({license}). Anyone can fork the whole project and run their own library.`,
      },
    ],
    contribute: "Contribute a resource",
    explore: "Explore the library",
  },

  notFound: {
    title: "There is no page here",
    text: "It may have been renamed, or nobody has written it yet. Search the library, or write it yourself.",
    report: "Report a broken link",
  },
};

export type Dictionary = typeof en;
export default en;
