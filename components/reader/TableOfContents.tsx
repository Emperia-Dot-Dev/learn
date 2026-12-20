"use client";

import { useEffect, useState } from "react";
import { Isolated } from "@/components/i18n/Isolated";
import { useI18n } from "@/components/i18n/I18n";
import type { Heading } from "@/lib/markdown/to-hast";

/** Headings of the page, marking the one being read. */
export function TableOfContents({ headings }: { headings: Heading[] }) {
  const { t } = useI18n();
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
    <nav aria-label={t.reader.onThisPage}>
      <h2 className="text-[0.9375rem] font-semibold">{t.reader.onThisPage}</h2>
      <ul className="mt-2 text-[0.9375rem]">
        {headings.map(({ id, text, depth }) => (
          <li key={id} className={depth === 3 ? "ps-4" : undefined}>
            <a
              href={`#${id}`}
              aria-current={id === active ? "location" : undefined}
              className={`block py-1 leading-snug transition-colors hover:text-accent ${id === active ? "text-accent" : "text-faint"}`}
            >
              <Isolated>{text}</Isolated>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
