import { getLibrary } from "@/lib/content";
import { parseMarkdown } from "@/lib/markdown/parse";
import { getDictionary } from "@/lib/i18n";
import type { Language } from "@/lib/i18n/languages";
import { toHast } from "@/lib/markdown/to-hast";
import { Rendered } from "./Rendered";

/** Markdown written in the site's own pages, through the same pipeline as contributed content. */
export async function MarkdownText({
  language,
  children,
  className = "",
}: {
  language: Language;
  children: string;
  className?: string;
}) {
  const { tree } = await toHast(parseMarkdown(children).children, { library: getLibrary(language), file: "" });
  return (
    <div className={`prose ${className}`}>
      <Rendered tree={tree} t={getDictionary(language).markdown} />
    </div>
  );
}
