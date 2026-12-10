import type { Element } from "hast";
import { bundledLanguages, createCssVariablesTheme, createHighlighter, type BundledLanguage, type Highlighter } from "shiki";

/** Token colours resolve to `--code-*` variables, so one tree serves both themes. */
const theme = createCssVariablesTheme({ name: "learn-x", variablePrefix: "--code-" });

let highlighter: Promise<Highlighter> | undefined;

const languageNames: Record<string, string> = {
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  jsx: "JSX",
  tsx: "TSX",
  html: "HTML",
  css: "CSS",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  sql: "SQL",
  cpp: "C++",
  "c++": "C++",
  csharp: "C#",
  py: "Python",
  sh: "Shell",
  bash: "Shell",
  shell: "Shell",
  console: "Terminal",
  shellsession: "Terminal",
  dockerfile: "Dockerfile",
  text: "Text",
  txt: "Text",
  md: "Markdown",
};

export function languageLabel(language: string): string {
  return languageNames[language] ?? language.charAt(0).toUpperCase() + language.slice(1);
}

/** `{1,3-5}` in the code fence's info string marks lines to emphasise. */
function emphasisedLines(meta: string): Set<number> {
  const lines = new Set<number>();
  for (const part of /\{([\d,\s-]+)\}/.exec(meta)?.[1]?.split(",") ?? []) {
    const [start = NaN, end = start] = part.split("-").map(Number);
    for (let line = start; line <= Math.min(end, start + 1000); line += 1) lines.add(line);
  }
  return lines;
}

export async function highlight(code: string, language: string, meta: string): Promise<Element> {
  highlighter ??= createHighlighter({ themes: [theme], langs: [] });
  const shiki = await highlighter;
  const known = language in bundledLanguages;
  if (known) await shiki.loadLanguage(language as BundledLanguage);
  const emphasised = emphasisedLines(meta);

  const tree = shiki.codeToHast(code, {
    lang: known ? language : "text",
    theme: "learn-x",
    transformers: [
      {
        pre(node) {
          // Colours come from the stylesheet.
          node.properties = { className: ["code"], tabIndex: 0 };
        },
        line(node, line) {
          if (emphasised.has(line)) this.addClassToHast(node, "line-emphasis");
        },
      },
    ],
  });
  return tree.children[0] as Element;
}
