import { prefixOf } from "../i18n/languages";
import type { Library } from "./discover";
import type { Category, ContentNode, Entry, OutlineItem, Page, Resource } from "./types";

/** Every resource at or below a node, in display order. */
export function resourcesUnder(node: ContentNode): Resource[] {
  const nested = node.children.flatMap(resourcesUnder);
  return node.kind === "resource" ? [node, ...nested] : nested;
}

export function subcategories(node: ContentNode): Category[] {
  return node.children.filter((child) => child.kind === "category");
}

/** Entries from the library root down to (not including) the given one. */
export function ancestorsOf(library: Library, entry: Entry): ContentNode[] {
  const trail: ContentNode[] = [];
  for (let depth = 1; depth < entry.segments.length; depth += 1) {
    const route = `${prefixOf(library.language)}/learn/${entry.segments.slice(0, depth).map(encodeURIComponent).join("/")}`;
    const ancestor = library.entries.get(route);
    if (ancestor?.kind === "category" || ancestor?.kind === "resource") trail.push(ancestor);
  }
  return trail;
}

/** The resource a lesson, quiz or PDF belongs to. */
export function ownerOf(library: Library, entry: Entry): Resource | undefined {
  if (entry.kind === "resource") return entry;
  return ancestorsOf(library, entry).findLast((node) => node.kind === "resource");
}

export function flattenOutline(items: OutlineItem[]): Page[] {
  return items.flatMap((item) => (item.kind === "section" ? flattenOutline(item.items) : [item]));
}

/** Pages of a resource in the order a reader goes through them. */
export function readingOrder(resource: Resource): (Resource | Page)[] {
  return [
    resource,
    ...flattenOutline(resource.outline),
    ...resource.quizzes,
    ...(resource.furtherReading ? [resource.furtherReading] : []),
  ];
}

/** Resources most like this one: shared tags first, then shared categories. */
export function relatedResources(library: Library, resource: Resource, limit = 4): Resource[] {
  const tags = new Set(resource.meta.tags?.map((tag) => tag.toLowerCase()));
  return resourcesUnder(library.root)
    .filter((other) => other !== resource)
    .map((other) => {
      const sharedTags = other.meta.tags?.filter((tag) => tags.has(tag.toLowerCase())).length ?? 0;
      let sharedDepth = 0;
      while (
        sharedDepth < resource.segments.length - 1 &&
        resource.segments[sharedDepth] === other.segments[sharedDepth]
      ) {
        sharedDepth += 1;
      }
      return { other, score: sharedTags * 3 + sharedDepth };
    })
    .filter(({ score }) => score >= 2)
    .sort((a, b) => b.score - a.score || a.other.title.localeCompare(b.other.title))
    .slice(0, limit)
    .map(({ other }) => other);
}
