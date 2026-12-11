import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { discover, type Library } from "./discover";
import { publishAssets } from "./publish";
import type { History } from "./types";

const root = /* turbopackIgnore: true */ process.cwd();
const historyFile = path.join(root, ".learnx", "history.json");

function load(): Library {
  const history: Record<string, History> = existsSync(historyFile)
    ? JSON.parse(readFileSync(historyFile, "utf8"))
    : {};
  return discover({
    contentRoot: path.join(root, "content"),
    includeDrafts: process.env.NODE_ENV === "development",
    history,
  });
}

let built: Library | undefined;

/**
 * The content library. Production builds read the directory once per worker;
 * in development every request sees the files as they are on disk.
 */
export const getLibrary = cache((): Library => {
  if (process.env.NODE_ENV === "development") {
    const library = load();
    publishAssets(library, path.join(root, "public"));
    return library;
  }
  return (built ??= load());
});
