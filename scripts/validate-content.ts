/**
 * Checks content/ and explains what to fix. Usage: npm run validate
 *
 * On GitHub Actions the problems also appear next to the changed lines in the
 * pull request and in the job summary. Only errors fail the check.
 */
import { appendFileSync } from "node:fs";
import path from "node:path";
import type { Diagnostic } from "../lib/content/types";
import { validateContent } from "../lib/content/validate";

const { library, diagnostics } = await validateContent(path.join(process.cwd(), "content"));
const errors = diagnostics.filter((item) => item.level === "error");
const warnings = diagnostics.filter((item) => item.level === "warning");

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
const summary =
  errors.length > 0
    ? `${plural(errors.length, "error")} to fix${warnings.length > 0 ? ` and ${plural(warnings.length, "suggestion")}` : ""}.`
    : `Content is valid: ${plural(library.entries.size, "page")}${warnings.length > 0 ? `, ${plural(warnings.length, "suggestion")}` : ""}.`;

const colour = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code: number, value: string) => (colour ? `\u001b[${code}m${value}\u001b[0m` : value);

for (const item of diagnostics) {
  const location = `content/${item.file}${item.line ? `:${item.line}` : ""}`;
  const badge = item.level === "error" ? paint(31, "error     ") : paint(33, "suggestion");
  console.log(`${badge} ${paint(1, location)}\n           ${item.message}\n           ${paint(2, `Fix: ${item.fix}`)}\n`);
}
console.log(errors.length > 0 ? paint(31, summary) : paint(32, summary));

if (process.env.GITHUB_ACTIONS) {
  for (const item of diagnostics) console.log(annotation(item));
}
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, report());
}
process.exitCode = errors.length > 0 ? 1 : 0;

/** https://docs.github.com/actions/reference/workflow-commands-for-github-actions */
function annotation({ level, file, line, message, fix }: Diagnostic): string {
  const data = (value: string) => value.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
  const property = (value: string) => data(value).replace(/:/g, "%3A").replace(/,/g, "%2C");
  return `::${level} file=${property(`content/${file}`)},line=${line ?? 1},title=${property(level === "error" ? "Needs fixing" : "Suggestion")}::${data(`${message} ${fix}`)}`;
}

function report(): string {
  const cell = (value: string) => value.replace(/\|/g, "\\|").replace(/\n/g, " ").replace(/</g, "&lt;");
  const table = (items: Diagnostic[]) =>
    [
      "| Where | What is wrong | How to fix it |",
      "| --- | --- | --- |",
      ...items.map((item) => `| \`${cell(item.file)}\`${item.line ? ` line ${item.line}` : ""} | ${cell(item.message)} | ${cell(item.fix)} |`),
    ].join("\n");

  const parts = [`## ${errors.length > 0 ? "Some content needs fixing" : "Content looks good"}`, summary];
  if (errors.length > 0) {
    parts.push(
      table(errors),
      "Edit the files on your branch and push again; this check reruns by itself. If something is unclear, ask in the pull request and a maintainer will help.",
    );
  }
  if (warnings.length > 0) parts.push("### Suggestions", "These do not block the pull request.", table(warnings));
  return `${parts.join("\n\n")}\n`;
}
