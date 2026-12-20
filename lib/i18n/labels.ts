import { resourceTypes, type ResourceTypeId } from "../content/resource-types";
import type { SearchKind } from "../content/search";
import type { Dictionary } from "./dictionaries/en";

/** Labels of a resource type; types that are not translated yet keep their English ones. */
export const typeLabels = (t: Pick<Dictionary, "types">, type: ResourceTypeId) => t.types[type] ?? resourceTypes[type];

export const kindLabel = (t: Pick<Dictionary, "types" | "search">, kind: SearchKind): string =>
  kind in t.search.kinds && kind !== "quiz"
    ? t.search.kinds[kind as keyof typeof t.search.kinds]
    : typeLabels(t, kind as ResourceTypeId).label;
