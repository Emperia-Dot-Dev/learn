import Link from "next/link";
import { Isolated } from "@/components/i18n/Isolated";
import { getDictionary } from "@/lib/i18n";
import { localise, type Language } from "@/lib/i18n/languages";

export function Breadcrumbs({ language, trail }: { language: Language; trail: { href: string; label: string }[] }) {
  const t = getDictionary(language).common;
  return (
    <nav aria-label={t.breadcrumb}>
      <ol className="flex flex-wrap items-center gap-x-2.5 text-[0.9375rem] text-faint">
        {[{ href: localise("/explore", language), label: t.library }, ...trail].map(({ href, label }, index) => (
          <li key={href} className="flex items-center gap-x-2.5">
            {index > 0 && <span aria-hidden="true">/</span>}
            <Link href={href} className="inline-block py-1.5 underline-offset-4 transition-colors hover:text-accent hover:underline">
              <Isolated>{label}</Isolated>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
