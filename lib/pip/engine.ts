import type { Hit, SearchFunction } from "../search-engine";
import { tokenize } from "../tokenize";
import { github, site } from "../site";
import type { IntentId, Knowledge } from "./types";

/**
 * How Pip finds an answer. No AI and no server: prepared answers are matched by
 * keywords, and anything else is looked up in the search index of the site.
 */
export type PipAction =
  /** A page of this site, as an English address. */
  | { kind: "page"; href: string }
  | { kind: "link"; href: string }
  | { kind: "search" }
  | { kind: "language" }
  | { kind: "theme" };

export const actions: Partial<Record<IntentId, PipAction>> = {
  about: { kind: "page", href: "/about" },
  emperia: { kind: "link", href: site.organization.url },
  explore: { kind: "page", href: "/explore" },
  courses: { kind: "page", href: "/explore?type=course" },
  quizzes: { kind: "page", href: "/explore?type=quiz" },
  pdfs: { kind: "page", href: "/explore?type=book" },
  start: { kind: "page", href: "/explore?level=Beginner" },
  search: { kind: "search" },
  contribute: { kind: "page", href: "/contribute#start" },
  github: { kind: "page", href: "/contribute" },
  english: { kind: "page", href: "/contribute" },
  rights: { kind: "link", href: github.blob("COLLABORATION.md") },
  mistake: { kind: "link", href: github.issuesUrl },
  language: { kind: "language" },
  theme: { kind: "theme" },
  source: { kind: "link", href: github.url },
  contact: { kind: "link", href: github.issuesUrl },
};

/** Questions about kinds of resource. When they also name a subject, the subject matters more. */
const aboutContent = new Set<IntentId>(["explore", "courses", "quizzes", "pdfs", "start", "search", "greeting", "about"]);

/** Arabic is often typed without its finer spelling, so questions and keywords are both simplified. */
const simplify = (word: string) =>
  word
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة$/, "ه");

const wordsOf = (text: string) => tokenize(text).map(simplify);

interface Match {
  intent?: IntentId;
  /** Words of the question that name a subject. */
  subject: string[];
}

export function understand(question: string, { answers, ignore }: Knowledge): Match {
  const words = wordsOf(question);
  const text = ` ${words.join(" ")} `;
  const used = new Set(ignore.flatMap(wordsOf));
  let best: { intent: IntentId; score: number } | undefined;

  for (const [intent, { keywords }] of Object.entries(answers) as [IntentId, Knowledge["answers"][IntentId]][]) {
    let score = 0;
    for (const keyword of keywords) {
      const open = keyword.endsWith("*");
      const parts = wordsOf(keyword);
      if (parts.length === 0 || !text.includes(` ${parts.join(" ")}${open ? "" : " "}`)) continue;
      // Phrases say more than words, and long words more than short ones.
      score += parts.length > 1 ? 2 + parts.length : parts[0]!.length > 3 ? 2 : 1;
      for (const word of words) if (parts.some((part) => word === part || (open && word.startsWith(part)))) used.add(word);
    }
    // "A typo in this lesson" is about the typo, so these only win when nothing else fits as well.
    if (aboutContent.has(intent)) score -= 0.5;
    if (score > (best?.score ?? 0)) best = { intent, score };
  }
  return { intent: best?.intent, subject: words.filter((word) => !used.has(word) && word.length > 1) };
}

export interface Reply {
  intent?: IntentId;
  hits: Hit[];
  /** What was searched for, when the answer is a list of pages. */
  query?: string;
}

/** Decide between a prepared answer, pages from the library, or both. */
export function answer(question: string, knowledge: Knowledge, search?: SearchFunction): Reply {
  const { intent, subject } = understand(question, knowledge);
  const hits = search && subject.length > 0 ? lookUp(subject, search) : [];
  if (intent && !(hits.length > 0 && aboutContent.has(intent))) return { intent, hits: [] };
  return { intent: hits.length > 0 ? undefined : intent, hits, query: subject.join(" ") };
}

/** Pages with all of the words, or else with the most telling one of them. */
function lookUp(subject: string[], search: SearchFunction): Hit[] {
  const strict = (query: string) => search(query, 4, { strict: true });
  const all = strict(subject.join(" "));
  if (all.length > 0 || subject.length === 1) return all;
  return subject.map(strict).reduce((best, hits) => ((hits[0]?.score ?? 0) > (best[0]?.score ?? 0) ? hits : best), []);
}
