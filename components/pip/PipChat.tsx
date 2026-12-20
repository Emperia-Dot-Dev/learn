"use client";

import { ArrowRight, ArrowUpRight, RotateCcw, SendHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useI18n } from "@/components/i18n/I18n";
import { Isolated } from "@/components/i18n/Isolated";
import { OPEN_SEARCH } from "@/components/search/SearchTrigger";
import { toggleTheme } from "@/components/site/ThemeToggle";
import { fill } from "@/lib/i18n/format";
import { kindLabel } from "@/lib/i18n/labels";
import { loadKnowledge } from "@/lib/pip";
import { actions, answer, type PipAction } from "@/lib/pip/engine";
import type { Knowledge } from "@/lib/pip/types";
import { loadSearch } from "@/lib/search-client";
import type { Hit } from "@/lib/search-engine";
import { PipPet, type PipMood } from "./PipPet";

interface Message {
  id: number;
  from: "pip" | "reader";
  text: string;
  action?: { label: string; target: PipAction };
  /** Pages of the one being read: the next lesson, its quiz. */
  links?: { href: string; label: string }[];
  hits?: Hit[];
  next?: string[];
}

let messageCount = 0;
const message = (content: Omit<Message, "id">): Message => ({ id: (messageCount += 1), ...content });

/** What Pip says first. On a page with a lesson he offers the next step. */
function welcome(knowledge: Knowledge): Message {
  const article = document.querySelector("[data-reading]");
  const title = article?.querySelector("h1")?.textContent;
  if (!article || !title) return message({ from: "pip", text: knowledge.greeting, next: knowledge.starters });

  const next = article.querySelector<HTMLAnchorElement>('a[rel="next"]');
  const quiz = document.querySelector<HTMLAnchorElement>("a[data-quiz]");
  const links = [
    next && { href: next.getAttribute("href")!, label: fill(knowledge.readingActions.next, { title: next.querySelector("bdi")?.textContent ?? "" }) },
    quiz &&
      quiz.getAttribute("href") !== next?.getAttribute("href") && {
        href: quiz.getAttribute("href")!,
        label: fill(knowledge.readingActions.quiz, { title: quiz.querySelector("bdi")?.textContent ?? "" }),
      },
  ].filter((link) => link !== null && link !== false && link !== undefined);
  return message({ from: "pip", text: fill(knowledge.greetingReading, { title }), links, next: knowledge.starters });
}

export default function PipChat({
  mood,
  onMood,
  onSettle,
  onClose,
}: {
  mood: PipMood;
  onMood: (mood: PipMood) => void;
  onSettle: () => void;
  onClose: () => void;
}) {
  const { language, t, to } = useI18n();
  const [knowledge, setKnowledge] = useState<Knowledge>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  useEffect(() => {
    let isCurrent = true;
    loadKnowledge(language).then((loaded) => {
      if (!isCurrent) return;
      setKnowledge(loaded);
      setMessages([welcome(loaded)]);
    }, onClose);
    return () => {
      isCurrent = false;
    };
  }, [language, onClose]);

  useEffect(() => {
    // Phones would cover the chat with their keyboard before anything was read.
    if (knowledge && window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, [knowledge]);

  useEffect(() => {
    log.current?.lastElementChild?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open], :popover-open")) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const ask = useCallback(
    async (question: string) => {
      const text = question.trim();
      if (!knowledge || !text || isTyping) return;
      setMessages((all) => [...all, message({ from: "reader", text })]);
      setDraft("");
      setIsTyping(true);
      onMood("thinking");

      // Without the search index he still knows his prepared answers.
      const [search] = await Promise.all([
        loadSearch(language).catch(() => undefined),
        new Promise((resolve) => setTimeout(resolve, 450)),
      ]);
      const { intent, hits, query = text } = answer(text, knowledge, search);
      const prepared = intent && knowledge.answers[intent];
      const target = intent && actions[intent];
      setIsTyping(false);
      if (prepared || hits.length > 0) onMood("happy");
      else onSettle();
      setMessages((all) => [
        ...all,
        prepared
          ? message({
              from: "pip",
              text: prepared.reply,
              action: target && prepared.action ? { label: prepared.action, target } : undefined,
              next: prepared.next,
            })
          : hits.length > 0
            ? message({ from: "pip", text: fill(knowledge.found, { query }), hits })
            : message({
                from: "pip",
                text: knowledge.nothing,
                action: { label: knowledge.openSearch, target: { kind: "search" } },
                next: knowledge.starters.slice(0, 2),
              }),
      ]);
    },
    [knowledge, isTyping, language, onMood, onSettle],
  );

  /** The chat covers the page on a phone, so it makes room when it leads somewhere. */
  const leave = () => {
    if (window.matchMedia("(max-width: 63.99rem)").matches) onClose();
  };

  function run(target: PipAction) {
    if (target.kind === "search") {
      onClose();
      window.dispatchEvent(new Event(OPEN_SEARCH));
    }
    if (target.kind === "language") {
      leave();
      document.getElementById("language-menu")?.showPopover();
    }
    if (target.kind === "theme") toggleTheme();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  if (!knowledge) return null;

  const small = "flex size-10 items-center justify-center text-faint transition-colors hover:text-accent";
  const actionStyle = "button button-solid min-h-10! px-3.5! py-2! text-start!";

  return (
    <section
      role="dialog"
      aria-labelledby={`${id}-title`}
      className="pip-appear flex max-h-[min(78dvh,36rem)] w-[calc(100vw-1.5rem)] max-w-96 flex-col border border-ink bg-paper text-ink shadow-xl"
    >
      <header className="flex items-center gap-3 border-b border-line py-2 ps-3.5 pe-1.5">
        <PipPet mood={mood === "read" ? "idle" : mood} className="size-11 shrink-0" />
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="leading-tight font-semibold">
            {knowledge.title}
          </h2>
          <p className="text-sm leading-tight text-faint">{knowledge.status}</p>
        </div>
        <button type="button" className={small} aria-label={knowledge.restart} title={knowledge.restart} onClick={() => setMessages([welcome(knowledge)])}>
          <RotateCcw className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className={small} aria-label={knowledge.close} onClick={onClose}>
          <X className="size-5" aria-hidden="true" />
        </button>
      </header>

      <div ref={log} role="log" aria-live="polite" className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 text-[0.9375rem] leading-relaxed">
        {messages.map(({ id: key, from, text, action, links = [], hits = [], next = [] }) =>
          from === "reader" ? (
            <p key={key} dir="auto" className="ms-auto w-fit max-w-[85%] bg-ink px-3.5 py-2 text-paper">
              {text}
            </p>
          ) : (
            <div key={key} className="space-y-3">
              <p className="w-fit max-w-[92%] bg-sunken px-3.5 py-2.5 text-soft">{text}</p>
              {hits.length > 0 && (
                <ul className="border-t border-line">
                  {hits.map((hit) => (
                    <li key={hit.id} className="border-b border-line">
                      <Link href={String(hit.id)} onClick={leave} className="group flex items-baseline justify-between gap-3 py-2">
                        <span className="font-medium transition-colors group-hover:text-accent">
                          <Isolated>{hit.title}</Isolated>
                        </span>
                        <span className="shrink-0 text-sm text-faint">{kindLabel(t, hit.kind)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {(links.length > 0 || action) && (
                <div className="flex flex-wrap gap-2">
                  {links.map(({ href, label }) => (
                    <Link key={href} href={href} onClick={leave} className={actionStyle}>
                      <Isolated>{label}</Isolated> <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  ))}
                  {action && <ActionButton {...action} className={actionStyle} to={to} onRun={run} onLeave={leave} />}
                </div>
              )}
              {next.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {next.map((question) => (
                    <li key={question}>
                      <button
                        type="button"
                        onClick={() => ask(question)}
                        className="border border-line-strong px-3 py-1.5 text-start leading-snug text-soft transition-colors hover:border-accent hover:text-accent"
                      >
                        {question}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ),
        )}
        {isTyping && (
          <p className="flex w-fit gap-1.5 bg-sunken px-4 py-4">
            <span className="sr-only">{knowledge.typing}</span>
            {[0, 1, 2].map((dot) => (
              <span key={dot} aria-hidden="true" className="pip-dot diamond text-[0.8rem]" style={{ animationDelay: `${dot * 0.15}s` }} />
            ))}
          </p>
        )}
      </div>

      <form onSubmit={submit} className="flex border-t border-ink">
        <label htmlFor={`${id}-question`} className="sr-only">
          {knowledge.inputLabel}
        </label>
        <input
          ref={input}
          id={`${id}-question`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={knowledge.placeholder}
          maxLength={200}
          autoComplete="off"
          dir="auto"
          className="h-13 min-w-0 flex-1 bg-raised px-4 text-base -outline-offset-2 placeholder:text-faint rtl:text-right"
        />
        <button type="submit" disabled={!draft.trim() || isTyping} aria-label={knowledge.send} className="flex w-13 items-center justify-center bg-ink text-paper transition-colors hover:bg-accent disabled:bg-line disabled:text-faint">
          <SendHorizontal className="size-[1.15rem] rtl:rotate-180" aria-hidden="true" />
        </button>
      </form>
      <p className="border-t border-line px-4 py-2 text-center text-sm leading-snug text-faint">{knowledge.disclaimer}</p>
    </section>
  );
}

function ActionButton({
  label,
  target,
  className,
  to,
  onRun,
  onLeave,
}: {
  label: string;
  target: PipAction;
  className: string;
  to: (path: string) => string;
  onRun: (target: PipAction) => void;
  onLeave: () => void;
}) {
  if (target.kind === "page") {
    return (
      <Link href={to(target.href)} onClick={onLeave} className={className}>
        {label} <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
      </Link>
    );
  }
  if (target.kind === "link") {
    return (
      <a href={target.href} target="_blank" rel="noopener" className={className}>
        {label} <ArrowUpRight className="size-4 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
      </a>
    );
  }
  return (
    <button type="button" onClick={() => onRun(target)} className={className}>
      {label}
    </button>
  );
}
