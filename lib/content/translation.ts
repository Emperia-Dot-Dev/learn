import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";
import type { Nodes, RootContent } from "mdast";
import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import { parseMarkdown } from "../markdown/parse";
import { parseFrontmatter } from "./frontmatter";
import { isPlainQuestionTitle, parseQuiz } from "./quiz";
import type { Frontmatter } from "./schema";
import type { Diagnostic } from "./types";

/**
 * Translations live in translations/<language>/, under the path of the English
 * file. They only hold text: everything else (level, licence, order...) comes
 * from the original, so the two can never disagree about it.
 */
export const translatedFields = ["title", "description", "duration", "objectives", "prerequisites", "tags"] as const;

export interface TranslationInfo {
  /** `outdated`: the English file has changed since it was translated. */
  state: "missing" | "outdated" | "current";
  /** The English text, which gives translated pages the same section links. */
  original: string;
}

// A version such as 37977921e788 looks like a number to YAML, so a tool may have put it in quotes.
const HASH_LINE = /^translationOf: *(["']?)([a-f\d]+)\1 *\n/m;

/** Identifies a version of an English file, whatever line endings it has. */
export const versionOf = (source: string) =>
  createHash("sha256").update(source.replace(/\r\n?/g, "\n")).digest("hex").slice(0, 12);

export interface Translation {
  meta: Partial<Frontmatter>;
  body: string;
  /** Version of the English file it was made from. */
  version?: string;
  /** Mistakes in the block between the --- lines. */
  diagnostics: Diagnostic[];
}

export function parseTranslation(source: string, file: string): Translation {
  const version = HASH_LINE.exec(source)?.[2];
  const { meta, body, diagnostics } = parseFrontmatter(source.replace(HASH_LINE, ""), file);
  return {
    meta: Object.fromEntries(Object.entries(meta).filter(([field]) => (translatedFields as readonly string[]).includes(field))),
    body,
    version,
    // The line that was taken out counts for the reader of the message.
    diagnostics: diagnostics.map((item) => (version && item.line ? { ...item, line: item.line + 1 } : item)),
  };
}

export function readTranslation(root: string, file: string): Translation | undefined {
  const location = path.join(root, file);
  return existsSync(location) ? parseTranslation(readFileSync(location, "utf8"), file) : undefined;
}

/**
 * Swap code and displayed formulas for numbered markers. They must not be
 * translated, and a marker cannot be changed by accident. Diagrams stay: their
 * labels are text.
 */
export function protect(markdown: string): { text: string; blocks: string[] } {
  const blocks: string[] = [];
  const keep = (block: string, indent = "") => `${indent}⟦${blocks.push(block)}⟧`;
  const text = markdown
    .replace(/^([ \t]*)(`{3,}|~{3,})(?!`)([^\n]*)\n[\s\S]*?^\1\2[ \t]*$/gm, (block, indent: string, _fence, info: string) =>
      info.trim().startsWith("mermaid") ? block : keep(block, indent),
    )
    .replace(/^\$\$\n[\s\S]*?\n\$\$$/gm, (block) => keep(block));
  return { text, blocks };
}

export function restore(text: string, blocks: string[]): string {
  const missing = blocks.flatMap((_, index) => (text.split(`⟦${index + 1}⟧`).length === 2 ? [] : [`⟦${index + 1}⟧`]));
  if (missing.length > 0) throw new Error(`These markers must appear exactly once: ${missing.join(", ")}.`);
  return text.replace(/^[ \t]*⟦(\d+)⟧/gm, (marker, number: string) => blocks[Number(number) - 1] ?? marker);
}

/** Section ids as the site makes them from the headings of a text. */
export function headingIds(nodes: RootContent[]): string[] {
  const slugger = new GithubSlugger();
  const ids: string[] = [];
  visit({ type: "root", children: nodes }, "heading", (node) => {
    ids.push(slugger.slug(toString(node)));
  });
  return ids;
}

interface Shape {
  headings: string[];
  code: string[];
  diagrams: number;
  math: string[];
  inlineCode: string[];
  targets: string[];
  tables: string[];
  lists: string[];
}

function shapeOf(markdown: string): Shape {
  const shape: Shape = { headings: [], code: [], diagrams: 0, math: [], inlineCode: [], targets: [], tables: [], lists: [] };
  visit(parseMarkdown(markdown), (node: Nodes) => {
    if (node.type === "heading") shape.headings.push(isPlainQuestionTitle(toString(node)) ? toString(node) : `level ${node.depth}`);
    if (node.type === "code") {
      if (node.lang === "mermaid") shape.diagrams += 1;
      else shape.code.push(`${node.lang ?? ""} ${node.meta ?? ""}\n${node.value}`);
    }
    if (node.type === "math" || node.type === "inlineMath") shape.math.push(node.value);
    if (node.type === "inlineCode") shape.inlineCode.push(node.value);
    if (node.type === "link" || node.type === "image" || node.type === "definition") shape.targets.push(node.url);
    if (node.type === "table") shape.tables.push(`${node.children.length} × ${node.children[0]?.children.length}`);
    if (node.type === "list") shape.lists.push(`${node.children.length} (${node.children.map((item) => item.checked)})`);
  });
  return shape;
}

const names: Record<Exclude<keyof Shape, "diagrams">, string> = {
  headings: "headings",
  code: "code blocks",
  math: "formulas",
  inlineCode: "inline code",
  targets: "link and image addresses",
  tables: "tables",
  lists: "lists",
};

/** Word order may differ between languages, so these are compared as sets. */
const unordered = new Set<keyof Shape>(["math", "inlineCode", "targets"]);

/**
 * What a translation changed besides the words. An empty list means that the
 * page works exactly like the original.
 */
export function structureProblems(english: string, translated: string): string[] {
  const before = shapeOf(english);
  const after = shapeOf(translated);
  const problems: string[] = [];

  for (const [key, label] of Object.entries(names) as [keyof typeof names, string][]) {
    const sorted = (items: string[]) => (unordered.has(key) ? items.toSorted() : items);
    const expected = sorted(before[key]);
    const found = sorted(after[key]);
    if (expected.join("\0") === found.join("\0")) continue;
    const missing = expected.filter((item) => !found.includes(item));
    const added = found.filter((item) => !expected.includes(item));
    problems.push(
      `The ${label} differ from the original (${expected.length} there, ${found.length} here)` +
        `${missing.length > 0 ? `. Missing: ${JSON.stringify(missing.slice(0, 4))}` : ""}` +
        `${added.length > 0 ? `. New: ${JSON.stringify(added.slice(0, 4))}` : ""}.`,
    );
  }
  if (before.diagrams !== after.diagrams) problems.push("The number of diagrams differs from the original.");
  if ((english.match(/<\/?(details|summary)>/g) ?? []).join() !== (translated.match(/<\/?(details|summary)>/g) ?? []).join()) {
    problems.push("The <details> and <summary> tags differ from the original.");
  }

  const answers = (text: string) =>
    parseQuiz(parseMarkdown(text)).questions.map(
      (question) => `${question.options.map((option) => option.correct)} ${question.prompt.length > 0} ${question.explanation.length}`,
    );
  if (/^\s*- \[x\]/im.test(english) && answers(english).join("|") !== answers(translated).join("|")) {
    problems.push("The questions, right answers or explanations are not arranged as in the original.");
  }
  if ((english.match(/^Explanation:/gm) ?? []).length !== (translated.match(/^Explanation:/gm) ?? []).length) {
    problems.push('Keep the word "Explanation:" in English; readers never see it.');
  }
  return problems;
}
