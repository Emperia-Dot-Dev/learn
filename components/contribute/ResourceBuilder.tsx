"use client";

import { useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { GitHubIcon } from "@/components/brand/GitHubIcon";
import { CopyButton } from "@/components/markdown/CopyButton";
import { useI18n } from "@/components/i18n/I18n";
import { slugify } from "@/lib/content/slug";
import { typeLabels } from "@/lib/i18n/labels";
import type { Template } from "@/lib/content/templates";

const NEW = "new";

/** Folder names as they appear in the library: `C++ basics` → `C++-basics`. */
const toFolder = (name: string) =>
  name
    .replace(/[\\/:*?"<>|%#^~[\]{}`]+/g, " ")
    .trim()
    .replace(/^[._\s-]+|[.\s]+$/g, "")
    .replace(/\s+/g, "-");

const cleanPath = (value: string) => value.split("/").map(toFolder).filter(Boolean).join("/");

function fillTitle(template: Template, title: string) {
  if (!title) return template.source;
  const placeholder = /^title: (.*)$/m.exec(template.source)?.[1];
  // Quote titles that YAML would misread, such as "Docker: the basics".
  const yaml = /[:#"'[\]{}&*!|>%@`,]|^[\s-]|^\d/.test(title) ? JSON.stringify(title) : title;
  const source = template.source.replace(/^title: .*$/m, () => `title: ${yaml}`);
  return placeholder ? source.replace(`\n# ${placeholder}\n`, () => `\n# ${title}\n`) : source;
}

/**
 * Three questions, then GitHub's own editor opens with the right path and
 * template. GitHub creates the fork and offers the pull request by itself.
 */
export function ResourceBuilder({
  templates,
  categories,
  newFileUrl,
}: {
  templates: Template[];
  categories: { path: string; label: string }[];
  newFileUrl: string;
}) {
  const { t } = useI18n();
  const requested = useSearchParams().get("category");
  const known = categories.some(({ path }) => path === requested) ? requested! : "";
  const [type, setType] = useState(templates[0]!.type);
  const [chosen, setChosen] = useState<string>();
  const [newCategory, setNewCategory] = useState("");
  const [title, setTitle] = useState("");
  const id = useId();

  const category = chosen ?? known;
  const template = templates.find((item) => item.type === type)!;
  const categoryPath = category === NEW ? cleanPath(newCategory) : category;
  const folder = toFolder(title);
  const ready = Boolean(categoryPath && folder && slugify(folder));

  const shownPath = categoryPath || "Category";
  const shownFolder = folder || "Your-Title";
  const directory = `content/${shownPath}/${shownFolder}`;
  const address = `/learn/${[...shownPath.split("/"), shownFolder].map(slugify).join("/")}`;
  const source = fillTitle(template, title.trim());
  const editorUrl = `${newFileUrl}?${new URLSearchParams({ filename: `${directory}/${template.entryFile}`, value: source })}`;

  const steps = directory.split("/");

  return (
    <div className="grid border border-ink lg:grid-cols-2">
      <form className="min-w-0 space-y-6 p-6 sm:p-8" onSubmit={(event) => event.preventDefault()}>
        <div>
          <label htmlFor={`${id}-type`} className="mb-1.5 block font-medium">
            {t.builder.what}
          </label>
          <select id={`${id}-type`} className="field" value={type} onChange={(event) => setType(event.target.value as typeof type)}>
            {templates.map((item) => (
              <option key={item.type} value={item.type}>
                {typeLabels(t, item.type).label}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-[0.9375rem] text-faint">{typeLabels(t, template.type).description}</p>
        </div>

        <div>
          <label htmlFor={`${id}-category`} className="mb-1.5 block font-medium">
            {t.builder.where}
          </label>
          <select id={`${id}-category`} className="field" value={category} onChange={(event) => setChosen(event.target.value)}>
            <option value="" disabled>
              {t.builder.chooseCategory}
            </option>
            {categories.map(({ path, label }) => (
              <option key={path} value={path}>
                {label}
              </option>
            ))}
            <option value={NEW}>{t.builder.newCategory}</option>
          </select>
          {category === NEW && (
            <div className="mt-3">
              <label htmlFor={`${id}-new`} className="mb-1.5 block text-[0.9375rem] text-faint">
                {t.builder.newCategoryName}
              </label>
              <input
                id={`${id}-new`}
                className="field"
                value={newCategory}
                onChange={(event) => setNewCategory(event.target.value)}
                placeholder="Physics/Optics"
                autoComplete="off"
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-title`} className="mb-1.5 block font-medium">
            {t.builder.title}
          </label>
          <input
            id={`${id}-title`}
            className="field"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={t.builder.titlePlaceholder}
            maxLength={100}
            autoComplete="off"
          />
        </div>
      </form>

      <div className="flex min-w-0 flex-col border-t border-ink bg-sunken p-6 sm:p-8 lg:border-t-0 lg:border-s">
        <h3 className="font-medium">{t.builder.preview}</h3>
        <div dir="ltr" translate="no" className="mt-3 overflow-x-auto font-mono text-[0.9375rem] leading-8">
          {steps.map((name, depth) => (
            <div key={depth} className="flex items-center whitespace-pre" style={{ paddingLeft: `${depth * 1.1}rem` }}>
              {depth > 0 && <span className="me-2 h-px w-3 bg-line-strong" aria-hidden="true" />}
              <span className={depth === steps.length - 1 ? "text-ink" : "text-faint"}>{name}/</span>
            </div>
          ))}
          <div className="flex items-center font-medium text-accent" style={{ paddingLeft: `${steps.length * 1.1}rem` }}>
            <span className="me-2 h-px w-3 bg-node" aria-hidden="true" />
            <span className="diamond me-2 text-[0.95rem]" aria-hidden="true" />
            {template.entryFile}
          </div>
        </div>
        <p className="mt-5 text-[0.9375rem] text-soft">
          {t.builder.publishedAt}{" "}
          <bdi dir="ltr" translate="no" className="font-mono break-words text-ink">
            {address}
          </bdi>
        </p>

        <div className="mt-auto pt-8">
          {ready ? (
            <a href={editorUrl} target="_blank" rel="noopener" className="button button-solid w-full">
              <GitHubIcon className="size-4" /> {t.builder.write}
            </a>
          ) : (
            <button type="button" disabled className="button w-full">
              {t.builder.notReady}
            </button>
          )}
          <div className="mt-2 flex items-start justify-between gap-x-4 text-[0.9375rem] text-faint">
            <p className="py-1.5">{t.builder.hint}</p>
            <CopyButton text={source} label={t.builder.copyTemplate} />
          </div>
        </div>
      </div>
    </div>
  );
}
