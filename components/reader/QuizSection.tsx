import type { RootContent } from "mdast";
import { Rendered } from "@/components/markdown/Rendered";
import type { Library } from "@/lib/content/discover";
import { quizKeyUrl, readQuiz, type QuizEntry } from "@/lib/content/quiz-data";
import { directionOf } from "@/lib/i18n/direction";
import { getDictionary } from "@/lib/i18n";
import { toHast } from "@/lib/markdown/to-hast";
import { Quiz } from "./Quiz";

/** Renders the questions on the server and hands the browser nothing but those. */
export async function QuizSection({ library, entry }: { library: Library; entry: QuizEntry }) {
  const { intro, questions } = readQuiz(entry);

  const direction = directionOf(library.language, entry.translation);

  async function render(nodes: RootContent[], key?: number) {
    const { tree } = await toHast(nodes, { library, file: entry.path });
    return <Rendered key={key} tree={tree} t={getDictionary(library.language).markdown} />;
  }

  return (
    <>
      {intro.length > 0 && <div className="prose mb-12" dir={direction}>{await render(intro)}</div>}
      <Quiz
        key={entry.route}
        direction={direction}
        keyUrl={quizKeyUrl(entry)}
        questions={await Promise.all(
          questions.map(async (question) => ({
            title: question.title,
            prompt: await render(question.prompt),
            options: await Promise.all(question.options.map((option, index) => render(option.content, index))),
            multiple: question.options.filter((option) => option.correct).length > 1,
          })),
        )}
      />
    </>
  );
}
