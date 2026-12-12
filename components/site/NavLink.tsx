"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** The library lives under both /explore and /learn. */
const isCurrent = (href: string, pathname: string) =>
  pathname === href || (href === "/explore" && pathname.startsWith("/learn/"));

export function NavLink({
  href,
  children,
  className = "",
  closeMenu,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  /** Id of the popover to close, for links inside the mobile menu. */
  closeMenu?: string;
}) {
  const current = isCurrent(href, usePathname());
  return (
    <Link
      href={href}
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
