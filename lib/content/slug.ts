/** Names whose punctuation carries the meaning; plain slugging would merge them. */
const SPECIAL_NAMES: [RegExp, string][] = [
  [/c\+\+/gi, "cpp"],
  [/\b([cfj])#/gi, "$1sharp"],
  [/(^|\s)\.net\b/gi, "$1dotnet"],
];

/** `01-introduction` → `introduction`; `2024-recap` keeps its year. */
const ORDER_PREFIX = /^(\d{1,3})(?:[\s._-]+)(?=\S)/;

/**
 * Turn a file or folder name into a URL segment. Accents are folded and
 * non-Latin letters are kept, so `Mathématiques` → `mathematiques` and
 * `رياضيات` stays readable.
 */
export function slugify(name: string): string {
  let value = name;
  for (const [pattern, replacement] of SPECIAL_NAMES) value = value.replace(pattern, replacement);
  return value
    .replace(/&/g, " and ")
    .normalize("NFKD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export function stripOrder(name: string): string {
  return name.replace(ORDER_PREFIX, "");
}

/** Leading number of a name, or Infinity so that unnumbered items sort last. */
export function orderOf(name: string): number {
  const match = ORDER_PREFIX.exec(name);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

/** Slug for a lesson or section: the ordering number never reaches the URL. */
export function pageSlug(name: string): string {
  return slugify(stripOrder(name));
}

const SMALL_WORDS = new Set(["a", "an", "and", "as", "at", "by", "for", "from", "in", "of", "on", "or", "the", "to", "vs", "with"]);

/**
 * Readable title from a file or folder name. Capitals the contributor typed
 * are respected; all-lowercase names are title-cased.
 */
export function titleFromName(name: string): string {
  const words = stripOrder(name).replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (/\p{Lu}/u.test(words)) return words;
  return words
    .split(" ")
    .map((word, index) =>
      index > 0 && SMALL_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");
}

const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Sort by explicit order first, then naturally by name. */
export function compareOrdered(a: { order: number; name: string }, b: { order: number; name: string }): number {
  if (a.order !== b.order) return a.order < b.order ? -1 : 1;
  return collator.compare(a.name, b.name);
}
