import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Isolated } from "@/components/i18n/Isolated";
import { getDictionary } from "@/lib/i18n";
import type { Language } from "@/lib/i18n/languages";

interface Target {
  route: string;
  title: string;
}

export function PageNav({ language, previous, next }: { language: Language; previous?: Target; next?: Target }) {
  if (!previous && !next) return null;
  const t = getDictionary(language).reader;
  return (
    <nav aria-label={t.previousAndNext} data-print="hide" className="mt-16 grid gap-px border-y border-ink sm:grid-cols-2">
      {previous ? (
        <Link href={previous.route} rel="prev" className="group flex items-center gap-4 py-5 pe-4 transition-colors hover:text-accent">
          <ArrowLeft className="size-5 shrink-0 transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1" aria-hidden="true" />
          <span>
            <span className="block text-sm text-faint">{t.previous}</span>
            <span className="font-medium"><Isolated>{previous.title}</Isolated></span>
          </span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next && (
        <Link
          href={next.route}
          rel="next"
          className="group flex items-center justify-end gap-4 border-line py-5 ps-4 text-end transition-colors hover:text-accent max-sm:border-t sm:border-s"
        >
          <span>
            <span className="block text-sm text-faint">{t.next}</span>
            <span className="font-medium"><Isolated>{next.title}</Isolated></span>
          </span>
          <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
