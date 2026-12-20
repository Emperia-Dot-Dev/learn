import { prefixOf, type Language } from "../i18n/languages";
import { getLibrary } from ".";
import { isQuiz, quizKeyUrl, readQuizKey } from "./quiz-data";
import { buildSearchIndex } from "./search";

/** The static data files of the site, one set for each language. */
export const searchIndexResponse = (language: Language) => Response.json(buildSearchIndex(getLibrary(language)));

const quizzes = (language: Language) => [...getLibrary(language).entries.values()].filter(isQuiz);

export const quizParams = (language: Language) => quizzes(language).map((entry) => ({ slug: entry.segments }));

/** Answers to a quiz. The quiz page fetches them once the reader has submitted. */
export async function quizKeyResponse(language: Language, slug: string[]): Promise<Response> {
  const path = slug.map((segment) => encodeURIComponent(decodeURIComponent(segment))).join("/");
  const url = `${prefixOf(language)}/quiz-key/${path}`;
  const entry = quizzes(language).find((quiz) => quizKeyUrl(quiz) === url);
  if (!entry) return new Response(null, { status: 404 });
  return Response.json(await readQuizKey(getLibrary(language), entry));
}
