import { quizKeyResponse, quizParams } from "@/lib/content/responses";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => quizParams("en");

export async function GET(_request: Request, { params }: RouteContext<"/quiz-key/[...slug]">) {
  return quizKeyResponse("en", (await params).slug);
}
