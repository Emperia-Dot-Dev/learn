"use client";

import { Search } from "lucide-react";

export const OPEN_SEARCH = "learnx:open-search";

const open = () => window.dispatchEvent(new Event(OPEN_SEARCH));

/** A button that looks like the field it opens. */
export function SearchTrigger({ variant }: { variant: "header" | "hero" }) {
  if (variant === "hero") {
    return (
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="group flex h-16 w-full max-w-xl items-center gap-4 border border-ink bg-raised px-5 text-left text-lg text-faint transition-colors hover:border-accent"
      >
        <Search className="size-5 shrink-0 text-ink group-hover:text-accent" aria-hidden="true" />
        <span className="truncate">Search courses, lessons, topics</span>
        <kbd className="ml-auto hidden border border-line-strong px-2 py-0.5 font-mono text-sm sm:block">/</kbd>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      aria-label="Search"
      className="flex size-11 items-center justify-center gap-2.5 text-soft transition-colors hover:text-accent lg:h-10 lg:w-56 lg:justify-start lg:border lg:border-line-strong lg:px-3 lg:text-faint lg:hover:border-accent"
    >
      <Search className="size-[1.15rem] shrink-0" aria-hidden="true" />
      <span className="hidden text-[0.9375rem] lg:block">Search</span>
      <kbd className="ml-auto hidden border border-line px-1.5 font-mono text-xs lg:block">/</kbd>
    </button>
  );
}
