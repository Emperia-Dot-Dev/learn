/** The questions Pip can answer. Every language has an answer for each. */
export type IntentId =
  | "greeting"
  | "pip"
  | "glasses"
  | "about"
  | "emperia"
  | "free"
  | "explore"
  | "courses"
  | "quizzes"
  | "pdfs"
  | "start"
  | "search"
  | "contribute"
  | "github"
  | "english"
  | "review"
  | "rights"
  | "licence"
  | "ai"
  | "mistake"
  | "language"
  | "theme"
  | "progress"
  | "privacy"
  | "source"
  | "contact"
  | "thanks"
  | "bye";

export interface Answer {
  /**
   * Words and phrases that lead to this answer. Case and accents do not matter.
   * A final `*` matches any ending: `contribut*` covers "contributing".
   */
  keywords: string[];
  reply: string;
  /** Text of the button under the answer. Where it leads is set in lib/pip/engine.ts. */
  action?: string;
  /** Questions to suggest next; each must lead to an answer. */
  next?: string[];
}

export interface Knowledge {
  name: "Pip";
  title: string;
  status: string;
  restart: string;
  close: string;
  inputLabel: string;
  placeholder: string;
  send: string;
  typing: string;
  disclaimer: string;
  /** First message, and the one for a page that is being read (`{title}`). */
  greeting: string;
  greetingReading: string;
  /** First suggestions. */
  starters: string[];
  readingActions: { next: string; quiz: string };
  /** Before a list of pages found in the library (`{query}`). */
  found: string;
  /** After an answer to a question that also names a subject. */
  alsoFound: string;
  nothing: string;
  openSearch: string;
  /** Words that say nothing about the subject of a question. */
  ignore: string[];
  answers: Record<IntentId, Answer>;
}
