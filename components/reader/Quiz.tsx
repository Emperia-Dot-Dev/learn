"use client";

import type { Root } from "hast";
import { Check, X } from "lucide-react";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";

export interface QuizQuestion {
  title?: string;
  prompt: ReactNode;
  options: ReactNode[];
  /** More than one answer is correct. */
  multiple: boolean;
}

/** Sent only after the reader submits. */
export interface QuizKey {
  questions: { correct: number[]; explanation: Root | null }[];
}

interface Result {
  correct: boolean[];
  score: number;
  key: QuizKey;
  explanations: ReactNode[];
}

const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((value) => b.includes(value));

/**
 * An interactive quiz. The answers are not part of the page: they are requested
 * when the reader submits, so looking at the source gives nothing away.
 */
export function Quiz({ questions, keyUrl }: { questions: QuizQuestion[]; keyUrl: string }) {
  const [answers, setAnswers] = useState<number[][]>(() => questions.map(() => []));
  const [result, setResult] = useState<Result>();
  const [state, setState] = useState<"answering" | "incomplete" | "checking" | "failed">("answering");
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);

  const open = answers.filter((answer) => answer.length === 0).length;

  function choose(question: number, option: number, multiple: boolean) {
    setState("answering");
    setAnswers((previous) =>
      previous.map((answer, index) => {
        if (index !== question) return answer;
        if (!multiple) return [option];
        return answer.includes(option) ? answer.filter((value) => value !== option) : [...answer, option];
      }),
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const missing = answers.findIndex((answer) => answer.length === 0);
    if (missing !== -1) {
      setState("incomplete");
      form.current?.querySelector<HTMLInputElement>(`[name="${id}-${missing}"]`)?.focus();
      return;
    }
    setState("checking");
    try {
      const [response, { Rendered }] = await Promise.all([fetch(keyUrl), import("@/components/markdown/Rendered")]);
      if (!response.ok) throw new Error(String(response.status));
      const key: QuizKey = await response.json();
      const correct = key.questions.map((question, index) => sameSet(question.correct, answers[index] ?? []));
      setResult({
        key,
        correct,
        score: correct.filter(Boolean).length,
        explanations: key.questions.map(({ explanation }, index) => explanation && <Rendered key={index} tree={explanation} />),
      });
      setState("answering");
      requestAnimationFrame(() => summary.current?.focus());
    } catch {
      setState("failed");
    }
  }

  function retry() {
    setAnswers(questions.map(() => []));
    setResult(undefined);
    setState("answering");
    form.current?.querySelector("input")?.focus();
    form.current?.scrollIntoView({ block: "start" });
  }

  return (
    <form ref={form} onSubmit={submit} className="scroll-mt-24">
      {result && (
        <section className="mb-12 border-y border-ink py-7" aria-labelledby={`${id}-score`}>
          <h2 id={`${id}-score`} ref={summary} tabIndex={-1} className="display text-4xl outline-none">
            {result.score} of {questions.length} correct
          </h2>
          <p className="mt-2 text-soft">
            {result.score === questions.length
              ? "Every answer is right."
              : "Each question below shows the right answer, and the reason where the author gave one."}
          </p>
          <button type="button" onClick={retry} className="button button-line mt-5">
            Try again
          </button>
        </section>
      )}

      <ol className="space-y-12">
        {questions.map((question, index) => {
          const key = result?.key.questions[index];
          const chosen = answers[index] ?? [];
          return (
            <li key={index}>
              <div role={question.multiple ? "group" : "radiogroup"} aria-labelledby={`${id}-${index}-prompt`}>
                <div id={`${id}-${index}-prompt`}>
                  <p className="flex items-baseline justify-between gap-4 text-[0.9375rem] text-faint">
                    <span>
                      Question {index + 1}
                      {question.title && <span className="font-semibold text-ink"> · {question.title}</span>}
                    </span>
                    {result && (
                      <span className={`font-semibold ${result.correct[index] ? "text-good" : "text-accent"}`}>
                        {result.correct[index] ? "Correct" : "Not quite"}
                      </span>
                    )}
                  </p>
                  <div className="prose mt-2 text-ink!">{question.prompt}</div>
                  {question.multiple && <p className="mt-2 text-[0.9375rem] text-faint">Select all that apply.</p>}
                </div>

                <div className="mt-4 grid gap-2">
                  {question.options.map((option, optionIndex) => {
                    const isChosen = chosen.includes(optionIndex);
                    const isCorrect = key?.correct.includes(optionIndex) ?? false;
                    const tone = !key
                      ? "border-line-strong hover:border-ink has-checked:border-ink has-checked:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                      : isCorrect
                        ? "border-good bg-good-soft"
                        : isChosen
                          ? "border-accent bg-accent-soft"
                          : "border-line";
                    return (
                      <label key={optionIndex} className={`flex gap-3.5 border px-4 py-3 transition-colors ${tone} ${key ? "cursor-default" : "cursor-pointer"}`}>
                        <input
                          type={question.multiple ? "checkbox" : "radio"}
                          name={`${id}-${index}`}
                          checked={isChosen}
                          disabled={Boolean(result)}
                          onChange={() => choose(index, optionIndex, question.multiple)}
                          className="mt-1 size-4 shrink-0 accent-accent outline-none"
                        />
                        <div className="prose prose-compact min-w-0 flex-1 text-ink!">{option}</div>
                        {key && (isCorrect || isChosen) && (
                          <span className={`flex shrink-0 items-center gap-1.5 self-start pt-0.5 text-sm font-medium ${isCorrect ? "text-good" : "text-accent"}`}>
                            {isCorrect ? <Check className="size-4" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}
                            <span className={isCorrect && !isChosen ? "" : "max-sm:sr-only"}>
                              {isCorrect ? (isChosen ? "Your answer, correct" : "Correct answer") : "Your answer"}
                            </span>
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>

              {result?.explanations[index] && (
                <div className="mt-4 border-l-3 border-line-strong pl-5">
                  <p className="text-[0.9375rem] font-semibold">Why</p>
                  <div className="prose prose-compact mt-1">{result.explanations[index]}</div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {!result && (
        <div className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-7">
          <button type="submit" disabled={state === "checking"} className="button button-solid">
            {state === "checking" ? "Checking..." : "Submit answers"}
          </button>
          <p role="status" className={`text-[0.9375rem] ${state === "incomplete" || state === "failed" ? "text-accent" : "text-faint"}`}>
            {state === "failed"
              ? "The answers could not be loaded. Check your connection and submit again."
              : state === "incomplete"
                ? `${open} ${open === 1 ? "question still needs" : "questions still need"} an answer.`
                : `${questions.length - open} of ${questions.length} answered`}
          </p>
          <noscript>
            <p>Checking the answers needs JavaScript.</p>
          </noscript>
        </div>
      )}
    </form>
  );
}
