"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useI18n } from "@/components/i18n/I18n";
import { Isolated } from "@/components/i18n/Isolated";
import { TextWithLink } from "@/components/i18n/TextWithLink";
import { count, fill } from "@/lib/i18n/format";
import { kindLabel } from "@/lib/i18n/labels";
import { localise, type Language } from "@/lib/i18n/languages";
import { Trail } from "@/components/library/Trail";
import type { Hit } from "@/lib/search-engine";
import { OPEN_SEARCH } from "./SearchTrigger";

type SearchFunction = (query: string) => Hit[];

async function loadSearch(language: Language): Promise<SearchFunction> {
  const [{ createSearch }, response] = await Promise.all([import("@/lib/search-engine"), fetch(localise("/search-index.json", language))]);
  if (!response.ok) throw new Error(`Search index: ${response.status}`);
  return createSearch(await response.json());
}

/** Site-wide search. The index and engine are only downloaded when it is first opened. */
export function SearchDialog({ suggestions }: { suggestions: { href: string; label: string }[] }) {
  const { language, t, to } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const search = useRef<Promise<SearchFunction>>(undefined);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [status, setStatus] = useState<"idle" | "ready" | "failed">("idle");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const listId = useId();

  const open = useCallback(() => {
    if (!dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    input.current?.select();
    search.current ??= loadSearch(language);
    search.current.catch(() => {
      search.current = undefined;
      setStatus("failed");
    });
  }, [language]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const typing = target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      const shortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (shortcut || (event.key === "/" && !typing)) {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener(OPEN_SEARCH, open);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener(OPEN_SEARCH, open);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function update(value: string) {
    setQuery(value);
    setActive(0);
    try {
      search.current ??= loadSearch(language);
      const run = await search.current;
      // Typing continues while the index loads; only the latest value counts.
      if (input.current?.value !== value) return;
      setHits(value.trim() ? run(value) : []);
      setStatus("ready");
    } catch {
      search.current = undefined;
      setStatus("failed");
    }
  }

  const close = () => dialog.current?.close();

  function onInputKeyDown(event: ReactKeyboardEvent) {
    if (hits.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = (active + (event.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length;
      setActive(next);
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const hit = hits[active];
      if (hit) {
        close();
        router.push(String(hit.id));
      }
    }
  }

  const searching = query.trim().length > 0;

  return (
    <dialog
      ref={dialog}
      aria-label={t.search.dialog}
      onClick={(event) => event.target === dialog.current && close()}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-paper text-ink sm:mx-auto sm:mt-[12vh] sm:h-auto sm:max-h-[70vh] sm:max-w-2xl sm:border sm:border-ink"
    >
      <div className="flex max-h-[inherit] flex-col">
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search className="size-5 shrink-0 text-faint" aria-hidden="true" />
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-label={t.search.label}
            aria-expanded={hits.length > 0}
            aria-controls={listId}
            aria-activedescendant={hits.length > 0 ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            placeholder={t.search.placeholder}
            value={query}
            onChange={(event) => update(event.target.value)}
            onKeyDown={onInputKeyDown}
            className="h-16 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-faint [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" onClick={close} className="-me-3 flex size-11 items-center justify-center text-faint hover:text-ink" aria-label={t.search.close}>
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <p role="status" className="sr-only">
            {searching && status === "ready" ? count(language, hits.length, t.search.count) : ""}
          </p>

          <div id={listId} role="listbox" aria-label={t.search.results} className={hits.length > 0 ? "py-2" : "hidden"}>
            {hits.map((hit, index) => (
              <Link
                key={hit.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                href={String(hit.id)}
                tabIndex={-1}
                prefetch={false}
                onClick={close}
                onMouseMove={() => setActive(index)}
                className={`grid grid-cols-[1fr_auto] gap-x-4 px-5 py-3 ${index === active ? "bg-sunken" : ""}`}
              >
                <span className="flex items-baseline gap-2.5 font-medium">
                  <span className={`diamond text-[0.8rem] ${index === active ? "" : "opacity-0"}`} aria-hidden="true" />
                  <Isolated>{hit.title}</Isolated>
                </span>
                <span className="text-sm text-faint">{kindLabel(t, hit.kind)}</span>
                {hit.trail && <span className="col-span-2 ps-[1.05rem] text-sm text-faint"><Trail names={hit.trail.split(" / ")} /></span>}
              </Link>
            ))}
          </div>

          {status === "failed" && (
            <p className="px-5 py-8 text-soft">
              <TextWithLink
                text={t.search.failed}
                link={(words) => (
                  <Link href={to("/explore")} onClick={close} className="link">
                    {words}
                  </Link>
                )}
              />
            </p>
          )}

          {searching && status === "ready" && hits.length === 0 && (
            <div className="px-5 py-8 text-soft">
              <p>{fill(t.search.nothing, { query })}</p>
              <p className="mt-1">
                <TextWithLink
                  text={t.search.writeIt}
                  link={(words) => (
                    <Link href={to("/contribute")} onClick={close} className="link">
                      {words}
                    </Link>
                  )}
                />
              </p>
            </div>
          )}

          {!searching && status !== "failed" && (
            <div className="px-5 py-6">
              <p className="text-sm text-faint">{t.search.categories}</p>
              <ul className="mt-2 flex flex-wrap gap-x-6">
                {suggestions.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} onClick={close} className="link inline-block py-1.5">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
