/**
 * The promise of the project: someone adds files under content/, and a complete
 * course appears. No code, no registration.
 */
import assert from "node:assert/strict";
import { cpSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { discover } from "../lib/content/discover";
import { ancestorsOf, readingOrder } from "../lib/content/navigate";
import { buildSearchIndex } from "../lib/content/search";
import { validateContent } from "../lib/content/validate";
import { contentDir, MINIMAL_PDF } from "./helpers";

test("a Kubernetes course added as plain files is published in full", async (t) => {
  const root = contentDir(t, {
    "IT/DevOps/Kubernetes/course.md": [
      "---",
      "title: Kubernetes basics",
      "description: Run containers on a cluster.",
      "license: CC BY 4.0",
      "tags: [Kubernetes]",
      "---",
      "",
      "# Kubernetes basics",
      "",
      "Start with the [introduction](modules/01-introduction.md) or the [handbook](kubernetes-handbook.pdf).",
    ].join("\n"),
    "IT/DevOps/Kubernetes/modules/01-introduction.md": "# Introduction\n\nA cluster is a set of machines.",
    "IT/DevOps/Kubernetes/quizzes/quiz.md": "## Question 1\n\nSmallest unit?\n\n- [ ] Node\n- [x] Pod\n",
    "IT/DevOps/Kubernetes/kubernetes-handbook.pdf": MINIMAL_PDF,
  });

  const { library, diagnostics } = await validateContent(root);
  assert.deepEqual(diagnostics, []);

  const course = library.entries.get("/learn/it/devops/kubernetes");
  assert.equal(course?.kind, "resource");
  assert.equal(course.title, "Kubernetes basics");
  assert.deepEqual(
    ancestorsOf(library, course).map((node) => node.title),
    ["IT", "DevOps"],
  );
  assert.deepEqual(
    readingOrder(course).map((page) => page.route),
    [
      "/learn/it/devops/kubernetes",
      "/learn/it/devops/kubernetes/modules/introduction",
      "/learn/it/devops/kubernetes/quizzes/quiz",
    ],
  );
  assert.equal(library.entries.get("/learn/it/devops/kubernetes/pdf/kubernetes-handbook")?.kind, "document");
  assert.equal(
    library.assets.get("IT/DevOps/Kubernetes/kubernetes-handbook.pdf")?.url,
    "/files/it/devops/kubernetes/kubernetes-handbook.pdf",
  );
  assert.ok(buildSearchIndex(library).some((item) => item.title === "Kubernetes basics" && item.kind === "Course"));
});

test("every template is valid content as it is", async (t) => {
  const root = contentDir(t, { "Templates/category.md": "---\ntitle: Templates\n---\n" });
  cpSync(path.join(process.cwd(), "templates"), path.join(root, "Templates"), { recursive: true });
  // The book template asks the contributor to add the PDF.
  cpSync(
    path.join(process.cwd(), "content/Mathematics/Linear-Algebra-Formula-Sheet/linear-algebra-formula-sheet.pdf"),
    path.join(root, "Templates/book/document.pdf"),
  );
  const { library, diagnostics } = await validateContent(root);
  assert.deepEqual(diagnostics, []);
  assert.equal(library.root.children[0]?.children.length, 10);
});

test("the published library has no errors", async () => {
  const { diagnostics } = await validateContent(path.join(process.cwd(), "content"));
  assert.deepEqual(diagnostics.filter((item) => item.level === "error"), []);
});

test("quiz answers are not in the search index", () => {
  const library = discover({ contentRoot: path.join(process.cwd(), "content") });
  const index = JSON.stringify(buildSearchIndex(library));
  const quiz = readFileSync("content/IT/Networking/HTTP-Status-Codes/quiz.md", "utf8");
  const explanation = /Explanation: (.{30})/.exec(quiz)![1]!;
  assert.ok(!index.includes(explanation));
});
