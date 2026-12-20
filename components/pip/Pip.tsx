"use client";

import { usePathname } from "next/navigation";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/I18n";
import { PipPet, type PipMood } from "./PipPet";

/** The chat and the answers are only downloaded when someone talks to Pip. */
const PipChat = lazy(() => import("./PipChat"));

/** Left alone, Pip yawns and then falls asleep. While someone is reading he stays awake much longer. */
const PATIENCE = { idle: { yawn: 15_000, sleep: 30_000 }, read: { yawn: 120_000, sleep: 180_000 } };
const MET = "pip-met";

export function Pip() {
  const { t } = useI18n();
  const pathname = usePathname();
  const button = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [showsHint, setShowsHint] = useState(false);
  /** A mood that lasts a moment; otherwise he reads or waits. */
  const [moment, setMoment] = useState<PipMood>();
  const [activity, setActivity] = useState(0);

  const mood: PipMood = moment ?? (isReading && !isOpen ? "read" : "idle");

  const wake = useCallback((greeting?: PipMood) => {
    setActivity((value) => value + 1);
    setMoment((current) => greeting ?? (current === "sleep" || current === "yawn" ? "wave" : current));
  }, []);

  // Pages with something to read are marked by the reader components.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setIsReading(document.querySelector("[data-reading]") !== null);
      setIsPeeking(false);
      wake();
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, wake]);

  // Short moods end by themselves.
  useEffect(() => {
    if (!moment || moment === "sleep" || moment === "thinking") return;
    const timer = setTimeout(() => setMoment(undefined), moment === "yawn" ? 2200 : 1000);
    return () => clearTimeout(timer);
  }, [moment]);

  useEffect(() => {
    if (isOpen) return;
    const { yawn, sleep } = PATIENCE[isReading ? "read" : "idle"];
    const timers = [setTimeout(() => setMoment("yawn"), yawn), setTimeout(() => setMoment("sleep"), sleep)];
    return () => timers.forEach(clearTimeout);
  }, [activity, isOpen, isReading]);

  // Scrolling means that the reader is still there. On phones Pip steps aside for the text.
  useEffect(() => {
    let last = window.scrollY;
    let lastWake = 0;
    function onScroll() {
      const distance = window.scrollY - last;
      if (Math.abs(distance) < 12) return;
      last = window.scrollY;
      setIsPeeking(distance > 0);
      if (isReading && Date.now() - lastWake > 5000) {
        lastWake = Date.now();
        wake();
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isReading, wake]);

  // He introduces himself once, and never while someone is reading.
  useEffect(() => {
    if (isReading || isOpen) return;
    const timer = setTimeout(() => {
      try {
        if (localStorage.getItem(MET)) return;
        localStorage.setItem(MET, "1");
      } catch {
        return;
      }
      setShowsHint(true);
      wake("wave");
    }, 8000);
    return () => clearTimeout(timer);
  }, [isReading, isOpen, wake]);

  useEffect(() => {
    if (!showsHint) return;
    const timer = setTimeout(() => setShowsHint(false), 10_000);
    return () => clearTimeout(timer);
  }, [showsHint]);

  function open() {
    setShowsHint(false);
    setIsOpen(true);
    wake("happy");
    try {
      localStorage.setItem(MET, "1");
    } catch {
      // He may introduce himself again next time.
    }
  }

  const close = useCallback(() => {
    setIsOpen(false);
    wake();
    button.current?.focus({ preventScroll: true });
  }, [wake]);

  return (
    <aside aria-label="Pip" data-print="hide" className="pointer-events-none fixed end-3 bottom-3 z-30 flex flex-col items-end gap-3 *:pointer-events-auto sm:end-5 sm:bottom-5">
      {isOpen && (
        <Suspense fallback={null}>
          <PipChat mood={mood} onMood={wake} onSettle={() => setMoment(undefined)} onClose={close} />
        </Suspense>
      )}

      {showsHint && !isOpen && (
        <button
          type="button"
          onClick={open}
          className="pip-appear max-w-60 border border-ink bg-paper px-4 py-3 text-start text-[0.9375rem] leading-snug text-soft shadow-lg"
        >
          {t.pip.hint}
        </button>
      )}

      <button
        ref={button}
        type="button"
        onClick={isOpen ? close : open}
        onPointerEnter={(event) => event.pointerType === "mouse" && !isOpen && wake("wave")}
        aria-expanded={isOpen}
        aria-label={t.pip.open}
        className={`size-16 transition-transform duration-300 hover:-translate-y-0.5 sm:size-[4.75rem] ${isOpen ? "max-sm:hidden" : ""} ${
          isPeeking ? "max-sm:translate-x-9 rtl:max-sm:-translate-x-9" : ""
        }`}
      >
        <PipPet mood={mood} className="size-full drop-shadow-[0_2px_6px_rgb(18_16_16/0.18)]" />
      </button>
    </aside>
  );
}
