import assert from "node:assert/strict";
import path from "node:path";
import { before, test } from "node:test";
import { discover } from "../lib/content/discover";
import { buildSearchIndex } from "../lib/content/search";
import { getDictionary } from "../lib/i18n";
import { languageCodes, type Language } from "../lib/i18n/languages";
import { loadKnowledge } from "../lib/pip";
import { actions, answer } from "../lib/pip/engine";
import type { IntentId, Knowledge } from "../lib/pip/types";
import { createSearch } from "../lib/search-engine";

const root = process.cwd();
const knowledge = {} as Record<Language, Knowledge>;
const search = {} as Record<Language, ReturnType<typeof createSearch>>;

before(async () => {
  for (const language of languageCodes) {
    knowledge[language] = await loadKnowledge(language);
    search[language] = createSearch(
      buildSearchIndex(
        discover({
          contentRoot: path.join(root, "content"),
          translation: language === "en" ? undefined : { language, root: path.join(root, "translations", language) },
        }),
      ),
    );
  }
});

const ask = (language: Language, question: string) => answer(question, knowledge[language], search[language]);

test("every question Pip suggests gets a prepared answer, in every language", () => {
  for (const language of languageCodes) {
    const { starters, answers } = knowledge[language];
    for (const question of new Set([...starters, ...Object.values(answers).flatMap(({ next = [] }) => next)])) {
      const { intent, hits } = ask(language, question);
      assert.ok(intent, `${language}: "${question}" has no answer`);
      assert.equal(hits.length, 0, `${language}: "${question}" was taken for a subject`);
    }
  }
});

test("suggestions mean the same in every language", () => {
  const intents = (language: Language, questions: string[] = []) => questions.map((question) => ask(language, question).intent);
  for (const language of languageCodes) {
    assert.deepEqual(intents(language, knowledge[language].starters), intents("en", knowledge.en.starters), language);
    for (const id of Object.keys(knowledge.en.answers) as IntentId[]) {
      assert.deepEqual(
        intents(language, knowledge[language].answers[id].next),
        intents("en", knowledge.en.answers[id].next),
        `${language}: suggestions after "${id}"`,
      );
    }
  }
});

test("answers have a button exactly when there is somewhere to go", () => {
  for (const language of languageCodes) {
    for (const [id, { action }] of Object.entries(knowledge[language].answers) as [IntentId, { action?: string }][]) {
      assert.equal(Boolean(action), Boolean(actions[id]), `${language}: ${id}`);
    }
  }
});

test("a subject is looked up in the library", () => {
  const cases: [Language, string, string][] = [
    ["en", "do you have a Docker course?", "/learn/it/devops/docker"],
    ["en", "how do I write a Dockerfile?", "/learn/it/devops/docker/modules/writing-a-dockerfile"],
    ["en", "eigenvalues", "/learn/mathematics/linear-algebra/modules/eigenvalues"],
    ["fr", "avez-vous un cours sur les conteneurs ?", "/fr/learn/it/devops/docker/modules/introduction"],
    ["fr", "je veux apprendre l'algèbre linéaire", "/fr/learn/mathematics/linear-algebra"],
    ["es", "quiero aprender Docker", "/es/learn/it/devops/docker"],
    ["de", "habt ihr einen Kurs über Docker?", "/de/learn/it/devops/docker"],
    ["ar", "أريد أن أتعلم Docker", "/ar/learn/it/devops/docker"],
    ["ar", "المصفوفات", "/ar/learn/mathematics/linear-algebra/modules/matrices/matrices-as-functions"],
  ];
  for (const [language, question, route] of cases) {
    const routes = ask(language, question).hits.map((hit) => hit.id);
    assert.ok(routes.includes(route), `${language}: "${question}" found ${routes.join(", ") || "nothing"}`);
  }
});

test("questions about the site are not mistaken for subjects", () => {
  const cases: [Language, string, IntentId][] = [
    ["en", "can I add a course about cooking?", "contribute"],
    ["en", "is there a dark mode", "theme"],
    ["en", "do I get a certificate at the end", "progress"],
    ["en", "there is a typo in this lesson", "mistake"],
    ["fr", "faut-il créer un compte ?", "free"],
    ["fr", "je voudrais partager mon cours", "contribute"],
    ["es", "¿hay modo oscuro?", "theme"],
    ["de", "brauche ich ein Konto?", "free"],
    ["ar", "هل أحتاج إلى حساب؟", "free"],
    ["ar", "وجدت خطأ في الدرس", "mistake"],
  ];
  for (const [language, question, intent] of cases) {
    assert.equal(ask(language, question).intent, intent, `${language}: "${question}"`);
  }
});

test("nonsense gets no invented answer", () => {
  for (const language of languageCodes) {
    const { intent, hits } = ask(language, "qwrtzp xkcdfg");
    assert.equal(intent, undefined);
    assert.equal(hits.length, 0);
  }
});

test("Pip names buttons and pages as the site does", () => {
  for (const language of languageCodes) {
    assert.ok(knowledge[language].answers.mistake.reply.includes(getDictionary(language).reader.suggestEdit), language);
  }
});
