import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { test, type TestContext } from "node:test";
import { changedMarkdown, checkMarkdownFiles } from "../lib/content/check-files";
import { versionOf } from "../lib/content/translation";
import { contentDir } from "./helpers";

const PAGE = "---\ntitle: T\ndescription: D\n---\n\nSome text.\n";
const BROKEN = `${PAGE}\n\`\`\`js\nnever closed\n`;

async function check(t: TestContext, files: Record<string, string>, only = Object.keys(files)) {
  const reports = await checkMarkdownFiles(contentDir(t, { "content/IT/category.md": "", ...files }), only);
  return Object.fromEntries(reports.map((report) => [report.file, report]));
}

test("a valid file is told where it will be on the site", async (t) => {
  const found = await check(t, {
    "content/IT/Git/course.md": PAGE,
    "content/IT/Git/modules/01-first.md": PAGE,
    "content/IT/category.md": "---\ntitle: Computers\n---\n",
    "content/IT/Later/tutorial.md": PAGE.replace("title: T", "title: T\ndraft: true"),
  });
  assert.deepEqual(Object.values(found).map(({ state, note }) => [state, note]), [
    ["valid", "/learn/it/git"],
    ["valid", "/learn/it/git/modules/first"],
    ["valid", "/learn/it"],
    ["valid", "Draft, not on the site yet"],
  ]);
});

test("a file only answers for its own problems", async (t) => {
  const found = await check(t, { "content/IT/Good/tutorial.md": PAGE, "content/IT/Bad/tutorial.md": BROKEN });
  assert.equal(found["content/IT/Good/tutorial.md"]!.state, "valid");
  assert.equal(found["content/IT/Bad/tutorial.md"]!.state, "invalid");
  assert.equal(found["content/IT/Bad/tutorial.md"]!.diagnostics[0]!.line, 8);
});

test("files that the site would leave out are refused", async (t) => {
  const found = await check(t, {
    "IT/Git/tutorial.md": PAGE,
    "Content/IT/Git/tutorial.md": PAGE,
    "my-course.md": PAGE,
    "content/IT/Docker/modules/01-first.md": PAGE,
    "content/IT/Stray/category.md": "",
    "content/IT/Stray/lost.md": PAGE,
    "content/IT/Two/course.md": PAGE,
    "content/IT/Two/tutorial.md": PAGE,
    "content/IT/Page/tutorial.mdx": PAGE,
  });
  const states = Object.entries(found).filter(([file]) => !file.endsWith("category.md"));
  assert.deepEqual(states.filter(([, { state }]) => state !== "invalid"), []);
  for (const [file, { diagnostics }] of states) assert.ok(diagnostics.length > 0 && diagnostics.every(({ fix }) => fix), file);
  assert.match(found["IT/Git/tutorial.md"]!.diagnostics[0]!.fix, /content\/IT\/Git\/tutorial\.md/);
  assert.match(found["content/IT/Docker/modules/01-first.md"]!.diagnostics[0]!.message, /no entry file/);
});

test("files that are left out on purpose are mentioned, not refused", async (t) => {
  const found = await check(t, {
    "content/IT/_Later/tutorial.md": BROKEN,
    "content/IT/README.md": PAGE,
    "README.md": PAGE,
    "docs/NOTES.md": PAGE,
    ".github/PULL_REQUEST_TEMPLATE.md": PAGE,
  });
  assert.deepEqual(Object.values(found).map(({ state, diagnostics }) => [state, diagnostics.length]), [["ignored", 1], ["ignored", 1], ["ignored", 0], ["ignored", 0], ["ignored", 0]]);
});

test("a translation has to match an English file", async (t) => {
  const english = `${PAGE}\nUse \`git\`.\n`;
  const translate = (body: string, version = versionOf(english)) => `---\ntranslationOf: ${version}\ntitle: T\ndescription: D\n---\n\nDu texte.\n\n${body}\n`;
  const found = await check(t, {
    "content/IT/Git/tutorial.md": english,
    "content/IT/Old/tutorial.md": english,
    "content/IT/Code/tutorial.md": english,
    "content/IT/None/tutorial.md": english,
    "translations/fr/IT/Git/tutorial.md": translate("Utilisez `git`."),
    "translations/fr/IT/Old/tutorial.md": translate("Utilisez `git`.", "0123456789ab"),
    "translations/fr/IT/Code/tutorial.md": translate("Utilisez `gît`."),
    "translations/fr/IT/None/tutorial.md": PAGE,
    "translations/fr/IT/Gone/tutorial.md": translate("Utilisez `git`."),
    "translations/xx/IT/Git/tutorial.md": translate("Utilisez `git`."),
    "translations/fr/glossary.md": "",
  });
  const states = Object.entries(found).flatMap(([file, { state, diagnostics }]) => (file.startsWith("translations") ? [`${state} ${diagnostics.length}`] : []));
  assert.deepEqual(states, ["valid 0", "valid 1", "invalid 1", "invalid 1", "invalid 1", "invalid 1", "ignored 0"]);
});

test("added, changed and renamed files are found, deleted and other files are not", (t) => {
  const root = contentDir(t, { "content/a.md": "a\n", "content/old.md": "some text\n".repeat(9), "content/gone.md": "x", "content/same.md": "same" });
  const git = (...args: string[]) =>
    execFileSync("git", ["-C", root, "-c", "user.name=T", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { encoding: "utf8" });
  git("init", "-q");
  git("add", "-A");
  git("commit", "-qm", "before");
  const base = git("rev-parse", "HEAD").trim();

  mkdirSync(path.join(root, "content/Été"));
  writeFileSync(path.join(root, "content/a.md"), "b\n");
  writeFileSync(path.join(root, "content/Été/a b.MD"), "new");
  writeFileSync(path.join(root, "content/picture.png"), "new");
  renameSync(path.join(root, "content/old.md"), path.join(root, "content/new.md"));
  rmSync(path.join(root, "content/gone.md"));
  const expected = ["content/a.md", "content/Été/a b.MD", "content/new.md"].sort((a, b) => a.localeCompare(b));
  assert.deepEqual(changedMarkdown(root, base), expected);
  git("add", "-A");
  git("commit", "-qm", "after");
  assert.deepEqual(changedMarkdown(root, base), expected);
});
