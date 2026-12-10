import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { discover } from "../lib/content/discover";
import { resolveLink } from "../lib/content/links";
import { parseQuiz } from "../lib/content/quiz";
import { parseMarkdown } from "../lib/markdown/parse";
import { toHast, withoutTitle } from "../lib/markdown/to-hast";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { contentDir, MINIMAL_PDF } from "./helpers";

function setup(t: TestContext) {
  return discover({
    contentRoot: contentDir(t, {
      "IT/Docker/course.md": "# Docker",
      "IT/Docker/guide.pdf": MINIMAL_PDF,
      "IT/Docker/my picture.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"></svg>',
      "IT/Docker/modules/01-intro.md": "# Intro",
      "IT/Docker/modules/02-next.md": "# Next",
    }),
  });
}

async function html(t: TestContext, markdown: string) {
  const library = setup(t);
  const { tree, headings } = await toHast(withoutTitle(parseMarkdown(markdown).children), { library, file: "IT/Docker/modules/01-intro.md" });
  const element = toJsxRuntime(tree, { Fragment, jsx, jsxs });
  return { html: renderToStaticMarkup(createElement(Fragment, null, element)), headings };
}

test("scripts, handlers, frames and dangerous links never reach the page", async (t) => {
  const { html: output } = await html(
    t,
    [
      "<script>alert(1)</script>",
      '<img src="x.png" onerror="alert(1)">',
      '<iframe src="https://example.com"></iframe>',
      "[click](javascript:alert(1))",
      '<a href="data:text/html,<script>alert(1)</script>">x</a>',
      '<div style="position:fixed" onclick="alert(1)">text</div>',
      "<svg onload=alert(1)></svg>",
      "{process.env.SECRET}",
    ].join("\n\n"),
  );
  assert.doesNotMatch(output, /<script|onerror|onclick|onload|<iframe|javascript:|data:text|style=|<svg/i);
  assert.match(output, /\{process\.env\.SECRET\}/);
});

test("relative links become addresses on the site", async (t) => {
  const { html: output } = await html(t, "[a](02-next.md#part) [b](../guide.pdf) [c](../course.md) [d](gone.md) [e](https://example.com)");
  assert.match(output, /href="\/learn\/it\/docker\/modules\/next#part"/);
  assert.match(output, /href="\/learn\/it\/docker\/pdf\/guide"/);
  assert.match(output, /href="\/learn\/it\/docker"/);
  assert.match(output, /<span>d<\/span>/);
  assert.match(output, /href="https:\/\/example\.com" rel="noopener noreferrer"/);
});

test("links cannot leave the content folder", (t) => {
  const library = setup(t);
  for (const target of ["../../../../etc/passwd", "..%2F..%2F..%2F..%2Fetc/passwd", "/etc/passwd", "file:///etc/passwd"]) {
    assert.equal(resolveLink(library, "IT/Docker/modules/01-intro.md", target).kind, "broken", target);
  }
});

test("a wrong capital letter gets a helpful message", (t) => {
  const link = resolveLink(setup(t), "IT/Docker/modules/01-intro.md", "../Guide.pdf");
  assert.ok(link.kind === "broken" && link.reason.includes('"guide.pdf"'));
});

test("local images get their size, and names with spaces work", async (t) => {
  const { html: output } = await html(t, "![A picture](<../my picture.svg>)");
  assert.match(output, /src="\/files\/it\/docker\/my-picture\.svg"/);
  assert.match(output, /width="40" height="20"/);
});

test("alerts, code, math, tables and footnotes are rendered", async (t) => {
  const { html: output, headings } = await html(
    t,
    '# Title\n\n## A `section`\n\n> [!WARNING]\n> Careful.\n\n```js title="a.js" {1}\nlet x = 1\n```\n\n$x^2$\n\n| a |\n| - |\n| b |\n\nNote[^1]\n\n[^1]: The note.\n\n```mermaid\nflowchart LR\n A --> B\n```',
  );
  assert.match(output, /<md-alert variant="warning">/);
  assert.match(output, /<md-code[^>]*label="a\.js"/);
  assert.match(output, /line-emphasis/);
  assert.match(output, /class="katex"/);
  assert.match(output, /<md-table><table>/);
  assert.match(output, /<md-diagram source="flowchart LR/);
  assert.doesNotMatch(output, /<h1/);
  assert.deepEqual(headings[0], { id: "a-section", text: "A section", depth: 2 });
  const note = /href="#(user-content-fn-1)"/.exec(output)?.[1];
  assert.ok(note && output.includes(`id="${note}"`), "footnote link and target match");
});

test("quizzes: one answer, several answers, code and explanations", () => {
  const { intro, questions } = parseQuiz(
    parseMarkdown(
      "Welcome.\n\n## Question 1\n\nWhich?\n\n```sh\nls\n```\n\n- [ ] a\n- [X] b\n\nExplanation: Because.\n\n- detail\n\n## Pick two\n\n- [x] a\n- [x] b\n- [ ] c\n\n**Explanation:** Both.",
    ),
  );
  assert.equal(intro.length, 1);
  assert.equal(questions.length, 2);
  const [first, second] = questions;
  assert.equal(first!.title, undefined);
  assert.equal(first!.prompt.length, 2);
  assert.deepEqual(first!.options.map((option) => option.correct), [false, true]);
  assert.equal(first!.explanation.length, 2);
  assert.doesNotMatch(JSON.stringify(first!.explanation), /Explanation/);
  assert.equal(second!.title, "Pick two");
  assert.deepEqual(second!.options.map((option) => option.correct), [true, true, false]);
  assert.doesNotMatch(JSON.stringify(second!.explanation), /Explanation/);
});
