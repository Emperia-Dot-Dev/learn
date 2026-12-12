import { Menu } from "lucide-react";
import Link from "next/link";
import { GitHubIcon } from "@/components/brand/GitHubIcon";
import { Logo } from "@/components/brand/Logo";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { github } from "@/lib/site";
import { NavLink } from "./NavLink";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/contribute", label: "Contribute" },
  { href: "/about", label: "About" },
];

const iconButton = "flex size-11 items-center justify-center text-soft transition-colors hover:text-accent";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="shell flex h-16 items-center gap-2">
        <Link href="/" className="mr-auto md:mr-8" aria-label="Learn X, home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="mr-auto hidden md:block">
          <ul className="flex gap-7">
            {links.map((link) => (
              <li key={link.href}>
                <NavLink href={link.href}>{link.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <SearchTrigger variant="header" />
        <a href={github.url} className={`${iconButton} hidden md:flex`} aria-label="Learn X on GitHub">
          <GitHubIcon />
        </a>
        <ThemeToggle className={`${iconButton} -mr-3`} />

        <button type="button" popoverTarget="site-menu" className={`${iconButton} -mr-3 md:hidden`} aria-label="Menu">
          <Menu className="size-5" aria-hidden="true" />
        </button>
        <div
          id="site-menu"
          popover="auto"
          className="inset-x-0 top-16 bottom-auto m-0 w-full max-w-none border-b border-line bg-paper text-ink shadow-lg backdrop:bg-ink/20"
        >
          <nav aria-label="Main">
            <ul className="shell divide-y divide-line py-2">
              {links.map((link) => (
                <li key={link.href}>
                  <NavLink href={link.href} className="block py-4 text-lg" closeMenu="site-menu">
                    {link.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <a href={github.url} className="flex items-center gap-2.5 py-4 text-lg text-soft">
                  <GitHubIcon /> GitHub
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
