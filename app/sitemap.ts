import type { MetadataRoute } from "next";
import { getLibrary } from "@/lib/content";
import { ownerOf } from "@/lib/content/navigate";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const library = getLibrary();
  return [
    ...["/", "/explore", "/contribute", "/about"].map((path) => ({ url: site.url + path })),
    ...[...library.entries.values()].map((entry) => ({
      url: site.url + entry.route,
      lastModified: ownerOf(library, entry)?.history?.updated,
    })),
  ];
}
