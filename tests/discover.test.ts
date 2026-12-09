import assert from "node:assert/strict";
import { symlinkSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { discover } from "../lib/content/discover";
import { flattenOutline, resourcesUnder } from "../lib/content/navigate";
import { resourceTypeIds, resourceTypes } from "../lib/content/resource-types";
import { contentDir } from "./helpers";

const tutorial = "---\ntitle: A title\n---\nText.";

test("categories nest to any depth and need no file of their own", (t) => {
  const { entries } = discover({ contentRoot: contentDir(t, { "A/B/C/D/E/F/Topic/tutorial.md": tutorial }) });
  assert.equal(entries.get("/learn/a/b/c/d/e/f")?.kind, "category");
  assert.equal(entries.get("/learn/a/b/c/d/e/f/topic")?.kind, "resource");
});

test("every resource type is recognised by its entry file", (t) => {
  const files = Object.fromEntries(resourceTypeIds.map((id) => [`Cat/${id}/${resourceTypes[id].entryFiles[0]}`, tutorial]));
  const { root } = discover({ contentRoot: contentDir(t, files) });
  assert.deepEqual(new Set(resourcesUnder(root).map((resource) => resource.type)), new Set(resourceTypeIds));
});

test("names with spaces, symbols, accents and other scripts get readable addresses", (t) => {
  const { entries, diagnostics } = discover({
    contentRoot: contentDir(t, {
      "R & D/C++/Intro/tutorial.md": tutorial,
      "R & D/C#/Intro/tutorial.md": tutorial,
      "R & D/C/Intro/tutorial.md": tutorial,
      "Mathématiques/Théorème de Rolle/tutorial.md": tutorial,
      "رياضيات/جبر/tutorial.md": tutorial,
    }),
  });
  assert.deepEqual(diagnostics, []);
  for (const route of [
    "/learn/r-and-d/cpp/intro",
    "/learn/r-and-d/csharp/intro",
    "/learn/r-and-d/c/intro",
    "/learn/mathematiques/theoreme-de-rolle",
    `/learn/${encodeURIComponent("رياضيات")}/${encodeURIComponent("جبر")}`,
  ]) {
    assert.ok(entries.has(route), route);
  }
});

test("titles fall back from frontmatter to heading to file name", (t) => {
  const { entries } = discover({
    contentRoot: contentDir(t, {
      "Cat/One/tutorial.md": "---\ntitle: From frontmatter\n---\n# From heading",
      "Cat/Two/tutorial.md": "```\n# not a heading\n```\n\n# From *heading*",
      "Cat/Getting-started/tutorial.md": "Text.",
      "Cat/Getting-started/modules/01-set-up-the-tools.md": "Text.",
    }),
  });
  assert.equal(entries.get("/learn/cat/one")?.title, "From frontmatter");
  assert.equal(entries.get("/learn/cat/two")?.title, "From heading");
  assert.equal(entries.get("/learn/cat/getting-started")?.title, "Getting started");
  assert.equal(entries.get("/learn/cat/getting-started/modules/set-up-the-tools")?.title, "Set Up the Tools");
});

test("lessons follow their numbers, and folders inside modules become sections", (t) => {
  const { entries } = discover({
    contentRoot: contentDir(t, {
      "Cat/Course/course.md": tutorial,
      "Cat/Course/modules/10-last.md": "",
      "Cat/Course/modules/2-middle/02-b.md": "",
      "Cat/Course/modules/2-middle/01-a.md": "",
      "Cat/Course/modules/2-middle/quiz.md": "## Q\n\nWhy?\n\n- [x] a\n- [ ] b",
      "Cat/Course/modules/01-first.md": "",
    }),
  });
  const course = entries.get("/learn/cat/course");
  assert.ok(course?.kind === "resource");
  assert.deepEqual(
    flattenOutline(course.outline).map((page) => [page.kind, page.segments.at(-1)]),
    [["lesson", "first"], ["lesson", "a"], ["lesson", "b"], ["quiz", "quiz"], ["lesson", "last"]],
  );
  assert.equal(course.outline[1]?.kind, "section");
});

test("a resource can contain other resources", (t) => {
  const { entries } = discover({
    contentRoot: contentDir(t, {
      "IT/Docker/course.md": tutorial,
      "IT/Docker/modules/01-a.md": "",
      "IT/Docker/Kubernetes/course.md": tutorial,
      "IT/Docker/Extras/Linux/tutorial.md": tutorial,
    }),
  });
  assert.equal(entries.get("/learn/it/docker/kubernetes")?.kind, "resource");
  assert.equal(entries.get("/learn/it/docker/extras/linux")?.kind, "resource");
  const docker = entries.get("/learn/it/docker");
  assert.ok(docker?.kind === "resource");
  assert.equal(docker.children.length, 2);
  assert.equal(flattenOutline(docker.outline).length, 1);
});

test("two folders with the same address are reported and the first one wins", (t) => {
  const { entries, diagnostics } = discover({
    contentRoot: contentDir(t, { "Cat/My Guide/tutorial.md": tutorial, "Cat/My-Guide/tutorial.md": tutorial }),
  });
  assert.equal(entries.get("/learn/cat/my-guide")?.kind, "resource");
  assert.equal(diagnostics.length, 1);
  assert.match(diagnostics[0]!.message, /already uses/);
});

test("a missing entry file is explained instead of being published as a category", (t) => {
  const { entries, diagnostics } = discover({
    contentRoot: contentDir(t, { "IT/Kubernetes/modules/01-introduction.md": "# Intro" }),
  });
  assert.equal(entries.size, 0);
  assert.match(diagnostics[0]!.message, /no entry file/);
  assert.match(diagnostics[0]!.fix, /course\.md/);
});

test("drafts are only visible when asked for", (t) => {
  const contentRoot = contentDir(t, { "Cat/Draft/tutorial.md": "---\ndraft: true\n---\n", "Cat/Done/tutorial.md": tutorial });
  assert.equal(resourcesUnder(discover({ contentRoot }).root).length, 1);
  assert.equal(resourcesUnder(discover({ contentRoot, includeDrafts: true }).root).length, 2);
});

test("symbolic links and unpublishable files are refused", (t) => {
  const contentRoot = contentDir(t, { "Cat/Guide/tutorial.md": tutorial, "Cat/Guide/setup.exe": "MZ", "Cat/Guide/page.html": "<script>" });
  symlinkSync("/etc/hostname", path.join(contentRoot, "Cat/Guide/secrets.txt"));
  const { assets, diagnostics } = discover({ contentRoot });
  assert.equal(assets.size, 0);
  assert.equal(diagnostics.filter((item) => item.level === "error").length, 3);
});

test("dates and contributors come from git history", (t) => {
  const contentRoot = contentDir(t, { "Cat/Guide/tutorial.md": tutorial, "Cat/Guide/modules/01-a.md": "" });
  const { entries } = discover({
    contentRoot,
    history: {
      "Cat/Guide/tutorial.md": { added: "2026-01-01T00:00:00.000Z", updated: "2026-02-01T00:00:00.000Z", contributors: [{ name: "Amira" }] },
      "Cat/Guide/modules/01-a.md": { added: "2026-01-05T00:00:00.000Z", updated: "2026-03-01T00:00:00.000Z", contributors: [{ name: "Amira" }, { name: "Sam", login: "sam" }] },
      "Cat/Guide-2/tutorial.md": { added: "2020-01-01T00:00:00.000Z", updated: "2027-01-01T00:00:00.000Z", contributors: [] },
    },
  });
  const guide = entries.get("/learn/cat/guide");
  assert.ok(guide?.kind === "resource");
  assert.deepEqual(guide.history, {
    added: "2026-01-01T00:00:00.000Z",
    updated: "2026-03-01T00:00:00.000Z",
    contributors: [{ name: "Amira" }, { name: "Sam", login: "sam" }],
  });
});
