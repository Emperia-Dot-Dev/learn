import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { MarkdownText } from "@/components/markdown/MarkdownText";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/format";
import { localise, type Language } from "@/lib/i18n/languages";
import { alternates } from "@/lib/i18n/metadata";
import { github, site } from "@/lib/site";

export function aboutMetadata(language: Language): Metadata {
  const t = getDictionary(language).meta;
  return { title: t.about, description: t.aboutDescription, alternates: alternates(language, "/about") };
}

export function AboutPage({ language }: { language: Language }) {
  const t = getDictionary(language).about;
  const addresses = { github: github.url, license: github.blob("LICENSE"), emperia: site.organization.url };
  return (
    <div className="shell pt-12 pb-28 sm:pt-16">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <h1 className="display max-w-4xl text-[clamp(2.5rem,7vw,5rem)]">{t.title}</h1>
          <p className="mt-7 max-w-2xl text-xl leading-relaxed text-soft">{t.intro}</p>
        </div>
        <LogoMark className="hidden h-56 text-ink lg:block" />
      </div>

      <div className="mt-20">
        {t.sections.map(({ title, text }) => (
          <section key={title} className="grid gap-x-16 gap-y-5 border-t border-ink py-12 lg:grid-cols-[1fr_1.9fr]">
            <h2 className="display text-[clamp(1.75rem,3.5vw,2.5rem)]">{title}</h2>
            <MarkdownText language={language} className="max-w-2xl">
              {fill(text, addresses)}
            </MarkdownText>
          </section>
        ))}
      </div>

      <p className="flex flex-wrap gap-3 border-t border-ink pt-12">
        <Link href={localise("/contribute", language)} className="button button-solid">
          {t.contribute}
        </Link>
        <Link href={localise("/explore", language)} className="button button-line">
          {t.explore}
        </Link>
      </p>
    </div>
  );
}
