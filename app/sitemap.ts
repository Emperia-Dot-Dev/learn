import type { MetadataRoute } from "next";
import { getLibrary } from "@/lib/content";
import { ownerOf } from "@/lib/content/navigate";
import { languageCodes, localise, splitPath } from "@/lib/i18n/languages";
import { site } from "@/lib/site";

/** Every page in every language it has been translated into. */
export default function sitemap(): MetadataRoute.Sitemap {
  const available = new Map<string, { languages: Record<string, string>; lastModified?: string }>();
  const add = (path: string, language: (typeof languageCodes)[number], lastModified?: string) => {
    const item = available.get(path) ?? { languages: {}, lastModified };
    item.languages[language] = site.url + localise(path, language);
    available.set(path, item);
  };

  for (const language of languageCodes) {
    for (const path of ["/", "/explore", "/contribute", "/about"]) add(path, language);
    const library = getLibrary(language);
    for (const entry of library.entries.values()) {
      if ("translation" in entry && entry.translation?.state === "missing") continue;
      add(splitPath(entry.route).path, language, ownerOf(library, entry)?.history?.updated);
    }
  }
  return [...available.values()].flatMap(({ languages, lastModified }) =>
    Object.values(languages).map((url) => ({ url, lastModified, alternates: { languages } })),
  );
}
