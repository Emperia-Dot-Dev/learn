"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { localise, splitPath } from "@/lib/i18n/languages";

/** The library lives under both /explore and /learn. */
const isCurrent = (href: string, pathname: string) =>
  pathname === href || (href === "/explore" && pathname.startsWith("/learn/"));

export function NavLink({
  href,
  children,
  className = "",
  closeMenu,
}: {
  /** English address; the link keeps the language of the page it is on. */
  href: string;
  children: ReactNode;
  className?: string;
  /** Id of the popover to close, for links inside the mobile menu. */
  closeMenu?: string;
}) {
  const { language, path } = splitPath(usePathname());
  const current = isCurrent(href, path);
  return (
    <Link
      href={localise(href, language)}
      aria-current={current ? "page" : undefined}
      onClick={closeMenu ? () => document.getElementById(closeMenu)?.hidePopover() : undefined}
      className={`text-[0.9375rem] underline-offset-8 transition-colors hover:text-accent ${
        current ? "text-ink underline decoration-node decoration-2" : "text-soft"
      } ${className}`}
    >
      {children}
    </Link>
  );
}
