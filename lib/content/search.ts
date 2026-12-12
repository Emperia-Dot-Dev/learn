import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import { parseMarkdown } from "../markdown/parse";
import type { Library } from "./discover";
import { ancestorsOf } from "./navigate";
import { resourceTypes } from "./resource-types";
import type { Entry } from "./types";

/** One searchable page. Keys are short because the whole index is downloaded. */
export interface SearchDocument {
  id: string;
  title: string;
  /** What the result is: "Course", "Lesson", "Category"... */
  kind: string;
  /** Where it lives: "IT / DevOps / Docker". */
  trail: string;
  description?: string;
  tags?: string;
  headings?: string;
  /** Opening text, enough to match vocabulary without shipping whole lessons. */
  text?: string;
}

const TEXT_LIMIT = 600;

function kindOf(entry: Entry): string {
  switch (entry.kind) {
    case "category":
      return "Category";
    case "resource":
      return resourceTypes[entry.type].label;
    case "lesson":
      return "Lesson";
    case "quiz":
      return "Quiz";
    case "document":
      return "PDF";
  }
}

function digest(body: string): Pick<SearchDocument, "headings" | "text"> {
  const tree = parseMarkdown(body);
  const headings: string[] = [];
  const paragraphs: string[] = [];
  let length = 0;
  visit(tree, (node) => {
    if (node.type === "heading" && node.depth > 1) headings.push(toString(node));
    if (node.type === "paragraph" && length < TEXT_LIMIT) {
      const value = toString(node);
      paragraphs.push(value);
      length += value.length;
    }
  });
  return {
    headings: headings.join(" · ") || undefined,
    text: paragraphs.join(" ").slice(0, TEXT_LIMIT) || undefined,
  };
}

export function buildSearchIndex(library: Library): SearchDocument[] {
  return [...library.entries.values()].map((entry) => {
    const body = "body" in entry ? entry.body : "";
    const meta = "meta" in entry ? entry.meta : undefined;
    // Quiz text is left out: the answers would be readable in the index.
    const isQuiz = entry.kind === "quiz" || (entry.kind === "resource" && entry.type === "quiz");
    return {
      id: entry.route,
      title: entry.title,
      kind: kindOf(entry),
      trail: ancestorsOf(library, entry)
        .map((node) => node.title)
        .join(" / "),
      description: entry.description,
      tags: meta?.tags?.join(" "),
      ...(body && !isQuiz ? digest(body) : {}),
    };
  });
}
