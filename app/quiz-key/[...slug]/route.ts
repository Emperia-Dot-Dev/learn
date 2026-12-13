import { getLibrary } from "@/lib/content";
import { isQuiz, quizKeyUrl, readQuizKey } from "@/lib/content/quiz-data";

/**
 * Answers to a quiz, as a static file of their own. The quiz page fetches it
 * once the reader has submitted.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const quizzes = () => [...getLibrary().entries.values()].filter(isQuiz);

export function generateStaticParams() {
  return quizzes().map((entry) => ({ slug: entry.segments }));
}

export async function GET(_request: Request, { params }: RouteContext<"/quiz-key/[...slug]">) {
  const { slug } = await params;
  const url = `/quiz-key/${slug.map((segment) => encodeURIComponent(decodeURIComponent(segment))).join("/")}`;
  const entry = quizzes().find((quiz) => quizKeyUrl(quiz) === url);
  if (!entry) return new Response(null, { status: 404 });
  return Response.json(await readQuizKey(getLibrary(), entry));
}
