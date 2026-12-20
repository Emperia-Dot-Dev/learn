import { MARK, WORDMARK } from "./logo-paths";

/** The L monogram on its own. Size it with a height class. */
export function LogoMark({ className = "h-8" }: { className?: string }) {
  return (
    <svg viewBox={MARK.viewBox} className={`w-auto ${className}`} aria-hidden="true">
      <path d={MARK.stroke} fill="currentColor" />
      <path d={MARK.node} className="fill-node" />
    </svg>
  );
}

/** Monogram, hairline and wordmark, in the proportions of the Emperia lockup. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span dir="ltr" translate="no" className={`inline-flex items-center gap-3 text-ink ${className}`}>
      <LogoMark className="h-9" />
      <span aria-hidden="true" className="h-6 w-px bg-line-strong" />
      <svg viewBox={WORDMARK.viewBox} className="h-4 w-auto" role="img" aria-label="Learn X">
        <path d={WORDMARK.learn} fill="currentColor" />
        <path d={WORDMARK.node} className="fill-node" />
        <path d={WORDMARK.x} className="fill-soft" />
      </svg>
    </span>
  );
}
