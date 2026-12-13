import type { Root } from "hast";
import { toJsxRuntime, type Components } from "hast-util-to-jsx-runtime";
import { CircleAlert, Info, Lightbulb, OctagonAlert, TriangleAlert, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { CopyButton } from "./CopyButton";
import { Diagram } from "./Diagram";

const alertStyles: Record<string, { label: string; icon: LucideIcon }> = {
  note: { label: "Note", icon: Info },
  tip: { label: "Tip", icon: Lightbulb },
  important: { label: "Important", icon: CircleAlert },
  warning: { label: "Warning", icon: TriangleAlert },
  caution: { label: "Caution", icon: OctagonAlert },
};

function Alert({ variant, children }: { variant: string; children?: ReactNode }) {
  const { label, icon: Icon } = alertStyles[variant] ?? alertStyles.note!;
  return (
    <div className="alert" data-variant={variant} role="note">
      <p className="alert-title">
        <Icon className="size-4" aria-hidden="true" /> {label}
      </p>
      <div className="alert-body">{children}</div>
    </div>
  );
}

function CodeBlock({ source, label, named, children }: { source: string; label: string; named?: boolean; children?: ReactNode }) {
  return (
    <div className="code-block">
      <div className="flex items-center justify-between gap-4 border-b border-line pr-1.5 pl-[1.1rem]">
        <span className={`truncate text-[0.875rem] ${named ? "font-mono text-ink" : "text-faint"}`}>{label}</span>
        <CopyButton text={source} />
      </div>
      {children}
    </div>
  );
}

function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  const isPage = href.startsWith("/") && !href.startsWith("/files/");
  return isPage ? <Link href={href} {...props} /> : <a href={href} {...props} />;
}

function Picture({ src, alt = "", width, height, ...props }: ComponentProps<"img">) {
  const isOptimisable = typeof src === "string" && /^\/files\/.+\.(png|jpe?g|webp|avif)$/.test(src);
  if (isOptimisable && width && height) {
    return (
      <Image src={src} alt={alt} width={Number(width)} height={Number(height)} sizes="(min-width: 60rem) 46rem, 100vw" />
    );
  }
  // Vector, animated and external images gain nothing from the optimiser.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" referrerPolicy="no-referrer" {...props} />;
}

function heading(Tag: "h2" | "h3" | "h4") {
  return function Heading({ id, children, ...props }: ComponentProps<"h2">) {
    return (
      <Tag id={id} {...props}>
        {children}
        {id && (
          <a href={`#${id}`} className="heading-anchor" aria-label="Link to this section">
            #
          </a>
        )}
      </Tag>
    );
  };
}

/** The boxes of a task list. They show a state and cannot be changed. */
function TaskBox(props: ComponentProps<"input">) {
  return <input {...props} aria-label={props.checked ? "Done" : "To do"} />;
}

const components = {
  a: Anchor,
  img: Picture,
  input: TaskBox,
  h2: heading("h2"),
  h3: heading("h3"),
  h4: heading("h4"),
  "md-alert": Alert,
  "md-code": CodeBlock,
  "md-diagram": Diagram,
  "md-table": ({ children }: { children?: ReactNode }) => (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Table">
      {children}
    </div>
  ),
} as unknown as Partial<Components>;

/**
 * Turns a sanitised tree into React elements. Nothing is ever injected as an
 * HTML string. Works on the server for pages and in the browser for quiz
 * explanations, which arrive after the reader has answered.
 */
export function Rendered({ tree }: { tree: Root }) {
  return toJsxRuntime(tree, { Fragment, jsx, jsxs, components, ignoreInvalidStyle: true });
}
