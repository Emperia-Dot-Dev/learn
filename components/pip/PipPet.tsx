"use client";

import { useEffect, useRef } from "react";

export type PipMood = "idle" | "happy" | "thinking" | "wave" | "yawn" | "sleep" | "read";

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const BODY = "M20 18c12-2 28-2 40 0 3 .5 5 3 5 6 1 10 1 22 0 32 0 3-2 5-5 6-12 2-28 2-40 0-3-.5-5-3-5-6-1-10-1-22 0-32 0-3 2-5 5-6z";
const ANTENNA = "M40 16c1-5 0-8-2-11";
const FEET = "M28 62v6M52 62v6M24 69h8M48 69h8";
const COVER = "M15 50.5c8-2 17-1.6 25 1 8-2.6 17-3 25-1V68c-8-2-17-1.6-25 1-8-2.6-17-3-25-1z";
const LEFT_ARM = "M15 40c-4 2-6 6-5 10";
const RIGHT_ARM = "M65 40c4 2 6 6 5 10";
const READING_ARMS = "M15 42c-4 4-5 10-1.5 15M65 42c4 4 5 10 1.5 15";

/** How far the eyes can move inside the glasses. */
const REACH = 2.4;

/**
 * Pip, the paper bot from emperia.dev, here with glasses and sometimes a book.
 * All movement is in app/pip.css, so it stops for readers who prefer less
 * motion. Only following the pointer needs JavaScript.
 */
export function PipPet({ mood = "idle", className = "" }: { mood?: PipMood; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const followsPointer = mood !== "read" && mood !== "sleep" && mood !== "yawn";

  useEffect(() => {
    const element = svg.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches;
    if (!element || !followsPointer || calm) return;
    let frame = 0;
    function onMove({ clientX, clientY }: PointerEvent) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = element!.getBoundingClientRect();
        const x = clientX - (box.left + box.width / 2);
        const y = clientY - (box.top + box.height / 2);
        const distance = Math.hypot(x, y) || 1;
        const reach = Math.min(1, distance / 260) * REACH;
        element!.style.setProperty("--look-x", `${(x / distance) * reach}px`);
        element!.style.setProperty("--look-y", `${(y / distance) * reach}px`);
      });
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
      element.style.removeProperty("--look-x");
      element.style.removeProperty("--look-y");
    };
  }, [followsPointer]);

  const asleep = mood === "sleep";
  const reading = mood === "read";

  return (
    <svg ref={svg} viewBox="0 0 80 80" overflow="visible" aria-hidden="true" data-mood={mood} className={`pip text-ink ${className}`}>
      {/* On a dark page: an edge of paper around him, or his dark limbs would disappear. */}
      <g {...line} strokeWidth={6.4} className="pip-edge hidden dark:block">
        <path d={`${BODY}${ANTENNA}${FEET}${reading ? `${COVER}${READING_ARMS}` : LEFT_ARM}`} />
        {!reading && <path d={RIGHT_ARM} className="pip-arm" />}
        <circle cx="37" cy="5" r="2.4" />
      </g>

      {/* antenna */}
      <path d={ANTENNA} {...line} />
      <circle cx="37" cy="5" r="3.2" className={`pip-light fill-node ${asleep ? "opacity-35" : ""}`} />

      {/* feet */}
      <path d="M28 62v6M52 62v6" {...line} />
      <path d="M24 69h8M48 69h8" {...line} strokeWidth={2.4} />

      {/* body and screen */}
      <path
        d={BODY}
        {...line}
        className="fill-raised"
      />
      <path
        d="M24 26c11-1 21-1 32 0 1.5 0 2.5 1 2.5 2.5 .5 6 .5 12 0 18 0 1.5-1 2.5-2.5 2.5-11 1-21 1-32 0-1.5 0-2.5-1-2.5-2.5-.5-6-.5-12 0-18 0-1.5 1-2.5 2.5-2.5z"
        strokeWidth="1.6"
        className="fill-accent-soft stroke-node/60"
      />

      {/* lenses behind the eyes, frames in front */}
      <circle cx="32" cy="37" r="6.9" className="fill-raised" />
      <circle cx="48" cy="37" r="6.9" className="fill-raised" />

      {/* eyes */}
      {asleep ? (
        <path d="M28.5 37c1.5 2.2 5.5 2.2 7 0M44.5 37c1.5 2.2 5.5 2.2 7 0" {...line} strokeWidth={2} />
      ) : (
        <g className="pip-gaze">
          {[32, 48].map((x) => (
            <g key={x} className="pip-eye">
              <ellipse cx={x} cy="37" rx="3" ry="3.6" fill="currentColor" />
              <circle cx={x + 1.1} cy="35.6" r=".9" className="fill-raised" />
            </g>
          ))}
        </g>
      )}

      {/* glasses */}
      <g {...line} strokeWidth={1.9}>
        <circle cx="32" cy="37" r="6.9" />
        <circle cx="48" cy="37" r="6.9" />
        <path d="M38.7 35.8c.8-.9 1.8-.9 2.6 0M25.2 35.6l-9-2.2M54.8 35.6l9-2.2" />
        <path d="M28.6 33.6l2-1.8M44.6 33.6l2-1.8" strokeWidth={1.2} className="opacity-60" />
      </g>

      {/* mouth */}
      {mood === "yawn" ? (
        <ellipse cx="40" cy="46" rx="3" ry="2.8" fill="currentColor" className="pip-yawn" />
      ) : asleep ? (
        <path d="M37.5 46.5c1.5.8 3.5.8 5 0" {...line} strokeWidth={1.8} />
      ) : mood === "thinking" || reading ? (
        <path d="M37 46.5h6" {...line} strokeWidth={1.8} />
      ) : mood === "happy" || mood === "wave" ? (
        <path d="M34 45.5c3 3.6 9 3.6 12 0" {...line} strokeWidth={2} />
      ) : (
        <path d="M36 46c2 1.8 6 1.8 8 0" {...line} strokeWidth={2} />
      )}

      {reading ? (
        <g className="pip-book">
          {/* the page being turned, seen above the cover */}
          <path d="M40 54V47.5c7-3.6 15-3.6 22-.5V54z" {...line} strokeWidth={1.5} className="pip-page fill-raised" />
          <path d="M40 54V48.5c-7-3.6-15-3.6-22-.5V54z" {...line} strokeWidth={1.5} className="fill-raised" />
          <path d="M40 54V48.5c7-3.6 15-3.6 22-.5V54z" {...line} strokeWidth={1.5} className="fill-raised" />
          {/* the cover faces us, with the diamond of the logo */}
          <path d={COVER} {...line} className="fill-node" />
          <path d="M40 51.5V69" {...line} strokeWidth={1.8} />
          <path d="M52.5 55l4 4-4 4-4-4z" className="fill-raised" />
          <path d="M22 56.5c4-.5 8-.3 12 .6M22 60.5c3-.4 6-.3 9 .2" {...line} strokeWidth={1.5} className="stroke-raised" />
          {/* hands */}
          <path d={READING_ARMS} {...line} />
          <path d="M13.5 57.5h4M66.5 57.5h-4" {...line} strokeWidth={3.2} />
        </g>
      ) : (
        <>
          <path d={LEFT_ARM} {...line} />
          <path d={RIGHT_ARM} {...line} className="pip-arm" />
        </>
      )}

      {asleep &&
        [0, 1, 2].map((index) => (
          <text
            key={index}
            x={60 + index * 6}
            y={20 - index * 7}
            fontSize={10 + index * 3}
            className="pip-z fill-soft font-display font-semibold"
            style={{ animationDelay: `${index * 0.8}s` }}
          >
            z
          </text>
        ))}
    </svg>
  );
}
