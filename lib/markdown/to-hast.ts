import { readFileSync } from "node:fs";
import path from "node:path";
import type { Element, Root as HastRoot, Text } from "hast";
import { toString } from "hast-util-to-string";
import { imageSize } from "image-size";
import type { Root, RootContent } from "mdast";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { SKIP, visit } from "unist-util-visit";
import type { Library } from "../content/discover";
import { resolveLink } from "../content/links";
import { languages } from "../i18n/languages";
import { typeset } from "../i18n/typography";
import { highlight, languageLabel } from "./highlight";

export interface Heading {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface MarkdownContext {
  library: Library;
  /** File the Markdown came from; relative links resolve against it. */
  file: string;
  /** Section ids to use instead of those made from the headings, when there is one for each. */
  headingIds?: string[];
}

/**
 * GitHub's allow-list, which drops scripts, event handlers, iframes, styles and
 * `javascript:` links. The additions only carry information for later steps.
 */
const schema: typeof defaultSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [["className", /^language-./, "math-inline", "math-display"], "dataMeta"],
  },
};

/** Keep the text after the language in a code fence; raw HTML parsing would drop it. */
function keepCodeMeta() {
  return (tree: Root) =>
    visit(tree, "code", (node) => {
      if (node.meta) node.data = { ...node.data, hProperties: { ...node.data?.hProperties, dataMeta: node.meta } };
    });
}

/** Sanitising prefixes ids with `user-content-`; point in-page links at the new ids. */
function relinkPrefixedIds() {
  return (tree: HastRoot) => {
    const ids = new Set<string>();
    visit(tree, "element", (node) => {
      if (typeof node.properties.id === "string") ids.add(node.properties.id);
    });
    visit(tree, "element", (node) => {
      const { href } = node.properties;
      if (typeof href !== "string" || !href.startsWith("#")) return;
      const prefixed = `user-content-${decodeURIComponent(href.slice(1))}`;
      if (ids.has(prefixed)) node.properties.href = `#${prefixed}`;
    });
  };
}

/** The page title is the only `h1`; any others in the body step down a level. */
function demoteTopHeadings() {
  return (tree: HastRoot) =>
    visit(tree, "element", (node) => {
      if (node.tagName === "h1") node.tagName = "h2";
    });
}

/** A translation keeps the section ids of its original, so links to a section work in every language. */
function fixedHeadingIds(ids: string[] = []) {
  return () => (tree: HastRoot) => {
    const headings: Element[] = [];
    visit(tree, "element", (node) => {
      if (/^h[1-6]$/.test(node.tagName) && !node.properties.id) headings.push(node);
    });
    if (headings.length === ids.length) headings.forEach((node, index) => (node.properties.id = ids[index]));
  };
}

const ALERTS = ["note", "tip", "important", "warning", "caution"] as const;

/** GitHub alerts: a blockquote whose first line is `[!NOTE]`. */
function alerts() {
  return (tree: HastRoot) =>
    visit(tree, "element", (node) => {
      if (node.tagName !== "blockquote") return;
      const paragraph = node.children.find((child): child is Element => child.type === "element");
      const lead = paragraph?.tagName === "p" ? paragraph.children[0] : undefined;
      if (lead?.type !== "text") return;
      const match = /^\s*\[!(\w+)\][^\S\n]*(?:\n|$)/.exec(lead.value);
      const variant = ALERTS.find((name) => name === match?.[1]?.toLowerCase());
      if (!match || !variant) return;
      lead.value = lead.value.slice(match[0].length);
      node.tagName = "md-alert";
      node.properties = { variant };
      const isEmpty = paragraph!.children.length === 1 && !lead.value.trim();
      if (isEmpty) node.children = node.children.filter((child) => child !== paragraph);
    });
}

function links({ library, file }: MarkdownContext) {
  return () => (tree: HastRoot) =>
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName === "a" && typeof node.properties.href === "string") {
        const link = resolveLink(library, file, node.properties.href);
        if (link.kind === "broken") {
          // Keep the words, drop the dead link. Validation reports it.
          node.tagName = "span";
          node.properties = {};
        } else {
          node.properties.href = link.href;
          if (link.kind === "external") node.properties.rel = ["noopener", "noreferrer"];
          if (link.kind === "asset") node.properties.download = path.posix.basename(link.path);
        }
      }
      if (node.tagName === "img" && parent && index !== undefined) {
        const link = resolveLink(library, file, String(node.properties.src ?? ""));
        if (link.kind === "external") {
          node.properties.src = link.href;
        } else if (link.kind === "asset") {
          node.properties.src = link.href;
          Object.assign(node.properties, dimensions(path.join(library.contentRoot, link.path), node));
        } else {
          parent.children[index] = { type: "text", value: String(node.properties.alt ?? "") };
        }
      }
    });
}

/** Intrinsic size, so that images never shift the text while loading. */
function dimensions(absolutePath: string, node: Element): { width?: number; height?: number } {
  try {
    const { width, height, orientation = 1 } = imageSize(readFileSync(absolutePath));
    const [w, h] = orientation >= 5 ? [height, width] : [width, height];
    const requested = Number(node.properties.width);
    if (requested > 0 && requested < w) return { width: requested, height: Math.round((h * requested) / w) };
    return { width: Math.round(w), height: Math.round(h) };
  } catch {
    return {};
  }
}

/** Replace `<pre><code>` with highlighted code, or with a diagram for Mermaid. */
function codeBlocks() {
  return async (tree: HastRoot) => {
    const jobs: Promise<void>[] = [];
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "pre" || !parent || index === undefined) return;
      const code = node.children.find((child): child is Element => child.type === "element" && child.tagName === "code");
      if (!code) return;
      const classes = Array.isArray(code.properties.className) ? code.properties.className.map(String) : [];
      if (classes.includes("math-display")) return;

      const language = classes.find((name) => name.startsWith("language-"))?.slice(9).toLowerCase() ?? "text";
      const meta = String(code.properties.dataMeta ?? "");
      const source = toString(code).replace(/\n$/, "");

      if (language === "mermaid") {
        parent.children[index] = { type: "element", tagName: "md-diagram", properties: { source }, children: [] };
        return SKIP;
      }
      const title = /(?:title|file)="([^"]+)"/.exec(meta)?.[1];
      jobs.push(
        highlight(source, language, meta).then((pre) => {
          parent.children[index] = {
            type: "element",
            tagName: "md-code",
            properties: { source, label: title ?? languageLabel(language), named: title !== undefined },
            children: [pre],
          };
        }),
      );
      return SKIP;
    });
    await Promise.all(jobs);
  };
}

/** French spacing, everywhere but in code. */
function typography({ library }: MarkdownContext) {
  return () => (tree: HastRoot) =>
    visit(tree, (node) => {
      if (node.type === "element" && ["code", "pre", "md-code", "md-diagram"].includes(node.tagName)) return SKIP;
      if (node.type === "text") node.value = typeset(node.value, library.language);
    });
}

/** In right-to-left text, "C++" would be shown as "++C" unless it is isolated. */
function isolateSymbolNames({ library }: MarkdownContext) {
  return () => (tree: HastRoot) => {
    if (languages[library.language].direction !== "rtl") return;
    visit(tree, (node, index, parent) => {
      if (node.type === "element" && ["code", "pre", "md-code", "md-diagram"].includes(node.tagName)) return SKIP;
      if (node.type !== "text" || !parent || index === undefined) return;
      const parts = node.value.split(/([A-Za-z][A-Za-z\d]*[+#]+)/);
      if (parts.length === 1) return;
      parent.children.splice(
        index,
        1,
        ...parts.map((value, position): Element | Text =>
          position % 2 === 1
            ? { type: "element", tagName: "bdi", properties: { dir: "ltr" }, children: [{ type: "text", value }] }
            : { type: "text", value },
        ),
      );
      return index + parts.length;
    });
  };
}

/** Formulas read from left to right in every language, and no translator may touch them. */
function isolateFormulas() {
  return (tree: HastRoot) =>
    visit(tree, "element", (node) => {
      if (Array.isArray(node.properties.className) && node.properties.className.includes("katex")) {
        Object.assign(node.properties, { dir: "ltr", translate: "no" });
        return SKIP;
      }
    });
}

/** Wide tables scroll inside their own box instead of widening the page. */
function scrollableTables() {
  return (tree: HastRoot) =>
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "table" || !parent || index === undefined) return;
      parent.children[index] = { type: "element", tagName: "md-table", properties: {}, children: [node] };
      return SKIP;
    });
}

function collectHeadings(headings: Heading[]) {
  return () => (tree: HastRoot) =>
    visit(tree, "element", (node) => {
      if ((node.tagName === "h2" || node.tagName === "h3") && typeof node.properties.id === "string") {
        headings.push({ id: node.properties.id, text: toString(node), depth: node.tagName === "h2" ? 2 : 3 });
      }
    });
}

/**
 * Turn Markdown nodes into an HTML tree that is safe to render.
 *
 * Order matters: everything a contributor wrote passes the sanitiser before any
 * of our own steps add markup.
 */
export async function toHast(
  nodes: RootContent[],
  context: MarkdownContext,
): Promise<{ tree: HastRoot; headings: Heading[] }> {
  const headings: Heading[] = [];
  const processor = unified()
    .use(keepCodeMeta)
    .use(remarkRehype, { allowDangerousHtml: true, clobberPrefix: "" })
    .use(rehypeRaw)
    .use(rehypeSanitize, schema)
    .use(relinkPrefixedIds)
    .use(demoteTopHeadings)
    .use(alerts)
    .use(fixedHeadingIds(context.headingIds))
    .use(rehypeSlug)
    .use(collectHeadings(headings))
    .use(links(context))
    .use(codeBlocks)
    .use(typography(context))
    .use(isolateSymbolNames(context))
    .use(rehypeKatex)
    .use(isolateFormulas)
    .use(scrollableTables);

  const tree = (await processor.run({ type: "root", children: structuredClone(nodes) })) as HastRoot;
  // Positions are only useful while processing, and would bloat anything serialised.
  visit(tree, (node) => {
    delete node.position;
  });
  return { tree, headings };
}

/** Remove a leading `# Title`, which the page header already shows. */
export function withoutTitle(nodes: RootContent[]): RootContent[] {
  const [first, ...rest] = nodes;
  return first?.type === "heading" && first.depth === 1 ? rest : nodes;
}

