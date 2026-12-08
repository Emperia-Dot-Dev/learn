/**
 * The kinds of resource the platform understands.
 *
 * This registry is the only place to touch when adding a type: discovery,
 * validation, search, filters, the contribution page and the labels across the
 * site all read from it.
 */
export interface ResourceType {
  /** Singular label, e.g. "Cheat sheet". */
  label: string;
  plural: string;
  /**
   * File that turns a folder into this kind of resource. The first name is the
   * documented one, the rest are accepted spellings.
   */
  entryFiles: readonly [string, ...string[]];
  /** Shown to readers when filtering and to contributors when choosing. */
  description: string;
}

export const resourceTypes = {
  course: {
    label: "Course",
    plural: "Courses",
    entryFiles: ["course.md"],
    description: "Lessons in a deliberate order, with quizzes and PDFs.",
  },
  tutorial: {
    label: "Tutorial",
    plural: "Tutorials",
    entryFiles: ["tutorial.md", "guide.md"],
    description: "One guide that gets the reader to one result.",
  },
  documentation: {
    label: "Documentation",
    plural: "Documentation",
    entryFiles: ["documentation.md", "docs.md"],
    description: "Reference material and notes to look things up in.",
  },
  roadmap: {
    label: "Roadmap",
    plural: "Roadmaps",
    entryFiles: ["roadmap.md"],
    description: "What to learn, and in which order.",
  },
  cheatsheet: {
    label: "Cheat sheet",
    plural: "Cheat sheets",
    entryFiles: ["cheatsheet.md", "cheat-sheet.md"],
    description: "The essentials of a topic, condensed.",
  },
  book: {
    label: "Book or PDF",
    plural: "Books and PDFs",
    entryFiles: ["book.md"],
    description: "A document to read online or download.",
  },
  problems: {
    label: "Problem set",
    plural: "Problem sets",
    entryFiles: ["problems.md", "problem-set.md", "exercises.md"],
    description: "Exercises and challenges to practise with.",
  },
  quiz: {
    label: "Quiz",
    plural: "Quizzes",
    entryFiles: ["quiz.md"],
    description: "Multiple-choice questions with explanations.",
  },
  project: {
    label: "Project",
    plural: "Projects",
    entryFiles: ["project.md"],
    description: "A hands-on assignment to build something real.",
  },
} as const satisfies Record<string, ResourceType>;

export type ResourceTypeId = keyof typeof resourceTypes;

export const resourceTypeIds = Object.keys(resourceTypes) as ResourceTypeId[];

const byEntryFile = new Map<string, ResourceTypeId>(
  resourceTypeIds.flatMap((id) => resourceTypes[id].entryFiles.map((file) => [file, id] as const)),
);

/** The resource type a file name announces, if any. */
export function typeOfEntryFile(fileName: string): ResourceTypeId | undefined {
  return byEntryFile.get(fileName.toLowerCase());
}

/** Accepts "course", "Courses", "Cheat Sheet", "cheat-sheet"... */
export function parseResourceType(value: string): ResourceTypeId | undefined {
  const key = value.toLowerCase().replace(/[^a-z]/g, "");
  return resourceTypeIds.find((id) => {
    const { label, plural, entryFiles } = resourceTypes[id];
    return [id, label, plural, ...entryFiles.map((file) => file.replace(/\.md$/, ""))].some(
      (name) => name.toLowerCase().replace(/[^a-z]/g, "") === key,
    );
  });
}
