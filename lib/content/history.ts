import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { Contributor, History } from "./types";

const run = promisify(execFile);

const git = async (cwd: string, ...args: string[]) =>
  (await run("git", args, { cwd, maxBuffer: 1024 * 1024 * 512, timeout: 120_000 })).stdout;

/**
 * Dates and contributors for every file under content/, read from git.
 *
 * Build machines usually have a shallow clone, where the oldest commit appears
 * to have created everything. The full history is fetched when possible; when it
 * is not, no dates are returned rather than wrong ones.
 */
export async function readHistory(
  repoRoot: string,
  remoteUrl?: string,
): Promise<{ history: Record<string, History>; note?: string }> {
  try {
    // A copy of the project inside another repository must not pick up that repository's log.
    const prefix = (await git(repoRoot, "rev-parse", "--show-prefix")).trim();
    if (prefix) return { history: {}, note: "The project is not at the root of its git repository; dates are omitted." };
    if ((await git(repoRoot, "rev-parse", "--is-shallow-repository")).trim() === "true") {
      await git(repoRoot, "fetch", "--unshallow", "--quiet", remoteUrl ?? "origin");
    }
    const log = await git(
      repoRoot,
      "-c",
      "core.quotepath=off",
      "log",
      "--no-merges",
      "--format=%x01%aI%x09%aN%x09%aE",
      "--name-only",
      "--",
      "content",
    );
    return { history: parseLog(log) };
  } catch (error) {
    const reason = error instanceof Error ? error.message.split("\n")[0] : String(error);
    return { history: {}, note: `Git history is unavailable (${reason}); dates and contributors are omitted.` };
  }
}

/** Parse `git log --name-only` output, newest commit first. */
export function parseLog(log: string): Record<string, History> {
  const history: Record<string, History> = {};
  for (const commit of log.split("\x01").slice(1)) {
    const [header = "", ...files] = commit.split("\n");
    const [authored = "", name = "", email = ""] = header.split("\t");
    const date = new Date(authored).toISOString();
    const person = toContributor(name, email);
    for (const file of files) {
      if (!file.startsWith("content/")) continue;
      const key = file.slice("content/".length);
      const item = (history[key] ??= { added: date, updated: date, contributors: [] });
      item.added = date;
      if (person && !item.contributors.some((other) => (other.login ?? other.name) === (person.login ?? person.name))) {
        item.contributors.unshift(person);
      }
    }
  }
  return history;
}

/** Emails are only used to recognise GitHub's noreply addresses and are never stored. */
function toContributor(name: string, email: string): Contributor | undefined {
  if (!name || name.endsWith("[bot]")) return undefined;
  const login = /^(?:\d+\+)?([a-z\d-]+)@users\.noreply\.github\.com$/i.exec(email)?.[1];
  return login ? { name, login } : { name };
}
