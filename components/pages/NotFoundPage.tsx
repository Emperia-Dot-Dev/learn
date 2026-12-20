"use client";

import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { languages, localise, splitPath, type Language } from "@/lib/i18n/languages";

type Texts = Record<"title" | "text" | "report" | "home" | "browse" | "add", string>;

export function NotFoundPage({ texts, reportUrl }: { texts: Record<Language, Texts>; reportUrl: string }) {
  const { language } = splitPath(usePathname() ?? "/");
  const t = texts[language];
  const link = "link inline-flex min-h-11 items-center";
  return (
    <main lang={language} dir={languages[language].direction} className="shell flex min-h-dvh flex-col py-8">
      <a href={localise("/", language)} aria-label={t.home} className="self-start">
        <Logo />
      </a>
      <div className="my-auto py-20">
        <h1 className="display text-[clamp(2.5rem,6vw,4.5rem)]">{t.title}</h1>
        <p className="mt-6 max-w-xl text-xl leading-relaxed text-soft">{t.text}</p>
        <p className="mt-9 flex flex-wrap gap-x-7">
          <a href={localise("/explore", language)} className={link}>
            {t.browse}
          </a>
          <a href={localise("/contribute", language)} className={link}>
            {t.add}
          </a>
          <a href={reportUrl} className={link}>
            {t.report}
          </a>
        </p>
      </div>
    </main>
  );
}
