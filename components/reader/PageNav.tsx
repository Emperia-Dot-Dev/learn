import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Target {
  route: string;
  title: string;
}

export function PageNav({ previous, next }: { previous?: Target; next?: Target }) {
  if (!previous && !next) return null;
  return (
    <nav aria-label="Previous and next" data-print="hide" className="mt-16 grid gap-px border-y border-ink sm:grid-cols-2">
      {previous ? (
        <Link href={previous.route} rel="prev" className="group flex items-center gap-4 py-5 pr-4 transition-colors hover:text-accent">
          <ArrowLeft className="size-5 shrink-0 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
          <span>
            <span className="block text-sm text-faint">Previous</span>
            <span className="font-medium">{previous.title}</span>
          </span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next && (
        <Link
          href={next.route}
          rel="next"
          className="group flex items-center justify-end gap-4 border-line py-5 pl-4 text-right transition-colors hover:text-accent max-sm:border-t sm:border-l"
        >
          <span>
            <span className="block text-sm text-faint">Next</span>
            <span className="font-medium">{next.title}</span>
          </span>
          <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
