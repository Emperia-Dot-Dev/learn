"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/markdown/to-hast";

/** Headings of the page, marking the one being read. */
export function TableOfContents({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string>();

  useEffect(() => {
    const elements = headings
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    let frame = 0;
    function update() {
      frame = 0;
      const passed = elements.findLast((element) => element.getBoundingClientRect().top < 140);
      setActive((passed ?? elements[0])?.id);
    }
    function onScroll() {
      frame ||= requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [headings]);

  return (
    <nav aria-label="On this page">
      <h2 className="text-[0.9375rem] font-semibold">On this page</h2>
      <ul className="mt-2 text-[0.9375rem]">
        {headings.map(({ id, text, depth }) => (
          <li key={id} className={depth === 3 ? "pl-4" : undefined}>
            <a
              href={`#${id}`}
              aria-current={id === active ? "location" : undefined}
              className={`block py-1 leading-snug transition-colors hover:text-accent ${id === active ? "text-accent" : "text-faint"}`}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
