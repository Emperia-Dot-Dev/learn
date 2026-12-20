/** How the checks write their findings: in the terminal, next to the lines on GitHub, and in the job summary. */
import { appendFileSync } from "node:fs";
import type { Diagnostic } from "../lib/content/types";

const useColour = process.stdout.isTTY && !process.env.NO_COLOR;
export const paint = (code: number, value: string) => (useColour ? `\u001b[${code}m${value}\u001b[0m` : value);

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** File names come from strangers. A line break in one could pass for a command to GitHub. */
export const oneLine = (value: string) => value.replace(/\p{Cc}/gu, " ");

export function print(item: Diagnostic) {
  const badge = item.level === "error" ? paint(31, "error     ") : paint(33, "suggestion");
  const location = oneLine(`${item.file}${item.line ? `:${item.line}` : ""}`);
  console.log(`${badge} ${paint(1, location)}\n           ${oneLine(item.message)}\n           ${paint(2, `Fix: ${oneLine(item.fix)}`)}\n`);
}

/** https://docs.github.com/actions/reference/workflow-commands-for-github-actions */
export function annotate(items: Diagnostic[]) {
  if (!process.env.GITHUB_ACTIONS) return;
  const data = (value: string) => value.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
  const property = (value: string) => data(value).replace(/:/g, "%3A").replace(/,/g, "%2C");
  for (const { level, file, line, message, fix } of items) {
    console.log(`::${level} file=${property(file)},line=${line ?? 1},title=${property(level === "error" ? "Needs fixing" : "Suggestion")}::${data(`${message} ${fix}`)}`);
  }
}

export function table(header: string[], rows: string[][]): string {
  const cell = (value: string) => oneLine(value).replace(/\|/g, "\\|").replace(/</g, "&lt;");
  return [header, header.map(() => "---"), ...rows].map((row) => `| ${row.map(cell).join(" | ")} |`).join("\n");
}

export const problemTable = (items: Diagnostic[]) =>
  table(
    ["Where", "What is wrong", "How to fix it"],
    items.map((item) => [`\`${item.file}\`${item.line ? ` line ${item.line}` : ""}`, item.message, item.fix]),
  );

export function summarise(parts: string[]) {
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${parts.join("\n\n")}\n`);
}
