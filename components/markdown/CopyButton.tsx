"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/components/i18n/I18n";

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      data-print="hide"
      className="flex h-9 items-center gap-1.5 px-2 text-[0.875rem] text-faint transition-colors hover:text-accent"
    >
      {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      <span aria-live="polite">
        {copied ? (
          t.markdown.copied
        ) : (
          <>
            <span className="sr-only">{label ?? t.markdown.copyCode}</span>
            <span aria-hidden="true">{t.markdown.copy}</span>
          </>
        )}
      </span>
    </button>
  );
}
