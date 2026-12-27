"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/I18n";

let queue: Promise<unknown> = Promise.resolve();

async function draw(id: string, source: string): Promise<string> {
  const { default: mermaid } = await import("mermaid");
  await document.fonts.ready;
  const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  mermaid.initialize({
    startOnLoad: false,
    // Labels are sanitised, and links and scripts inside diagrams are disabled.
    securityLevel: "strict",
    theme: "base",
    // Mermaid measures text before placing it, so it needs the real font.
    fontFamily: getComputedStyle(document.body).fontFamily,
    themeVariables: {
      darkMode: document.documentElement.dataset.theme === "dark",
      background: token("--paper"),
      primaryColor: token("--paper-raised"),
      primaryTextColor: token("--ink"),
      primaryBorderColor: token("--ink-faint"),
      secondaryColor: token("--paper-sunken"),
      tertiaryColor: token("--paper-sunken"),
      lineColor: token("--ink-faint"),
      textColor: token("--ink"),
      edgeLabelBackground: token("--paper"),
      actorLineColor: token("--line-strong"),
      noteBkgColor: token("--accent-soft"),
      noteTextColor: token("--ink"),
      noteBorderColor: token("--accent-node"),
      fontSize: "15px",
    },
  });
  return (await mermaid.render(id, source)).svg;
}

/**
 * A Mermaid diagram. The library is large, so it is fetched only when a diagram
 * is about to be seen. The text version is always available below it.
 */
export function Diagram({ source }: { source: string }) {
  const { t } = useI18n();
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const id = `diagram-${useId().replace(/[^\w-]/g, "")}`;
  const [state, setState] = useState<"waiting" | "drawn" | "failed">("waiting");

  useEffect(() => {
    const element = figure.current;
    if (!element) return;
    let cancelled = false;

    function render() {
      // Mermaid keeps global state while it draws, so diagrams take turns.
      queue = queue
        .then(() => (cancelled ? undefined : draw(id, source)))
        .then((svg) => {
          if (!svg || cancelled || !canvas.current) return;
          canvas.current.innerHTML = svg;
          // The frame is the image and has the name; Mermaid's own role="img" would be a second image without one.
          canvas.current.querySelector("svg")?.setAttribute("aria-hidden", "true");
          setState("drawn");
        })
        .catch(() => {
          document.getElementById(`d${id}`)?.remove();
          if (!cancelled) setState("failed");
        });
    }

    const theme = new MutationObserver(render);
    const visible = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        visible.disconnect();
        render();
        theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
      },
      { rootMargin: "300px" },
    );
    visible.observe(element);

    return () => {
      cancelled = true;
      visible.disconnect();
      theme.disconnect();
    };
  }, [id, source]);

  return (
    <figure ref={figure} className="my-[1.6em] border border-line bg-raised">
      <div
        ref={canvas}
        role="img"
        aria-label={t.markdown.diagram}
        dir="ltr"
        translate="no"
        className={`diagram overflow-x-auto p-5 [&_svg]:mx-auto [&_svg]:h-auto ${state === "waiting" ? "min-h-40" : ""} ${state === "failed" ? "hidden" : ""}`}
      />
      <details open={state === "failed"} className="border-0! px-5 py-2! text-sm">
        <summary className="text-faint! font-normal!">{t.markdown.diagramText}</summary>
        <pre dir="ltr" translate="no" className="overflow-x-auto pb-2 font-mono text-[0.875rem] leading-relaxed">{source}</pre>
      </details>
    </figure>
  );
}
