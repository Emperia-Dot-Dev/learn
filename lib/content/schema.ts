import { z } from "zod";
import { levels } from "./levels";
import { parseResourceType, resourceTypeIds, resourceTypes } from "./resource-types";


/** YAML turns `title: 2024` into a number; contributors should not have to care. */
const text = z
  .union([z.string(), z.number()], { error: "must be text" })
  .transform((value) => String(value).trim())
  .refine((value) => value.length > 0, { error: "is empty" });

/** A YAML list or a comma-separated line. */
const textList = z
  .union([z.array(text), text.transform((value) => value.split(",").map((item) => item.trim()))], {
    error: "must be a list",
  })
  .transform((items) => [...new Set(items.filter(Boolean))]);

const url = z.url({ protocol: /^https?$/, error: "must be a full web address starting with https://" });

const author = z.union([text, z.object({ name: text, url: url.optional() })], {
  error: "must be a name, or a name with a url",
});

const day = z
  .union([z.date(), z.string()])
  .transform((value) => new Date(value))
  .refine((value) => !Number.isNaN(value.getTime()), { error: "must be a date like 2026-01-31" })
  .transform((value) => value.toISOString());

/**
 * Everything a contributor may write in frontmatter. All of it is optional:
 * titles come from the first heading or the file name when missing.
 */
export const frontmatterSchema = z.object({
  title: text.optional(),
  description: text.optional(),
  type: text
    .transform((value) => value.toLowerCase())
    .refine((value) => value === "lesson" || value === "category" || parseResourceType(value) !== undefined, {
      error: `must be one of: ${resourceTypeIds.map((id) => id).join(", ")}`,
    })
    .optional(),
  author: z
    .union([author, z.array(author)], { error: "must be a name or a list of names" })
    .transform((value) =>
      (Array.isArray(value) ? value : [value]).map((item) => (typeof item === "string" ? { name: item } : item)),
    )
    .optional(),
  level: text
    .transform((value) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase())
    .pipe(z.enum(levels, { error: `must be ${levels.slice(0, -1).join(", ")} or ${levels.at(-1)}` }))
    .optional(),
  duration: text.optional(),
  tags: textList.optional(),
  objectives: textList.optional(),
  prerequisites: textList.optional(),
  /** Position among siblings; overrides the number in the file name. */
  order: z.number({ error: "must be a number" }).optional(),
  license: text.optional(),
  /** Where the material was first published. */
  source: url.optional(),
  /** Set by maintainers to surface a resource on the homepage. */
  featured: z.boolean({ error: "must be true or false" }).optional(),
  /** Drafts are validated but not published. */
  draft: z.boolean({ error: "must be true or false" }).optional(),
  /** Publication date override; git history is used otherwise. */
  date: day.optional(),
});

export type Frontmatter = z.output<typeof frontmatterSchema>;

export const frontmatterFields = Object.keys(frontmatterSchema.shape);

/** Near-misses we see people write, mapped to the field they meant. */
export const fieldAliases: Record<string, string> = {
  authors: "author",
  difficulty: "level",
  time: "duration",
  tag: "tags",
  summary: "description",
  licence: "license",
  updated: "date",
};

export const entryFileNames = resourceTypeIds.map((id) => resourceTypes[id].entryFiles[0]);
