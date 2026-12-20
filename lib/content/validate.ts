import { readFileSync } from "node:fs";
import path from "node:path";
import katex from "katex";
import type { Nodes, Root } from "mdast";
import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import { parseMarkdown } from "../markdown/parse";
import { toHast, withoutTitle } from "../markdown/to-hast";
import { formatBytes, hasValidSignature } from "./assets";
import { otherLanguageOf } from "./detect-language";
import { discover, type Library } from "./discover";
import { resolveLink } from "./links";
import { parseQuiz } from "./quiz";
import type { Diagnostic, Entry } from "./types";

const MB = 1024 * 1024;
/** GitHub rejects files over 100 MB; large files also make every clone slower. */
const MAX_FILE = 50 * MB;
const LARGE_FILE = 15 * MB;
const LARGE_IMAGE = 2 * MB;

/** Check a content directory and explain every problem found. */
export async function validateContent(contentRoot: string): Promise<{ library: Library; diagnostics: Diagnostic[] }> {
  const library = discover({ contentRoot, includeDrafts: true });
  const diagnostics = [...library.diagnostics];
  const headingIds = new Map<string, Promise<Set<string>>>();

  /** Heading ids of a page, exactly as the site generates them. */
  function idsOf(file: string): Promise<Set<string>> {
    let ids = headingIds.get(file);
    if (!ids) {
      const source = library.sources.get(file);
      ids = source
        ? toHast(withoutTitle(parseMarkdown(source.body).children), { library, file }).then(({ tree }) => {
            const found = new Set<string>();
            visit(tree, "element", (node) => {
              if (typeof node.properties.id === "string") found.add(node.properties.id);
            });
            return found;
          })
        : Promise.resolve(new Set<string>());
      headingIds.set(file, ids);
    }
    return ids;
  }

  const entriesByFile = new Map<string, Entry>([...library.entries.values()].map((entry) => [entry.path, entry]));

  for (const [file, { body, bodyOffset }] of library.sources) {
    const report = (level: Diagnostic["level"], line: number | undefined, message: string, fix: string) =>
      diagnostics.push({ level, file, line: line === undefined ? undefined : line + bodyOffset, message, fix });

    const entry = entriesByFile.get(file);
    const tree = parseMarkdown(body);
    const isQuiz = entry?.kind === "quiz" || (entry?.kind === "resource" && entry.type === "quiz");

    if (entry?.kind === "resource") {
      if (!entry.description) {
        diagnostics.push({
          level: "warning",
          file,
          line: 1,
          message: "There is no description, so cards and search results will only show the title.",
          fix: 'Add a line like `description: "Learn containers from scratch."` to the frontmatter.',
        });
      }
      if (entry.type === "book" && entry.documents.length === 0) {
        report("error", undefined, "A book needs at least one PDF in its folder.", "Add the PDF, or use documentation.md for text content.");
      }
      if (entry.documents.length > 0 && !entry.meta.license) {
        diagnostics.push({
          level: "warning",
          file,
          line: 1,
          message: "This resource includes a PDF but does not say under which licence.",
          fix: 'Add `license: "CC BY 4.0"` (or the licence that applies) to the frontmatter.',
        });
      }
    }
    if (!body.trim() && entry?.kind !== "resource" && entry !== undefined) {
      report("warning", undefined, "This page is empty.", "Write something, or delete the file until it is ready.");
    }

    checkSyntax(tree, body, report);
    const foreign = otherLanguageOf(proseOf(tree));
    if (foreign) {
      report(
        "warning",
        1,
        `This page seems to be written in ${foreign === "a language that is not English" ? foreign : `${foreign}, not in English`}.`,
        "Please write in English. We translate every page into the other languages after it is merged.",
      );
    }
    if (isQuiz) checkQuiz(tree, body, report);

    const targets: { target: string; line?: number; image: boolean; alt?: string | null }[] = [];
    visit(tree, (node: Nodes) => {
      const line = node.position?.start.line;
      if (node.type === "link" || node.type === "definition") targets.push({ target: node.url, line, image: false });
      if (node.type === "image") targets.push({ target: node.url, line, image: true, alt: node.alt });
      if (node.type === "html") {
        for (const [, tag = "", quote = "", target = ""] of node.value.matchAll(/<(a|img)\b[^>]*?\s(?:href|src)=(["'])(.*?)\2/gi)) {
          void quote;
          targets.push({ target, line, image: tag.toLowerCase() === "img", alt: /\balt=/i.test(node.value) ? "set" : undefined });
        }
      }
    });

    for (const { target, line, image, alt } of targets) {
      const link = resolveLink(library, file, target);
      if (link.kind === "broken") {
        report("error", line, `${image ? "Image" : "Link"} "${target}" does not work. ${link.reason}`, "Use a path relative to this file, such as ./diagram.png or ../02-containers.md.");
        continue;
      }
      if (image && !alt?.trim()) {
        report("warning", line, `Image "${target}" has no description for people who cannot see it.`, "Describe it between the brackets: ![What the image shows](image.png).");
      }
      if (image && link.kind === "external") {
        report("warning", line, "This image is loaded from another website and will break if it is removed there.", "Save the image next to this file and link to it, if its licence allows.");
      }
      if (link.kind === "anchor" || (link.kind === "page" && link.hash && link.path)) {
        const hash = link.kind === "anchor" ? link.href : link.hash!;
        const ids = await idsOf(link.kind === "anchor" ? file : link.path!);
        const id = decodeURIComponent(hash.slice(1));
        if (id && ids.size > 0 && !ids.has(id) && !ids.has(`user-content-${id}`)) {
          report("warning", line, `"${target}" points to a section that does not exist.`, "Section links are the heading in lower case with dashes, such as #getting-started.");
        }
      }
    }
  }

  for (const asset of library.assets.values()) {
    const problem = (level: Diagnostic["level"], message: string, fix: string) =>
      diagnostics.push({ level, file: asset.path, message, fix });
    const absolute = path.join(contentRoot, asset.path);
    const isPdf = asset.extension === "pdf";

    if (asset.size === 0) problem("error", "This file is empty.", "Export or download it again, then replace it.");
    else if (!hasValidSignature(absolute, asset.extension)) {
      problem("error", `This is not a valid .${asset.extension} file.`, "It may be damaged or have the wrong extension. Export it again in the right format.");
    } else if (isPdf && !readFileSync(absolute).subarray(-2048).includes("%%EOF")) {
      problem("error", "This PDF is incomplete: the end of the file is missing.", "Export or download it again, then replace it.");
    }
    if (asset.size > MAX_FILE) {
      problem("error", `This file is ${formatBytes(asset.size)}; the limit is ${formatBytes(MAX_FILE)}.`, "Compress it, or split it into parts.");
    } else if (asset.size > LARGE_FILE || (!isPdf && asset.size > LARGE_IMAGE)) {
      problem("warning", `This file is ${formatBytes(asset.size)}, which is slow on mobile connections.`, "Compress it if you can do so without losing quality.");
    }
  }

  return { library, diagnostics: sortDiagnostics(diagnostics) };
}

/** The sentences of a page, without code and formulas. */
function proseOf(tree: Root): string {
  const sentences: string[] = [];
  visit(tree, (node: Nodes) => {
    if (node.type === "paragraph" || node.type === "heading" || node.type === "tableCell") sentences.push(toString(node));
  });
  return sentences.join("\n");
}

type Report = (level: Diagnostic["level"], line: number | undefined, message: string, fix: string) => void;

function checkSyntax(tree: Root, body: string, report: Report) {
  const lines = body.split("\n");

  visit(tree, (node: Nodes) => {
    const line = node.position?.start.line;
    if (node.type === "code" && node.position) {
      const opening = /^[\s>]*(?:(?:[-*+]|\d+[.)])\s+)*(`{3,}|~{3,})/.exec(lines[node.position.start.line - 1] ?? "")?.[1];
      const closing = (lines[node.position.end.line - 1] ?? "").replace(/^[\s>]*/, "").trimEnd();
      const single = node.position.start.line === node.position.end.line;
      if (opening && (single || !closing.startsWith(opening) || /[^`~]/.test(closing))) {
        report("error", line, "This code block is never closed, so the rest of the page becomes code.", `Add a line with ${opening} after the code.`);
      }
    }
    if (node.type === "html") {
      const tag = /<(script|iframe|style|object|embed|form|input|button|video|audio)\b/i.exec(node.value)?.[1];
      if (tag) {
        report("warning", line, `<${tag.toLowerCase()}> is removed when the page is published.`, "Use Markdown instead, or link to the external page.");
      }
    }
    if (node.type === "math" || node.type === "inlineMath") {
      try {
        katex.renderToString(node.value, { displayMode: node.type === "math", throwOnError: true, strict: false });
      } catch (error) {
        const reason = (error instanceof Error ? error.message : String(error)).replace(/^KaTeX parse error:\s*/, "");
        report("error", line, `This formula cannot be displayed: ${reason}`, "Check the LaTeX. If the $ is a currency sign, write it as \\$.");
      }
    }
    if (node.type === "text" && /\[[^\]\n]+\] \((?:https?:|\.{0,2}\/)[^)\s]+\)/.test(node.value)) {
      report("warning", line, "There is a space between ] and ( so this is not a link.", "Remove the space: [text](address).");
    }
  });
}

function checkQuiz(tree: Root, body: string, report: Report) {
  const { questions } = parseQuiz(tree);
  if (questions.length === 0) {
    report("error", 1, "This quiz has no questions.", "Start each question with a heading such as ## Question 1.");
    return;
  }
  for (const question of questions) {
    const name = question.title ? `"${question.title}"` : "This question";
    if (question.options.length === 0) {
      report("error", question.line, `${name} has no answers.`, "List them as - [ ] Wrong answer and - [x] Right answer.");
    } else if (question.plainList) {
      report("error", question.line, `${name} has a list, but not a list of answers.`, "Start each answer with - [ ], or - [x] for a correct one.");
    } else if (question.options.length < 2) {
      report("error", question.line, `${name} has only one answer.`, "Add at least one more.");
    } else if (!question.options.some((option) => option.correct)) {
      report("error", question.line, `${name} has no correct answer.`, "Mark the right one with - [x].");
    }
    if (!question.title && question.prompt.length === 0) {
      report("error", question.line, "This question has no text.", "Write the question between the heading and the answers.");
    }
  }
  body.split("\n").forEach((text, index) => {
    if (/^\s*[-*+]\s*\[[ xX]?\](?=\S)(?!\()/.test(text) || /^\s*[-*+]\s*\[\]/.test(text)) {
      report("error", index + 1, "This answer is not recognised as a checkbox.", "Write it as - [ ] Answer, with a space inside and after the brackets.");
    }
  });
}

function sortDiagnostics(diagnostics: Diagnostic[]): Diagnostic[] {
  return diagnostics.sort(
    (a, b) =>
      (a.level === b.level ? 0 : a.level === "error" ? -1 : 1) ||
      a.file.localeCompare(b.file) ||
      (a.line ?? 0) - (b.line ?? 0),
  );
}
