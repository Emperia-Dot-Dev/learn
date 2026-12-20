import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { languages, translatedLanguages, type Language } from "../i18n/languages";
import { discover, IGNORED_MARKDOWN } from "./discover";
import { parseFrontmatter } from "./frontmatter";
import { readTranslation, structureProblems, versionOf } from "./translation";
import type { Diagnostic } from "./types";
import { validateContent } from "./validate";

export interface FileReport {
  /** Path from the top of the repository. */
  file: string;
  /** `ignored`: the site does not use this file, and that is fine. */
  state: "valid" | "invalid" | "ignored";
  /** Where the page will be, or why the file is not a page. */
  note?: string;
  /** Paths are from the top of the repository too. */
  diagnostics: Diagnostic[];
  /** `validateContent` reports these problems as well. */
  isKnown: boolean;
}

/** Folders with Markdown about the project itself. */
const PROJECT_FOLDERS = new Set(["docs", "templates", ".github"]);

/** Markdown files that were added, changed or renamed since a commit, from the top of the repository. */
export function changedMarkdown(root: string, base: string): string[] {
  const patterns = ["md", "mdx", "markdown"].map((extension) => `:(icase)*.${extension}`);
  const git = (...args: string[]) =>
    execFileSync("git", ["-C", root, ...args, "--", ...patterns], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0");
  const files = [
    ...git("diff", "--name-only", "-z", "--no-relative", "--diff-filter=ACMR", base),
    // On a contributor's computer, new files are often not committed yet.
    ...git("ls-files", "--others", "--exclude-standard", "-z"),
  ];
  return [...new Set(files.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

/**
 * Judge single Markdown files. `validateContent` checks everything the site
 * uses; this also notices files that the site would silently leave out.
 */
export async function checkMarkdownFiles(root: string, files: string[]): Promise<FileReport[]> {
  const contentRoot = path.join(root, "content");
  const { library, diagnostics } = await validateContent(contentRoot);
  const published = discover({ contentRoot }).routes;

  function checkContent(file: string): FileReport {
    const name = path.posix.basename(file);
    const folder = path.posix.dirname(file);
    const isRead = library.sources.has(file);
    const concerns = ({ file: place, level }: Diagnostic) =>
      place === file || (level === "error" && (isRead ? place === folder : file.startsWith(`${place}/`)));
    const found = diagnostics.filter(concerns).map((item) => ({ ...item, file: `content/${item.file}` }));
    const report = { file: `content/${file}`, diagnostics: found, isKnown: true };

    if (found.some((item) => item.level === "error")) return { ...report, state: "invalid" };
    if (isRead) {
      const route = published.get(file) ?? (name.toLowerCase() === "category.md" ? published.get(folder) : undefined);
      return { ...report, state: "valid", note: route ? decodeURI(route) : "Draft, not on the site yet" };
    }
    if (file.split("/").some((part) => /^[._]/.test(part))) {
      return ignored(report.file, "Names that start with _ or . are ignored, so this will not be on the site.", "If it should be a page, rename the file or folder.");
    }
    if (IGNORED_MARKDOWN.has(name.toLowerCase())) {
      return ignored(report.file, `A file called ${name} is a note about the folder, so it will not be on the site.`, "If it should be a page, give it another name, such as tutorial.md.");
    }
    return invalid(
      report.file,
      "No page of the site uses this file.",
      "Put it in a folder with an entry file, such as course.md or tutorial.md. If it is in one, fix the other problems of that folder first.",
    );
  }

  function checkTranslation(file: string): FileReport {
    const [, code = "", ...rest] = file.split("/");
    const original = rest.join("/");
    if (!(translatedLanguages as string[]).includes(code)) {
      return invalid(file, `"${code}" is not one of the languages of the site (${translatedLanguages.join(", ")}).`, "See docs/TRANSLATING.md for how to add a language.");
    }
    if (original === "glossary.md") return { file, state: "ignored", note: "Glossary for translators", diagnostics: [], isKnown: false };

    const english = path.join(contentRoot, original);
    // Titles taken from the name of a folder have a translation, but no English file.
    const isTitleOnly = /(^|\/)(category|section)\.md$/.test(original) && existsSync(path.dirname(english));
    if (!existsSync(english) && !isTitleOnly) {
      return invalid(file, `There is no content/${original} that this could translate.`, "Give it the path of the English file, or delete it if that file is gone.");
    }

    const translation = readTranslation(path.join(root, "translations", code), original)!;
    const problem = (level: Diagnostic["level"], message: string, fix: string): Diagnostic => ({ level, file, message, fix });
    const found: Diagnostic[] = translation.diagnostics.map((item) => ({ ...item, file }));
    if (!translation.version) {
      found.push(problem("error", "The line translationOf is missing, so nobody can tell which English text this belongs to.", "Save translations with npm run translate -- --import, which adds it."));
    } else if (!isTitleOnly || existsSync(english)) {
      const source = readFileSync(english, "utf8");
      if (translation.version !== versionOf(source)) {
        found.push(problem("warning", "The English file has changed since this was translated.", `Run npm run translate -- ${code}`));
      } else {
        for (const message of structureProblems(parseFrontmatter(source, original).body, translation.body)) {
          found.push(problem("error", message, "Change only the words. Everything else has to stay as in the English file."));
        }
      }
    }
    const state = found.some((item) => item.level === "error") ? "invalid" : "valid";
    return { file, state, note: `Translation, ${languages[code as Language].name}`, diagnostics: found, isKnown: false };
  }

  return files.map((file) => {
    const parts = file.split("/");
    if (parts[0] === "content" && parts.length > 1) return checkContent(parts.slice(1).join("/"));
    if (parts[0] === "translations" && parts.length > 2) return checkTranslation(file);
    // README.md, SECURITY.md and the like: files about a project are written in capitals.
    if (PROJECT_FOLDERS.has(parts[0]!) || /^[A-Z_]+\.md$/.test(parts.at(-1)!)) {
      return { file, state: "ignored", note: "About the project, not a page", diagnostics: [], isKnown: false };
    }
    return invalid(file, "This file is outside the content folder, so it will not be on the site.", `Move it into content/, for example content/${parts.length > 1 && parts[0]!.toLowerCase() !== "content" ? file : "IT/My-Guide/tutorial.md"}.`);
  });
}

function invalid(file: string, message: string, fix: string): FileReport {
  return { file, state: "invalid", diagnostics: [{ level: "error", file, message, fix }], isKnown: false };
}

function ignored(file: string, message: string, fix: string): FileReport {
  return { file, state: "ignored", note: "Not a page", diagnostics: [{ level: "warning", file, message, fix }], isKnown: false };
}
