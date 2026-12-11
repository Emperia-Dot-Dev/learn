import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { parseFrontmatter } from "../lib/content/frontmatter";
import { parseLog } from "../lib/content/history";
import { validateContent } from "../lib/content/validate";
import { contentDir, MINIMAL_PDF } from "./helpers";

const HEADER = "---\ntitle: T\ndescription: D\nlicense: CC BY 4.0\n---\n";

async function problems(t: TestContext, files: Record<string, string>) {
  const { diagnostics } = await validateContent(contentDir(t, files));
  return diagnostics.map(({ level, file, line, message }) => `${level} ${file}${line ? `:${line}` : ""} ${message}`);
}

const single = (body: string) => ({ "Cat/Guide/tutorial.md": HEADER + body });

test("frontmatter mistakes name the field, the line and the fix", () => {
  const { meta, diagnostics } = parseFrontmatter("---\ntitle: 2024\nlevel: easy\ndifficulty: x\ntags: a, b\nfeatured: maybe\n---\nBody", "f.md");
  assert.equal(meta.title, "2024");
  assert.deepEqual(meta.tags, ["a", "b"]);
  assert.equal(meta.level, undefined);
  assert.deepEqual(diagnostics.map(({ level, line }) => [level, line]), [["warning", 4], ["error", 3], ["error", 6]]);
  assert.match(diagnostics[0]!.fix, /"level"/);
});

test("unclosed and invalid frontmatter is reported, not thrown", () => {
  assert.match(parseFrontmatter("---\ntitle: x\n\nBody", "f.md").diagnostics[0]!.message, /never closed/);
  const invalid = parseFrontmatter("---\ntitle: Docker: the basics\n---\nBody", "f.md");
  assert.match(invalid.diagnostics[0]!.message, /not valid YAML/);
  assert.equal(invalid.diagnostics[0]!.line, 2);
  assert.equal(invalid.body, "Body");
});

test("frontmatter is data: other languages are not evaluated", () => {
  const { meta } = parseFrontmatter('---js\n{ title: globalThis.hacked = "yes" }\n---\nBody', "f.md");
  assert.deepEqual(meta, {});
  assert.equal((globalThis as Record<string, unknown>).hacked, undefined);
});

test("Windows line endings and byte order marks are accepted", () => {
  const { meta, body } = parseFrontmatter("\uFEFF---\r\ntitle: Hello\r\n---\r\nBody\r\n", "f.md");
  assert.equal(meta.title, "Hello");
  assert.equal(body, "Body\n");
});

test("broken links, images and anchors are found, with the line in the file", async (t) => {
  const found = await problems(t, single("\n[a](missing.md)\n\n![](missing.png)\n\n[b](#nowhere)\n\n## Here\n\n[c](#here)\n"));
  assert.equal(found.length, 3);
  assert.match(found[0]!, /^error Cat\/Guide\/tutorial\.md:7 Link "missing\.md"/);
  assert.match(found[1]!, /:9 Image "missing\.png"/);
  assert.match(found[2]!, /^warning .*:11 "#nowhere"/);
});

test("unclosed code blocks and broken formulas are errors, correct ones are not", async (t) => {
  assert.match((await problems(t, single("```js\nlet a\n")))[0]!, /never closed/);
  assert.match((await problems(t, single("$\\frac{1$")))[0]!, /formula/);
  const fine = "```js\nlet a\n```\n\n````md\n```\nx\n```\n````\n\n- item\n\n  ~~~\n  x\n  ~~~\n\n> ```\n> x\n> ```\n\n$\\frac{1}{2}$\n";
  assert.deepEqual(await problems(t, single(fine)), []);
});

test("quiz mistakes are explained", async (t) => {
  const quiz = (body: string) => problems(t, { "Cat/Quiz/quiz.md": HEADER + body });
  assert.match((await quiz("No questions."))[0]!, /no questions/);
  assert.match((await quiz("## Q1\n\nWhy?\n\n- [ ] a\n- [ ] b\n"))[0]!, /no correct answer/);
  assert.match((await quiz("## Q1\n\nWhy?\n\n- a\n- b\n"))[0]!, /not a list of answers/);
  assert.ok((await quiz("## Q1\n\nWhy?\n\n- [ ] a\n- [x] b\n- []c\n")).some((item) => /:12 .*checkbox/.test(item)));
});

test("damaged and mislabelled files are refused", async (t) => {
  const found = await problems(t, {
    "Cat/Book/book.md": HEADER,
    "Cat/Book/good.pdf": MINIMAL_PDF,
    "Cat/Book/cut.pdf": "%PDF-1.4\n1 0 obj",
    "Cat/Book/fake.pdf": "<html>",
    "Cat/Book/photo.png": "not a png",
    "Cat/Book/empty.csv": "",
  });
  assert.equal(found.length, 4);
  assert.ok(found.every((item) => item.startsWith("error")));
});

test("suggestions never fail the check", async (t) => {
  const found = await problems(t, { "Cat/Guide/tutorial.md": "Just text.\n\n<iframe src='https://example.com'></iframe>" });
  assert.ok(found.length >= 2);
  assert.ok(found.every((item) => item.startsWith("warning")));
});

test("git history is parsed without storing email addresses", () => {
  const log =
    "\x012026-03-02T10:00:00+01:00\tSam\t123+sam-dev@users.noreply.github.com\n\ncontent/A/course.md\ncontent/رياضيات/x.md\n" +
    "\x012026-01-01T00:00:00Z\tAmira\tamira@example.com\n\ncontent/A/course.md\nREADME.md\n" +
    "\x012025-01-01T00:00:00Z\tdependabot[bot]\tbot@example.com\n\ncontent/A/course.md\n";
  const history = parseLog(log);
  assert.deepEqual(Object.keys(history), ["A/course.md", "رياضيات/x.md"]);
  assert.deepEqual(history["A/course.md"], {
    added: "2025-01-01T00:00:00.000Z",
    updated: "2026-03-02T09:00:00.000Z",
    contributors: [{ name: "Amira" }, { name: "Sam", login: "sam-dev" }],
  });
  assert.doesNotMatch(JSON.stringify(history), /@/);
});
