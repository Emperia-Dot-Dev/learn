/**
 * Runs before `next dev` and `next build`.
 *
 * Publishes the files found in content/ and records dates and contributors from
 * git. Pages read the Markdown themselves, so nothing else is generated.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { discover } from "../lib/content/discover";
import { readHistory } from "../lib/content/history";
import { publishAssets } from "../lib/content/publish";
import { github } from "../lib/site";

const root = process.cwd();
const library = discover({ contentRoot: path.join(root, "content") });
const files = publishAssets(library, path.join(root, "public"), { clean: true });
const { history, note } = await readHistory(root, process.env.VERCEL ? github.url : undefined);

mkdirSync(path.join(root, ".learnx"), { recursive: true });
writeFileSync(path.join(root, ".learnx", "history.json"), JSON.stringify(history));

console.log(`content: ${library.entries.size} pages, ${files} files`);
if (note) console.log(`content: ${note}`);
const errors = library.diagnostics.filter((item) => item.level === "error").length;
if (errors > 0) console.warn(`content: ${errors} problem(s) found, affected items are skipped. Run "npm run validate" for details.`);
