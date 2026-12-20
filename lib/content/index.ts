import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { discover, type Library } from "./discover";
import { publishAssets } from "./publish";
import type { Language } from "../i18n/languages";
import type { History } from "./types";

const root = /* turbopackIgnore: true */ process.cwd();
const historyFile = path.join(root, ".learnx", "history.json");

const translationsRoot = path.join(root, "translations");

function load(language: Language): Library {
  const history: Record<string, History> = existsSync(historyFile)
    ? JSON.parse(readFileSync(historyFile, "utf8"))
    : {};
  return discover({
    contentRoot: path.join(root, "content"),
    includeDrafts: process.env.NODE_ENV === "development",
    history,
    translation: language === "en" ? undefined : { language, root: path.join(translationsRoot, language) },
  });
}

const built = new Map<Language, Library>();

/**
 * The content library. Production builds read the directory once per worker;
 * in development every request sees the files as they are on disk.
 */
export const getLibrary = cache((language: Language = "en"): Library => {
  if (process.env.NODE_ENV === "development") {
    const library = load(language);
    publishAssets(library, path.join(root, "public"));
    return library;
  }
  let library = built.get(language);
  if (!library) built.set(language, (library = load(language)));
  return library;
});
