import { Menu } from "lucide-react";
import Link from "next/link";
import { GitHubIcon } from "@/components/brand/GitHubIcon";
import { Logo } from "@/components/brand/Logo";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { getDictionary } from "@/lib/i18n";
import { localise, type Language } from "@/lib/i18n/languages";
import { github } from "@/lib/site";
import { LanguageMenu } from "./LanguageMenu";
import { NavLink } from "./NavLink";
import { ThemeToggle } from "./ThemeToggle";

const iconButton = "flex size-11 items-center justify-center text-soft transition-colors hover:text-accent";

export function Header({ language }: { language: Language }) {
  const t = getDictionary(language).common;
  const links = [
    { href: "/explore", label: t.explore },
    { href: "/contribute", label: t.contribute },
    { href: "/about", label: t.about },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="shell flex h-16 items-center gap-1 sm:gap-2">
        <Link href={localise("/", language)} className="me-auto md:me-6 xl:me-8" aria-label={t.home}>
          <Logo />
        </Link>

        <nav aria-label={t.mainNavigation} className="me-auto hidden md:block">
          <ul className="flex gap-5 whitespace-nowrap xl:gap-7">
            {links.map((link) => (
              <li key={link.href}>
                <NavLink href={link.href}>{link.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <SearchTrigger variant="header" />
        <LanguageMenu />
        <a href={github.url} className={`${iconButton} hidden lg:flex`} aria-label={t.github}>
          <GitHubIcon />
        </a>
        <ThemeToggle className={`${iconButton} max-sm:hidden md:-me-3`} />

        <button type="button" popoverTarget="site-menu" className={`${iconButton} -me-3 md:hidden`} aria-label={t.menu}>
          <Menu className="size-5" aria-hidden="true" />
        </button>
        <div
          id="site-menu"
          popover="auto"
          className="inset-x-0 top-16 bottom-auto m-0 w-full max-w-none border-b border-line bg-paper text-ink shadow-lg backdrop:bg-ink/20"
        >
          <nav aria-label={t.mainNavigation}>
            <ul className="shell divide-y divide-line py-2">
              {links.map((link) => (
                <li key={link.href}>
                  <NavLink href={link.href} className="block py-4 text-lg" closeMenu="site-menu">
                    {link.label}
                  </NavLink>
                </li>
              ))}
              <li className="flex items-center justify-between">
                <a href={github.url} className="flex items-center gap-2.5 py-4 text-lg text-soft">
                  <GitHubIcon /> GitHub
                </a>
                <ThemeToggle className={`${iconButton} -me-3 sm:hidden`} />
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
