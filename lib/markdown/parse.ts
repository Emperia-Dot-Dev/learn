import type { Root } from "mdast";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import { unified } from "unified";

/**
 * Markdown as GitHub reads it, plus `$math$`. Plain Markdown only: MDX would
 * let a contribution run code during the build and in readers' browsers.
 */
const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath);

export function parseMarkdown(body: string): Root {
  return parser.parse(body);
}
