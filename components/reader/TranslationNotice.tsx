import { Languages } from "lucide-react";
import type { Page, Resource } from "@/lib/content/types";
import { getDictionary } from "@/lib/i18n";
import { googleTranslateUrl } from "@/lib/i18n/google";
import { languages, splitPath, type Language } from "@/lib/i18n/languages";

/** Tells readers of a translated site when a page is in English, or older than its original. */
export function TranslationNotice({ language, entry }: { language: Language; entry: Page | Resource }) {
  const state = entry.translation?.state;
  if (!state || state === "current") return null;
  const t = getDictionary(language).translation;
  const english = splitPath(entry.route).path;
  const [text, action, href] =
    state === "missing"
      ? [t.missing, t.missingAction, googleTranslateUrl(english, language)]
      : [t.outdated, t.outdatedAction, english];
  return (
    <aside className="mb-10 flex gap-3.5 border border-line bg-raised px-5 py-4 text-[0.9375rem] text-soft" data-print="hide">
      <Languages className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
      <p>
        {text}{" "}
        <a href={href} hrefLang={state === "missing" ? languages[language].locale : "en"} className="link">
          {action}
        </a>
      </p>
    </aside>
  );
}
