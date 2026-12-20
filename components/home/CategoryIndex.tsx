import Link from "next/link";
import { Isolated } from "@/components/i18n/Isolated";
import { resourcesUnder } from "@/lib/content/navigate";
import type { Category } from "@/lib/content/types";
import { getDictionary } from "@/lib/i18n";
import { count } from "@/lib/i18n/format";
import type { Language } from "@/lib/i18n/languages";

/** Top-level categories hung on a stem, arm by arm, like the Emperia monogram. */
export function CategoryIndex({ language, categories }: { language: Language; categories: Category[] }) {
  const t = getDictionary(language).common;
  return (
    <ul className="border-s-[10px] border-ink sm:border-s-[14px]">
      {categories.map((category) => (
        <li key={category.route} className="group relative flex py-6 sm:py-8">
          <span aria-hidden="true" className="relative mt-[1.35rem] me-6 h-[3px] w-10 shrink-0 bg-ink transition-[width] duration-500 ease-out group-hover:w-20 sm:mt-[1.8rem] sm:me-9 sm:w-24 sm:group-hover:w-40">
            <span className="diamond absolute top-1/2 -end-2.5 -translate-y-1/2 text-[2.2rem]" />
          </span>
          <div className="min-w-0">
            <h3 className="display text-[clamp(2rem,5vw,3.5rem)]">
              <Link href={category.route} className="transition-colors after:absolute after:inset-0 group-hover:text-accent">
                <Isolated>{category.title}</Isolated>
              </Link>
            </h3>
            <p className="mt-2 text-soft">
              {category.description} <span className="text-faint">{count(language, resourcesUnder(category).length, t.resources)}</span>
            </p>
            {category.children.some((child) => child.kind === "category") && (
              <ul className="relative z-10 mt-2 flex flex-wrap gap-x-6">
                {category.children
                  .filter((child) => child.kind === "category")
                  .map((child) => (
                    <li key={child.route}>
                      <Link href={child.route} className="link inline-block py-1.5">
                        <Isolated>{child.title}</Isolated>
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
