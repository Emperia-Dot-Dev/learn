/**
 * Checks content/ and explains what to fix. Usage: npm run validate
 *
 * On GitHub Actions the problems also appear next to the changed lines in the
 * pull request and in the job summary. Only errors fail the check.
 */
import path from "node:path";
import { validateContent } from "../lib/content/validate";
import { annotate, paint, plural, print, problemTable, summarise } from "./report";

const { library, diagnostics } = await validateContent(path.join(process.cwd(), "content"));
const problems = diagnostics.map((item) => ({ ...item, file: `content/${item.file}` }));
const errors = problems.filter((item) => item.level === "error");
const warnings = problems.filter((item) => item.level === "warning");

const summary =
  errors.length > 0
    ? `${plural(errors.length, "error")} to fix${warnings.length > 0 ? ` and ${plural(warnings.length, "suggestion")}` : ""}.`
    : `Content is valid: ${plural(library.entries.size, "page")}${warnings.length > 0 ? `, ${plural(warnings.length, "suggestion")}` : ""}.`;

problems.forEach(print);
console.log(errors.length > 0 ? paint(31, summary) : paint(32, summary));
annotate(problems);

const parts = [`## ${errors.length > 0 ? "Some content needs fixing" : "Content looks good"}`, summary];
if (errors.length > 0) {
  parts.push(
    problemTable(errors),
    "Edit the files on your branch and push again; this check reruns by itself. If something is unclear, ask in the pull request and a maintainer will help.",
  );
}
if (warnings.length > 0) parts.push("### Suggestions", "These do not block the pull request.", problemTable(warnings));
summarise(parts);
process.exitCode = errors.length > 0 ? 1 : 0;
