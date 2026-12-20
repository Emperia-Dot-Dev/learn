/**
 * Checks every Markdown file that was added or changed since a commit, and says
 * for each one whether it is valid and where it will be on the site.
 *
 *   npm run validate:added              compared with main
 *   npm run validate:added -- <commit>  compared with a commit
 */
import { execFileSync } from "node:child_process";
import { changedMarkdown, checkMarkdownFiles } from "../lib/content/check-files";
import { annotate, oneLine, paint, plural, print, problemTable, summarise, table } from "./report";

const root = process.cwd();
const base = process.argv[2] || execFileSync("git", ["merge-base", "origin/main", "HEAD"], { encoding: "utf8" }).trim();
const reports = await checkMarkdownFiles(root, changedMarkdown(root, base));
const invalid = reports.filter((report) => report.state === "invalid");
const problems = reports.flatMap((report) => report.diagnostics);

const labels = { valid: "Valid", invalid: "Needs fixing", ignored: "Not a page" };
const colours = { valid: 32, invalid: 31, ignored: 33 };
for (const { state, file, note } of reports) {
  console.log(`${paint(colours[state], labels[state].padEnd(12))} ${oneLine(file)}${note && note !== labels[state] ? paint(2, `  ${note}`) : ""}`);
}
if (problems.length > 0) console.log();
problems.forEach(print);

const summary =
  reports.length === 0
    ? "No Markdown files were added or changed."
    : invalid.length > 0
      ? `${invalid.length} of ${plural(reports.length, "Markdown file")} ${invalid.length === 1 ? "needs" : "need"} fixing.`
      : `${plural(reports.length, "Markdown file")} checked, nothing to fix.`;
console.log(paint(invalid.length > 0 ? 31 : 32, summary));
// The check of the whole content folder already puts the others next to the lines.
annotate(reports.filter((report) => !report.isKnown).flatMap((report) => report.diagnostics));

const parts = ["## Added and changed Markdown files", summary];
if (reports.length > 0) parts.push(table(["File", "Result", "On the site"], reports.map(({ file, state, note }) => [`\`${file}\``, labels[state], note ?? ""])));
if (problems.length > 0) parts.push("### What to do", problemTable(problems));
summarise(parts);
process.exitCode = invalid.length > 0 ? 1 : 0;
