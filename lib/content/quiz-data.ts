import type { RootContent } from "mdast";
import type { Root } from "hast";
import type { QuizKey } from "@/components/reader/Quiz";
import { parseMarkdown } from "../markdown/parse";
import { toHast, withoutTitle } from "../markdown/to-hast";
import type { Library } from "./discover";
import { parseQuiz, type ParsedQuiz } from "./quiz";
import type { Entry, Page, Resource } from "./types";

export type QuizEntry = Page | Resource;

export const isQuiz = (entry: Entry): entry is QuizEntry =>
  entry.kind === "quiz" || (entry.kind === "resource" && entry.type === "quiz");

/** Only questions that can be answered; validation reports the others. */
export function readQuiz(entry: QuizEntry): ParsedQuiz {
  const tree = parseMarkdown(entry.body);
  const { intro, questions } = parseQuiz({ ...tree, children: withoutTitle(tree.children) });
  return {
    intro,
    questions: questions.filter((question) => question.options.length > 1 && question.options.some((option) => option.correct)),
  };
}

/** The answers, in the same order as the questions on the page. */
export async function readQuizKey(library: Library, entry: QuizEntry): Promise<QuizKey> {
  const render = async (nodes: RootContent[]): Promise<Root | null> =>
    nodes.length === 0 ? null : (await toHast(nodes, { library, file: entry.path })).tree;
  return {
    questions: await Promise.all(
      readQuiz(entry).questions.map(async ({ options, explanation }) => ({
        correct: options.flatMap((option, index) => (option.correct ? [index] : [])),
        explanation: await render(explanation),
      })),
    ),
  };
}

/** Address of the answers for a page under `/learn`. */
export const quizKeyUrl = (entry: QuizEntry) => entry.route.replace(/^(\/\w{2})?\/learn\//, "$1/quiz-key/");
