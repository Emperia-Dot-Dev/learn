import path from "node:path";
import { localise } from "../i18n/languages";
import type { Library } from "./discover";

export type ResolvedLink =
  | { kind: "external"; href: string }
  | { kind: "anchor"; href: string }
  /** A page on this site. `path` is the content file behind it, when there is one. */
  | { kind: "page"; href: string; path?: string; hash?: string }
  | { kind: "asset"; href: string; path: string }
  | { kind: "broken"; reason: string };

/** Pages that exist outside the content directory. */
const SITE_PAGES = new Set(["/", "/explore", "/about", "/contribute"]);

/**
 * Work out what a link or image in a Markdown file points at.
 *
 * Contributors write paths relative to their file, exactly as GitHub renders
 * them. Anything that would leave the content directory is broken by definition.
 */
export function resolveLink(library: Library, fromFile: string, target: string): ResolvedLink {
  const href = target.trim();
  if (!href) return { kind: "broken", reason: "The link is empty." };
  if (href.startsWith("#")) return { kind: "anchor", href };
  if (/^(https?:)?\/\//i.test(href) || /^mailto:/i.test(href)) return { kind: "external", href };
  if (/^[a-z][a-z\d+.-]*:/i.test(href)) {
    return { kind: "broken", reason: `Links starting with "${href.split(":")[0]}:" are not allowed.` };
  }

  const [, pathname = "", hash = ""] = /^([^?#]*)(?:\?[^#]*)?(#.*)?$/.exec(href) ?? [];
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return { kind: "broken", reason: "The address contains an invalid % sequence." };
  }

  if (decoded.startsWith("/")) {
    const route = decoded.replace(/\/+$/, "") || "/";
    if (SITE_PAGES.has(route)) return { kind: "page", href: localise(route, library.language) + hash, hash };
    const encoded = localise(route, library.language).split("/").map(encodeURIComponent).join("/");
    const entry = library.entries.get(encoded);
    return entry
      ? { kind: "page", href: encoded + hash, path: entry.path, hash }
      : { kind: "broken", reason: `There is no page at ${route}.` };
  }

  const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), decoded)).replace(/\/$/, "");
  if (resolved === ".." || resolved.startsWith("../")) {
    return { kind: "broken", reason: "The path leaves the content folder." };
  }

  const route = library.routes.get(resolved);
  if (route) return { kind: "page", href: route + hash, path: resolved, hash };
  const asset = library.assets.get(resolved);
  if (asset) return { kind: "asset", href: asset.url, path: resolved };

  const folded = resolved.toLowerCase();
  const nearMiss = [...library.routes.keys(), ...library.assets.keys()].find((known) => known.toLowerCase() === folded);
  return {
    kind: "broken",
    reason: nearMiss
      ? `The file is called "${path.posix.basename(nearMiss)}"; upper and lower case must match.`
      : `There is no file at content/${resolved}.`,
  };
}
