import Link from "next/link";
import { Isolated } from "@/components/i18n/Isolated";
import { resourcesUnder, subcategories } from "@/lib/content/navigate";
import type { ContentNode } from "@/lib/content/types";

/** Every category with the number of resources in it, drawn as a file tree. */
export function CategoryTree({ node, current }: { node: ContentNode; current?: string }) {
  return (
    <ul className="tree text-[0.9375rem]">
      {subcategories(node).map((category) => (
        <Branch key={category.route} category={category} current={current} />
      ))}
    </ul>
  );
}

function Branch({ category, current }: { category: ContentNode; current?: string }) {
  const children = subcategories(category);
  const isCurrent = category.route === current;
  return (
    <li>
      <Link
        href={category.route}
        aria-current={isCurrent ? "page" : undefined}
        className={`flex items-baseline gap-2.5 py-1 leading-6 transition-colors hover:text-accent ${isCurrent ? "font-semibold text-accent" : "text-soft"}`}
      >
        <Isolated>{category.title}</Isolated>
        <span className="text-sm font-normal text-faint tabular-nums">{resourcesUnder(category).length}</span>
      </Link>
      {children.length > 0 && (
        <ul>
          {children.map((child) => (
            <Branch key={child.route} category={child} current={current} />
          ))}
        </ul>
      )}
    </li>
  );
}
