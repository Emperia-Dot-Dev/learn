import type { Frontmatter } from "./schema";
import type { ResourceTypeId } from "./resource-types";

/** A problem found in contributed content, phrased for the person who wrote it. */
export interface Diagnostic {
  level: "error" | "warning";
  /** Path relative to the content root, with forward slashes. */
  file: string;
  line?: number;
  /** What is wrong. */
  message: string;
  /** What to do about it. */
  fix: string;
}

export interface History {
  /** ISO date of the first commit that touched the file(s). */
  added: string;
  /** ISO date of the latest commit. */
  updated: string;
  contributors: Contributor[];
}

export interface Contributor {
  name: string;
  /** GitHub login, when the commit email reveals it (noreply addresses). */
  login?: string;
}

/** Fields shared by everything that has a page on the site. */
interface EntryBase {
  title: string;
  description?: string;
  /** Public URL path, e.g. `/learn/it/devops/docker`. */
  route: string;
  /** Route segments below `/learn`. */
  segments: string[];
  /** File or folder behind this entry, relative to the content root. */
  path: string;
}

export interface Category extends EntryBase {
  kind: "category";
  order: number;
  children: ContentNode[];
}

export interface Resource extends EntryBase {
  kind: "resource";
  type: ResourceTypeId;
  /** Folder holding the resource, relative to the content root. */
  dir: string;
  meta: Frontmatter;
  body: string;
  order: number;
  /** Lessons and sections, in reading order. */
  outline: OutlineItem[];
  /** Quizzes that live next to the lessons rather than inside them. */
  quizzes: Page[];
  /** `resources.md`: links for further study. */
  furtherReading?: Page;
  documents: Document[];
  attachments: Asset[];
  history?: History;
  /** Resources and categories nested inside this folder. */
  children: ContentNode[];
}

export type ContentNode = Category | Resource;

/** A Markdown page that belongs to a resource. */
export interface Page extends EntryBase {
  kind: "lesson" | "quiz";
  meta: Frontmatter;
  body: string;
}

export interface OutlineSection {
  kind: "section";
  title: string;
  items: OutlineItem[];
}

export type OutlineItem = Page | OutlineSection;

/** A PDF, which gets its own viewer page. */
export interface Document extends EntryBase {
  kind: "document";
  asset: Asset;
}

/** A non-Markdown file published under `/files`. */
export interface Asset {
  /** Source path relative to the content root. */
  path: string;
  /** Original file name, used when downloading. */
  name: string;
  extension: string;
  url: string;
  size: number;
}

export type Entry = Category | Resource | Page | Document;
