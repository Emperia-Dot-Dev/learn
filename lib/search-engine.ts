import MiniSearch, { type SearchResult } from "minisearch";
import type { SearchDocument } from "@/lib/content/search";
import { tokenize } from "@/lib/tokenize";

export type Hit = SearchResult & Pick<SearchDocument, "title" | "kind" | "trail" | "description">;

/** A whole resource is usually a better answer than one of its pages. */
const KIND_WEIGHT: Record<string, number> = { Lesson: 0.7, Quiz: 0.6, PDF: 0.6, Category: 1.1 };

export function createSearch(documents: SearchDocument[]) {
  const index = new MiniSearch<SearchDocument>({
    fields: ["title", "tags", "description", "headings", "trail", "text"],
    storeFields: ["title", "kind", "trail", "description"],
    tokenize,
    processTerm: (term) => term,
    searchOptions: {
      boost: { title: 6, tags: 3, description: 2, headings: 1.5 },
      prefix: (term) => term.length > 1,
      fuzzy: (term) => (term.length > 4 ? 0.2 : false),
      combineWith: "AND",
      boostDocument: (_id, _term, stored) => KIND_WEIGHT[String(stored?.kind)] ?? 1,
    },
  });
  index.addAll(documents);

  return (query: string, limit = 12): Hit[] => {
    const all = index.search(query) as Hit[];
    // Nothing contains every word: settle for pages that match some of them.
    return (all.length > 0 ? all : (index.search(query, { combineWith: "OR" }) as Hit[])).slice(0, limit);
  };
}
