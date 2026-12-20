import type { BlockContent, Heading, List, ListItem, Root, RootContent } from "mdast";
import { toString } from "mdast-util-to-string";

export interface ParsedQuestion {
  /** Heading text, kept only when it says more than "Question 3". */
  title?: string;
  line?: number;
  prompt: RootContent[];
  options: { content: BlockContent[]; correct: boolean; line?: number }[];
  explanation: RootContent[];
  /** Set when the answers are a plain list rather than checkboxes. */
  plainList: boolean;
}

export interface ParsedQuiz {
  intro: RootContent[];
  questions: ParsedQuestion[];
}

/** "Question 3" only numbers a question; the interface does that itself. */
export const isPlainQuestionTitle = (title: string) => /^(question|q)?[\s.#:]*\d*[\s.:]*$/i.test(title.trim());

const isTaskItem = (item: ListItem) => typeof item.checked === "boolean";
const isAnswerList = (node: RootContent): node is List => node.type === "list" && node.children.some(isTaskItem);

/**
 * Read a quiz from its Markdown tree.
 *
 * Each level-two (or deeper) heading starts a question. The checkbox list holds
 * the answers, what comes before it is the question and what follows explains it.
 */
export function parseQuiz(tree: Root): ParsedQuiz {
  const intro: RootContent[] = [];
  const groups: { heading: Heading; nodes: RootContent[] }[] = [];

  for (const node of tree.children) {
    if (node.type === "heading" && node.depth >= 2) groups.push({ heading: node, nodes: [] });
    else if (groups.length === 0) intro.push(node);
    else groups.at(-1)!.nodes.push(node);
  }

  const questions = groups.map(({ heading, nodes }): ParsedQuestion => {
    const taskList = nodes.findIndex(isAnswerList);
    const index = taskList === -1 ? nodes.findIndex((node) => node.type === "list") : taskList;
    const list = index === -1 ? undefined : (nodes[index] as List);
    const title = toString(heading).trim();
    return {
      title: isPlainQuestionTitle(title) ? undefined : title,
      line: heading.position?.start.line,
      prompt: index === -1 ? nodes : nodes.slice(0, index),
      options:
        list?.children.map((item) => ({
          content: item.children as BlockContent[],
          correct: item.checked === true,
          line: item.position?.start.line,
        })) ?? [],
      explanation: index === -1 ? [] : withoutLabel(nodes.slice(index + 1)),
      plainList: taskList === -1 && list !== undefined,
    };
  });

  return { intro, questions };
}

/** Drop a leading "Explanation:" since the interface already labels it. */
function withoutLabel(nodes: RootContent[]): RootContent[] {
  const [first, ...rest] = nodes;
  if (first?.type !== "paragraph") return nodes;
  const [lead, ...inline] = first.children;
  if (!lead) return nodes;

  if (lead.type === "text") {
    const value = lead.value.replace(/^\s*explanation\s*:\s*/i, "");
    return [{ ...first, children: [{ ...lead, value }, ...inline] }, ...rest];
  }
  if (lead.type === "strong" && /^\s*explanation\s*:?\s*$/i.test(toString(lead))) {
    const [next, ...others] = inline;
    const trimmed = next?.type === "text" ? { ...next, value: next.value.replace(/^\s*:?\s*/, "") } : next;
    return [{ ...first, children: trimmed ? [trimmed, ...others] : [] }, ...rest];
  }
  return nodes;
}
