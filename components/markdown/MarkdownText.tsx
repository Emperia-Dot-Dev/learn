import { getLibrary } from "@/lib/content";
import { parseMarkdown } from "@/lib/markdown/parse";
import { toHast } from "@/lib/markdown/to-hast";
import { Rendered } from "./Rendered";

/** Markdown written in the site's own pages, through the same pipeline as contributed content. */
export async function MarkdownText({ children, className = "" }: { children: string; className?: string }) {
  const { tree } = await toHast(parseMarkdown(children).children, { library: getLibrary(), file: "" });
  return (
    <div className={`prose ${className}`}>
      <Rendered tree={tree} />
    </div>
  );
}
