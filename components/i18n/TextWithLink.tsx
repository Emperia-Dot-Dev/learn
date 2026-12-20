import type { ReactNode } from "react";
import { splitLink } from "@/lib/i18n/format";

/** Renders `before [words] after`, handing the words to `link`. */
export function TextWithLink({ text, link }: { text: string; link: (words: string) => ReactNode }) {
  const [before, words, after] = splitLink(text);
  return (
    <>
      {before}
      {words && link(words)}
      {after}
    </>
  );
}
