import Link from "next/link";
import type { Category } from "@/lib/content/types";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/format";
import { localise, type Language } from "@/lib/i18n/languages";

/** Invitation shown where a visitor has just seen what a category lacks. */
export function ContributePrompt({ language, category, isEmpty }: { language: Language; category: Category; isEmpty: boolean }) {
  const t = getDictionary(language).explore;
  return (
    <aside className={`bg-sunken p-7 sm:p-9 ${isEmpty ? "" : "mt-16"}`}>
      <h2 className="display text-3xl">
        {fill(isEmpty ? t.empty : t.missing, { title: category.title })}
      </h2>
      <p className="mt-3 max-w-xl leading-relaxed text-soft">{t.invite}</p>
      <Link href={`${localise("/contribute", language)}?category=${encodeURIComponent(category.path)}#start`} prefetch={false} className="button button-solid mt-6">
        {t.addHere}
      </Link>
    </aside>
  );
}
