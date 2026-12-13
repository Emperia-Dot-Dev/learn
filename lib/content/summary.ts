import type { Library } from "./discover";
import { ancestorsOf } from "./navigate";
import type { ResourceTypeId } from "./resource-types";
import type { Level } from "./levels";
import type { Resource } from "./types";

/** The slice of a resource that lists and filters need; safe to send to the browser. */
export interface ResourceSummary {
  route: string;
  title: string;
  description?: string;
  type: ResourceTypeId;
  level?: Level;
  duration?: string;
  tags: string[];
  /** Category titles from the top down. */
  trail: string[];
  added?: string;
  updated?: string;
}

export function summarise(library: Library, resource: Resource): ResourceSummary {
  return {
    route: resource.route,
    title: resource.title,
    description: resource.description,
    type: resource.type,
    level: resource.meta.level,
    duration: resource.meta.duration,
    tags: resource.meta.tags ?? [],
    trail: ancestorsOf(library, resource).map((node) => node.title),
    added: resource.history?.added,
    updated: resource.history?.updated,
  };
}

/** Newest first. Uncommitted resources have no date yet, so a local preview shows them on top. */
export function byNewest(key: "added" | "updated") {
  return (a: ResourceSummary, b: ResourceSummary) => {
    const left = a[key] ?? "9999";
    const right = b[key] ?? "9999";
    return right.localeCompare(left) || a.title.localeCompare(b.title);
  };
}
