import type { Root } from "hast";
import { toJsxRuntime, type Components } from "hast-util-to-jsx-runtime";
import { CircleAlert, Info, Lightbulb, OctagonAlert, TriangleAlert, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import type { ClientDictionary } from "@/lib/i18n";
import { CopyButton } from "./CopyButton";
import { Diagram } from "./Diagram";

type Texts = ClientDictionary["markdown"];

const alertIcons: Record<string, LucideIcon> = {
  note: Info,
  tip: Lightbulb,
  important: CircleAlert,
  warning: TriangleAlert,
  caution: OctagonAlert,
};

const alert = (t: Texts) =>
  function Alert({ variant, children }: { variant: keyof Texts; children?: ReactNode }) {
    const Icon = alertIcons[variant] ?? Info;
    return (
      <div className="alert" data-variant={variant} role="note">
        <p className="alert-title">
          <Icon className="size-4" aria-hidden="true" /> {t[variant] ?? t.note}
        </p>
        <div className="alert-body">{children}</div>
      </div>
    );
  };

/** Code reads from left to right in every language, and must survive automatic translation. */
function CodeBlock({ source, label, named, children }: { source: string; label: string; named?: boolean; children?: ReactNode }) {
  return (
    <div className="code-block">
      <div className="flex items-center justify-between gap-4 border-b border-line ps-[1.1rem] pe-1.5">
        <bdi translate="no" className={`truncate text-[0.875rem] ${named ? "font-mono text-ink" : "text-faint"}`}>
          {label}
        </bdi>
        <CopyButton text={source} />
      </div>
      <div dir="ltr" translate="no">
        {children}
      </div>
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

function heading(Tag: "h2" | "h3" | "h4", t: Texts) {
  return function Heading({ id, children, ...props }: ComponentProps<"h2">) {
    return (
      <Tag id={id} {...props}>
        {children}
        {id && (
          <a href={`#${id}`} className="heading-anchor" aria-label={t.sectionLink}>
            #
          </a>
        )}
      </Tag>
    );
  };
}

/** The boxes of a task list. They show a state and cannot be changed. */
const taskBox = (t: Texts) =>
  function TaskBox(props: ComponentProps<"input">) {
    return <input {...props} aria-label={props.checked ? t.done : t.toDo} />;
  };

const inlineCode = (props: ComponentProps<"code">) => <code translate="no" {...props} />;

const build = (t: Texts) =>
  ({
    a: Anchor,
    img: Picture,
    code: inlineCode,
    input: taskBox(t),
    h2: heading("h2", t),
    h3: heading("h3", t),
    h4: heading("h4", t),
    "md-alert": alert(t),
    "md-code": CodeBlock,
    "md-diagram": Diagram,
    "md-table": ({ children }: { children?: ReactNode }) => (
      <div className="table-scroll" tabIndex={0} role="region" aria-label={t.table}>
        {children}
      </div>
    ),
  }) as unknown as Partial<Components>;

/** One set of components per language, so React sees the same ones on every render. */
const built = new WeakMap<Texts, Partial<Components>>();

/**
 * Turns a sanitised tree into React elements. Nothing is ever injected as an
 * HTML string. Works on the server for pages and in the browser for quiz
 * explanations, which arrive after the reader has answered.
 */
export function Rendered({ tree, t }: { tree: Root; t: Texts }) {
  let components = built.get(t);
  if (!components) built.set(t, (components = build(t)));
  return toJsxRuntime(tree, { Fragment, jsx, jsxs, components, ignoreInvalidStyle: true });
}
