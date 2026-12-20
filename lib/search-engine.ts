import MiniSearch, { type SearchResult } from "minisearch";
import type { SearchDocument } from "@/lib/content/search";
import { tokenize } from "@/lib/tokenize";

export type Hit = SearchResult & Pick<SearchDocument, "title" | "kind" | "trail" | "description">;

/** A whole resource is usually a better answer than one of its pages. */
const KIND_WEIGHT: Partial<Record<SearchDocument["kind"], number>> = { lesson: 0.7, quiz: 0.6, document: 0.6, category: 1.1 };

export type SearchFunction = (query: string, limit?: number, options?: { strict?: boolean }) => Hit[];

export function createSearch(documents: SearchDocument[]): SearchFunction {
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
      boostDocument: (_id, _term, stored) => KIND_WEIGHT[stored?.kind as SearchDocument["kind"]] ?? 1,
    },
  });
  index.addAll(documents);

  return (query, limit = 12, { strict = false } = {}) => {
    const all = index.search(query) as Hit[];
    // Nothing contains every word: settle for pages that match some of them.
    return (all.length > 0 || strict ? all : (index.search(query, { combineWith: "OR" }) as Hit[])).slice(0, limit);
  };
}
