import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { otherLanguageOf } from "../lib/content/detect-language";
import { discover } from "../lib/content/discover";
import { resolveLink } from "../lib/content/links";
import { ancestorsOf } from "../lib/content/navigate";
import { parseQuiz } from "../lib/content/quiz";
import { quizKeyUrl } from "../lib/content/quiz-data";
import { parseTranslation, protect, restore, structureProblems, versionOf } from "../lib/content/translation";
import { getDictionary } from "../lib/i18n";
import { count, fill, splitLink } from "../lib/i18n/format";
import { googleTranslateUrl, RIGHT_TO_LEFT_COPY } from "../lib/i18n/google";
import { languageCodes, localise, splitPath, translatedLanguages } from "../lib/i18n/languages";
import { typeset } from "../lib/i18n/typography";
import { parseMarkdown } from "../lib/markdown/parse";
import { toHast, withoutTitle } from "../lib/markdown/to-hast";
import { contentDir } from "./helpers";

const ENGLISH = "---\ntitle: Pods\nlevel: Beginner\nlicense: MIT\ntags: [Pods]\n---\n\n## First section\n\nText with `code`.\n";

test("a translation replaces the text and nothing else", (t) => {
  const contentRoot = contentDir(t, { "IT/Pods/tutorial.md": ENGLISH, "IT/New/tutorial.md": "---\ntitle: New\n---\nText." });
  const translation = (source: string) =>
    contentDir(t, {
      "IT/Pods/tutorial.md": `---\ntranslationOf: ${versionOf(source)}\ntitle: Les pods\nlevel: Advanced\nlicense: none\n---\n\n## Première section\n\nTexte avec \`code\`.\n`,
      "IT/category.md": "---\ntitle: Informatique\n---\n",
    });

  const french = discover({ contentRoot, translation: { language: "fr", root: translation(ENGLISH) } });
  const pods = french.entries.get("/fr/learn/it/pods");
  assert.ok(pods?.kind === "resource");
  assert.equal(pods.title, "Les pods");
  assert.equal(pods.meta.level, "Beginner");
  assert.equal(pods.meta.license, "MIT");
  assert.equal(pods.translation?.state, "current");
  assert.deepEqual(ancestorsOf(french, pods).map((node) => [node.title, node.route]), [["Informatique", "/fr/learn/it"]]);

  const untranslated = french.entries.get("/fr/learn/it/new");
  assert.ok(untranslated?.kind === "resource");
  assert.equal(untranslated.title, "New");
  assert.equal(untranslated.translation?.state, "missing");

  const outdated = discover({ contentRoot, translation: { language: "fr", root: translation("an older text") } });
  const old = outdated.entries.get("/fr/learn/it/pods");
  assert.ok(old?.kind === "resource" && old.translation?.state === "outdated");
});

test("links and quiz answers stay in the language of the page", (t) => {
  const contentRoot = contentDir(t, { "IT/A/tutorial.md": "a", "IT/B/quiz.md": "## Q\n\nWhy?\n\n- [x] a\n- [ ] b" });
  const arabic = discover({ contentRoot, translation: { language: "ar", root: contentDir(t, {}) } });
  const link = (target: string) => {
    const resolved = resolveLink(arabic, "IT/A/tutorial.md", target);
    return "href" in resolved ? resolved.href : resolved.reason;
  };
  assert.equal(link("../B/quiz.md"), "/ar/learn/it/b");
  assert.equal(link("/contribute"), "/ar/contribute");
  assert.equal(link("/learn/it/b#part"), "/ar/learn/it/b#part");
  const quiz = arabic.entries.get("/ar/learn/it/b");
  assert.ok(quiz?.kind === "resource");
  assert.equal(quizKeyUrl(quiz), "/ar/quiz-key/it/b");
});

test("a translated page keeps the section links of the original", async (t) => {
  const library = discover({ contentRoot: contentDir(t, { "IT/A/tutorial.md": "a" }) });
  const { tree, headings } = await toHast(withoutTitle(parseMarkdown("## القسم الأول\n\n[رابط](#first-section)").children), {
    library,
    file: "IT/A/tutorial.md",
    headingIds: ["first-section"],
  });
  assert.equal(headings[0]?.id, "first-section");
  assert.match(JSON.stringify(tree), /"href":"#first-section"/);
});

test("code and formulas survive translation untouched", () => {
  const text = "Text\n\n```js title=\"a.js\"\nlet a = 1\n```\n\n- item\n\n  ```sh\n  ls\n  ```\n\n$$\nx^2\n$$\n\n```mermaid\nflowchart LR\n  A --> B\n```\n";
  const { text: guarded, blocks } = protect(text);
  assert.equal(blocks.length, 3);
  assert.match(guarded, /```mermaid/);
  assert.doesNotMatch(guarded, /let a|x\^2/);
  assert.equal(restore(guarded, blocks), text);
  assert.throws(() => restore(guarded.replace("⟦2⟧", ""), blocks), /⟦2⟧/);
});

test("a version that looks like a number is read, with or without quotes", () => {
  for (const line of ["translationOf: 37977921e788", 'translationOf: "37977921e788"', "translationOf: '37977921e788'"]) {
    const { version, meta } = parseTranslation(`---\n${line}\ntitle: Surveillance\n---\nTexte\n`, "f.md");
    assert.equal(version, "37977921e788", line);
    assert.equal(meta.title, "Surveillance");
  }
  assert.equal(parseTranslation("---\ntranslationOf: \"37977921e788'\ntitle: x\n---\n", "f.md").version, undefined);
});

test("a translation that changes more than words is refused", () => {
  const quiz = "## Question 1\n\nWhy `x`?\n\n- [ ] a\n- [x] b\n\nExplanation: Because.\n";
  assert.deepEqual(structureProblems(quiz, "## Question 1\n\nPourquoi `x` ?\n\n- [ ] un\n- [x] deux\n\nExplanation: Parce que.\n"), []);
  for (const broken of [
    quiz.replace("- [ ] a\n- [x] b", "- [x] a\n- [ ] b"),
    quiz.replace("`x`", "`y`"),
    quiz.replace("## Question 1", "## Frage 1"),
    quiz.replace("Explanation:", "Erklärung:"),
    quiz.replace("Explanation: Because.\n", ""),
  ]) {
    assert.notDeepEqual(structureProblems(quiz, broken), [], broken);
  }
  assert.match(structureProblems("[a](b.md)", "[a](c.md)")[0]!, /addresses/);
});

test("every published translation is complete and matches its original", () => {
  const root = process.cwd();
  for (const language of translatedLanguages) {
    const library = discover({
      contentRoot: path.join(root, "content"),
      translation: { language, root: path.join(root, "translations", language) },
    });
    for (const entry of library.entries.values()) {
      if (!("translation" in entry) || !entry.translation || entry.translation.state !== "current") continue;
      assert.deepEqual(structureProblems(entry.translation.original, entry.body), [], `${language}/${entry.path}`);
      const quiz = parseQuiz(parseMarkdown(entry.body));
      assert.ok(quiz.questions.every((question) => !/^(question|frage|pregunta|السؤال)\s*\d+$/i.test(question.title ?? "")));
    }
  }
});

test("dictionaries keep the placeholders and links of the English one", () => {
  const signature = (value: unknown): unknown => {
    if (typeof value === "string") {
      return { values: [...new Set(value.match(/\{\w+\}/g))].sort(), links: (value.match(/\]\([^)]*\)/g) ?? []).sort(), brackets: value.split("[").length };
    }
    if (Array.isArray(value)) return value.map(signature);
    if (typeof value === "object" && value !== null) {
      // Plural forms differ between languages; `other` exists in all of them.
      const entries = "other" in value ? [["other", (value as { other: string }).other]] : Object.entries(value);
      return Object.fromEntries(entries.map(([key, item]) => [key, signature(item)]));
    }
    return undefined;
  };
  for (const language of translatedLanguages) {
    assert.deepEqual(signature(getDictionary(language)), signature(getDictionary("en")), language);
  }
});

test("addresses, numbers and links in each language", () => {
  assert.equal(localise("/explore", "en"), "/explore");
  assert.equal(localise("/", "ar"), "/ar");
  assert.deepEqual(splitPath("/de/learn/it"), { language: "de", path: "/learn/it" });
  assert.deepEqual(splitPath("/fr"), { language: "fr", path: "/" });
  assert.deepEqual(splitPath("/explore"), { language: "en", path: "/explore" });
  for (const language of languageCodes) {
    for (const number of [0, 1, 2, 5, 11, 100]) {
      assert.doesNotMatch(count(language, number, getDictionary(language).common.resources), /\{|undefined/);
    }
  }
  assert.equal(fill("{a} and {b}", { a: 1 }), "1 and {b}");
  assert.deepEqual(splitLink("before [link] after"), ["before ", "link", " after"]);
  assert.equal(
    googleTranslateUrl("/learn/it", "ja"),
    "https://learn-emperia-dev.translate.goog/learn/it?_x_tr_sl=en&_x_tr_tl=ja&_x_tr_hl=ja",
  );
});

test("Google's copies in right-to-left languages are recognised, other addresses are not", () => {
  const pattern = new RegExp(RIGHT_TO_LEFT_COPY);
  assert.match(googleTranslateUrl("/learn/it", "fa"), pattern);
  assert.match(googleTranslateUrl("/", "iw"), pattern);
  assert.doesNotMatch(googleTranslateUrl("/learn/it", "ja"), pattern);
  assert.doesNotMatch("https://learn.emperia.dev/explore?_x_tr_tl=fa", pattern);
});

test("French punctuation never starts a line, and code is left alone", async (t) => {
  assert.equal(typeset("Quoi ? « Oui » : non !", "fr"), "Quoi\u00a0? «\u00a0Oui\u00a0»\u00a0: non\u00a0!");
  assert.equal(typeset("a : b ?", "en"), "a : b ?");
  const library = discover({ contentRoot: contentDir(t, { "IT/A/tutorial.md": "a" }), translation: { language: "fr", root: contentDir(t, {}) } });
  const { tree } = await toHast(parseMarkdown("Voici : `a ? b : c`").children, { library, file: "IT/A/tutorial.md" });
  assert.match(JSON.stringify(tree), /Voici\u00a0: /);
  assert.match(JSON.stringify(tree), /a \? b : c/);
});

test("pages that are not in English are noticed, English ones are not", () => {
  const body = (file: string) => readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
  const file = "IT/DevOps/Docker/modules/02-images-and-containers.md";
  assert.equal(otherLanguageOf(body(`content/${file}`)), undefined);
  assert.equal(otherLanguageOf(body(`translations/fr/${file}`)), "French");
  assert.equal(otherLanguageOf(body(`translations/es/${file}`)), "Spanish");
  assert.equal(otherLanguageOf(body(`translations/de/${file}`)), "German");
  assert.match(otherLanguageOf(body(`translations/ar/${file}`)) ?? "", /not English/);
});
