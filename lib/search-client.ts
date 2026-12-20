import { localise, type Language } from "./i18n/languages";
import type { SearchFunction } from "./search-engine";

const loaded = new Map<Language, Promise<SearchFunction>>();

/** The search of the site, downloaded once when something first needs it. */
export function loadSearch(language: Language): Promise<SearchFunction> {
  let search = loaded.get(language);
  if (!search) {
    search = Promise.all([import("./search-engine"), fetch(localise("/search-index.json", language))]).then(
      async ([{ createSearch }, response]) => {
        if (!response.ok) throw new Error(`Search index: ${response.status}`);
        return createSearch(await response.json());
      },
    );
    loaded.set(language, search);
    // A failed download should be tried again next time.
    search.catch(() => loaded.delete(language));
  }
  return search;
}
