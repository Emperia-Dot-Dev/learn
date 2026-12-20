"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { useI18n } from "@/components/i18n/I18n";
import { fill } from "@/lib/i18n/format";
import { googleTranslateUrl, otherLanguages } from "@/lib/i18n/google";
import { languageCodes, languages, localise, splitPath } from "@/lib/i18n/languages";

/**
 * Switches the page to another language: our own translation where there is
 * one, Google's for every other language.
 */
export function LanguageMenu() {
  const { language, t } = useI18n();
  const { path } = splitPath(usePathname());
  const [other, setOther] = useState("");
  const id = useId();
  const { name } = languages[language];

  return (
    <div className="relative" translate="no">
      <button
        type="button"
        popoverTarget="language-menu"
        aria-label={fill(t.language.button, { name })}
        className="flex h-11 items-center gap-1.5 px-2 text-[0.9375rem] text-soft transition-colors hover:text-accent max-sm:w-11 max-sm:justify-center max-sm:px-0"
      >
        <Globe className="size-[1.15rem]" aria-hidden="true" />
        <span className="max-sm:hidden">{name}</span>
        <ChevronDown className="size-3.5 max-sm:hidden" aria-hidden="true" />
      </button>

      <div
        id="language-menu"
        popover="auto"
        className="inset-x-auto end-[max(1.25rem,calc((100vw-80rem)/2+2.5rem))] top-[3.75rem] bottom-auto m-0 w-76 border border-ink bg-paper p-5 text-ink shadow-lg"
      >
        <h2 className="text-sm text-faint">{t.language.translateTo}</h2>
        <ul className="mt-1.5">
          {languageCodes.map((code) => (
            <li key={code}>
              {/* Each language has its own document, so this is a normal page load. */}
              <a
                href={localise(path, code)}
                lang={code}
                hrefLang={code}
                aria-current={code === language ? "true" : undefined}
                className={`flex min-h-11 items-center justify-between transition-colors hover:text-accent ${code === language ? "font-semibold" : ""}`}
              >
                {languages[code].name}
                {code === language && <Check className="size-4 text-accent" aria-hidden="true" />}
              </a>
            </li>
          ))}
        </ul>

        <form
          className="mt-3 border-t border-line pt-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (other) window.location.assign(googleTranslateUrl(path, other));
          }}
        >
          <label htmlFor={`${id}-other`} className="mb-1.5 block text-sm text-faint">
            {t.language.other}
          </label>
          <div className="grid gap-2">
            <select id={`${id}-other`} className="field min-w-0" value={other} onChange={(event) => setOther(event.target.value)}>
              <option value="" disabled>
                {t.language.choose}
              </option>
              <OtherLanguages locale={languages[language].locale} />
            </select>
            <button type="submit" disabled={!other} className="button button-line">
              {t.language.translate}
            </button>
          </div>
          <p className="mt-2.5 text-sm text-faint">{t.language.note}</p>
        </form>
      </div>
    </div>
  );
}

function OtherLanguages({ locale }: { locale: string }) {
  return otherLanguages(locale).map(({ code, name }) => (
    <option key={code} value={code}>
      {name}
    </option>
  ));
}
