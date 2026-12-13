import Link from "next/link";

export function Breadcrumbs({ trail }: { trail: { href: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2.5 text-[0.9375rem] text-faint">
        {[{ href: "/explore", label: "Library" }, ...trail].map(({ href, label }, index) => (
          <li key={href} className="flex items-center gap-x-2.5">
            {index > 0 && <span aria-hidden="true">/</span>}
            <Link href={href} className="inline-block py-1.5 underline-offset-4 transition-colors hover:text-accent hover:underline">
              {label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
