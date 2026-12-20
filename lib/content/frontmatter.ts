import { parseDocument } from "yaml";
import { fieldAliases, frontmatterFields, frontmatterSchema, type Frontmatter } from "./schema";
import type { TranslationInfo } from "./translation";
import type { Diagnostic } from "./types";

export interface ParsedFile {
  meta: Frontmatter;
  body: string;
  /** Number of lines before the body, so reported line numbers match the file. */
  bodyOffset: number;
  diagnostics: Diagnostic[];
  /** Only when the library is read in another language. */
  translation?: TranslationInfo;
}

/**
 * Split a Markdown file into validated metadata and body.
 *
 * Only YAML is accepted. Libraries that also evaluate `---js` frontmatter would
 * let a pull request run code during the build.
 *
 * A bad field is reported and dropped, and the rest of the file still loads.
 */
export function parseFrontmatter(source: string, file: string): ParsedFile {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const diagnostics: Diagnostic[] = [];
  const bare = { meta: {}, body: text, bodyOffset: 0, diagnostics };

  if (!/^---[^\S\n]*\n/.test(text)) return bare;

  const match = /^---[^\S\n]*\n([\s\S]*?)(?:^|\n)---[^\S\n]*(?:\n|$)/.exec(text);
  if (!match) {
    diagnostics.push({
      level: "error",
      file,
      line: 1,
      message: "The frontmatter block at the top of the file is never closed.",
      fix: "Add a line containing only --- after the last metadata field.",
    });
    return bare;
  }

  const body = text.slice(match[0].length);
  const bodyOffset = match[0].split("\n").length - 1;
  const doc = parseDocument(match[1] ?? "", { prettyErrors: false });

  if (doc.errors.length > 0) {
    const error = doc.errors[0]!;
    const line = 2 + (match[1] ?? "").slice(0, error.pos[0]).split("\n").length - 1;
    diagnostics.push({
      level: "error",
      file,
      line,
      message: `The frontmatter is not valid YAML: ${error.message.split("\n")[0]}`,
      fix: 'Check the indentation, and wrap any value containing ": " or "#" in double quotes.',
    });
    return { meta: {}, body, bodyOffset, diagnostics };
  }

  const raw: unknown = doc.toJS() ?? {};
  if (typeof raw !== "object" || Array.isArray(raw) || raw === null) {
    diagnostics.push({
      level: "error",
      file,
      line: 2,
      message: "The frontmatter must be a list of fields, such as `title: My course`.",
      fix: "Write one `field: value` pair per line between the --- markers.",
    });
    return { meta: {}, body, bodyOffset, diagnostics };
  }

  const lines = (match[1] ?? "").split("\n");
  const lineOf = (field: string) => {
    const index = lines.findIndex((line) => line.startsWith(`${field}:`));
    return index === -1 ? 2 : index + 2;
  };

  // `duration:` with nothing after it is an unfinished template, not a mistake.
  const fields = Object.fromEntries(Object.entries(raw).filter(([, value]) => value !== null));

  for (const field of Object.keys(fields)) {
    if (frontmatterFields.includes(field)) continue;
    const meant = fieldAliases[field.toLowerCase()] ?? frontmatterFields.find((known) => known === field.toLowerCase());
    diagnostics.push({
      level: "warning",
      file,
      line: lineOf(field),
      message: `"${field}" is not a field Learn X uses, so it will be ignored.`,
      fix: meant ? `Did you mean "${meant}"?` : `Available fields: ${frontmatterFields.join(", ")}.`,
    });
  }

  let result = frontmatterSchema.safeParse(fields);
  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = String(issue.path[0]);
      if (!(field in fields)) continue;
      diagnostics.push({
        level: "error",
        file,
        line: lineOf(field),
        message: `"${field}" ${issue.message}.`,
        fix: `Correct the value of "${field}", or remove the line if you do not need it.`,
      });
      delete fields[field];
    }
    result = frontmatterSchema.safeParse(fields);
  }

  return { meta: result.success ? result.data : {}, body, bodyOffset, diagnostics };
}

/** First level-one heading, ignoring anything inside code fences. */
export function firstHeading(body: string): string | undefined {
  let fence: string | undefined;
  for (const line of body.split("\n")) {
    const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = undefined;
      continue;
    }
    if (fence) continue;
    const heading = /^#\s+(.+?)\s*#*\s*$/.exec(line)?.[1];
    if (heading) return heading.replace(/[*_`]/g, "");
  }
  return undefined;
}
