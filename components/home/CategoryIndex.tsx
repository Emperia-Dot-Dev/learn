import Link from "next/link";
import { resourcesUnder } from "@/lib/content/navigate";
import type { Category } from "@/lib/content/types";
import { plural } from "@/lib/format";

/** Top-level categories hung on a stem, arm by arm, like the Emperia monogram. */
export function CategoryIndex({ categories }: { categories: Category[] }) {
  return (
    <ul className="border-l-[10px] border-ink sm:border-l-[14px]">
      {categories.map((category) => (
        <li key={category.route} className="group relative flex py-6 sm:py-8">
          <span aria-hidden="true" className="relative mt-[1.35rem] mr-6 h-[3px] w-10 shrink-0 bg-ink transition-[width] duration-500 ease-out group-hover:w-20 sm:mt-[1.8rem] sm:mr-9 sm:w-24 sm:group-hover:w-40">
            <span className="diamond absolute top-1/2 -right-2.5 -translate-y-1/2 text-[2.2rem]" />
          </span>
          <div className="min-w-0">
            <h3 className="display text-[clamp(2rem,5vw,3.5rem)]">
              <Link href={category.route} className="transition-colors after:absolute after:inset-0 group-hover:text-accent">
                {category.title}
              </Link>
            </h3>
            <p className="mt-2 text-soft">
              {category.description} <span className="text-faint">{plural(resourcesUnder(category).length, "resource")}</span>
            </p>
            {category.children.some((child) => child.kind === "category") && (
              <ul className="relative z-10 mt-2 flex flex-wrap gap-x-6">
                {category.children
                  .filter((child) => child.kind === "category")
                  .map((child) => (
                    <li key={child.route}>
                      <Link href={child.route} className="link inline-block py-1.5">
                        {child.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
