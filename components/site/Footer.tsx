import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { github, site } from "@/lib/site";

const groups = [
  {
    title: "Library",
    links: [
      { href: "/explore", label: "Explore everything" },
      { href: "/learn/learn-x/writing-guide", label: "Writing guide" },
      { href: "/about", label: "About" },
    ],
  },
  {
    title: "Take part",
    links: [
      { href: "/contribute", label: "Contribute a resource" },
      { href: github.issuesUrl, label: "Suggest a topic" },
      { href: github.pullsUrl, label: "Review open pull requests" },
      { href: github.contributorsUrl, label: "Contributors" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: github.url, label: "Source on GitHub" },
      { href: github.blob("COLLABORATION.md"), label: "Contributor handbook" },
      { href: github.blob("LICENSE"), label: "MIT License (code)" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-sunken">
      <div className="shell grid gap-12 py-14 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <LogoMark className="h-14 text-ink" />
          <p className="display mt-6 max-w-xs text-2xl">Knowledge belongs to everyone.</p>
          <p className="mt-3 max-w-xs text-[0.9375rem] leading-relaxed text-faint">
            Learn X is an open-source project by{" "}
            <a href={site.organization.url} className="link">
              {site.organization.name}
            </a>
            , built with its community.
          </p>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-[0.9375rem] font-semibold">{group.title}</h2>
            <ul className="mt-3">
              {group.links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="inline-block py-1.5 text-[0.9375rem] text-soft transition-colors hover:text-accent">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
