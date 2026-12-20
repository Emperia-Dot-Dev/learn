import Link from "next/link";
import type { ReactNode } from "react";
import type { Library } from "@/lib/content/discover";
import { resourcesUnder } from "@/lib/content/navigate";
import type { ContentNode } from "@/lib/content/types";
import { getDictionary } from "@/lib/i18n";
import { localise } from "@/lib/i18n/languages";

const folderName = (node: ContentNode) => (node.kind === "resource" ? node.dir : node.path).split("/").at(-1);
const byWeight = (a: ContentNode, b: ContentNode) => resourcesUnder(b).length - resourcesUnder(a).length;

/** Pick the branches to draw: the fullest ones, until the tree has enough rows. */
function choose(nodes: ContentNode[], limit: number, depth = 0): { node: ContentNode; children: ReturnType<typeof choose> }[] {
  const widths = [4, 2, 2, 1];
  const heaviest = [...nodes].sort(byWeight).slice(0, widths[depth] ?? 0);
  let budget = limit - heaviest.length;
  const children = new Map<ContentNode, ReturnType<typeof choose>>();
  for (const node of heaviest) {
    const below = node.kind === "category" && budget > 0 ? choose(node.children, budget, depth + 1) : [];
    budget -= below.reduce((total, branch) => total + count(branch), 0);
    children.set(node, below);
  }
  // Drawn in the library's own order.
  return nodes.filter((node) => heaviest.includes(node)).map((node) => ({ node, children: children.get(node) ?? [] }));
}

const count = (branch: ReturnType<typeof choose>[number]): number =>
  1 + branch.children.reduce((total, child) => total + count(child), 0);

/**
 * The library as it is on disk, read from content/ when the site is built. The
 * last branch is the visitor's: the L of the logo, waiting for a folder.
 */
export function HeroTree({ library }: { library: Library }) {
  const t = getDictionary(library.language).home;
  const branches = choose(library.root.children, 14);

  const render = (items: typeof branches): ReactNode =>
    items.map(({ node, children }) => (
      <li key={node.route}>
        <Link href={node.route} className="inline-flex items-center gap-2 leading-8 text-soft transition-colors hover:text-accent">
          {node.kind === "resource" && <span className="diamond text-[0.8rem]" aria-hidden="true" />}
          <span>
            {folderName(node)}
            {node.kind === "category" && <span className="text-faint">/</span>}
          </span>
        </Link>
        {children.length > 0 && <ul>{render(children)}</ul>}
      </li>
    ));

  return (
    <nav aria-label={t.tree} dir="ltr" translate="no" className="tree min-w-0 overflow-x-auto font-mono text-[0.9375rem]">
      <p className="leading-8 text-faint">content/</p>
      <ul>
        {render(branches)}
        <li className="grow-branch">
          <Link href={localise("/contribute", library.language)} className="inline-flex items-center gap-2.5 leading-8 font-medium text-accent underline-offset-4 hover:underline">
            <span className="diamond text-[1.25rem]" aria-hidden="true" />
            {t.yourTopic}/
          </Link>
        </li>
      </ul>
    </nav>
  );
}
