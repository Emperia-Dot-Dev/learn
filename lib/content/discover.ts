import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { localise, prefixOf, type Language } from "../i18n/languages";
import { typeset } from "../i18n/typography";
import { extensionOf, isPublishable, publishableSummary, toAsset } from "./assets";
import { firstHeading, parseFrontmatter, type ParsedFile } from "./frontmatter";
import { parseResourceType, resourceTypes, typeOfEntryFile, type ResourceTypeId } from "./resource-types";
import { entryFileNames } from "./schema";
import { compareOrdered, orderOf, pageSlug, slugify, titleFromName } from "./slug";
import { readTranslation, versionOf } from "./translation";
import type {
  Asset,
  Category,
  ContentNode,
  Diagnostic,
  Document,
  Entry,
  History,
  OutlineItem,
  OutlineSection,
  Page,
  Resource,
} from "./types";

/** Folders inside a resource that hold its material, never a nested resource. */
const MATERIAL_FOLDERS = new Set([
  "modules",
  "lessons",
  "chapters",
  "pages",
  "quizzes",
  "resources",
  "files",
  "pdfs",
  "images",
  "assets",
]);

/** Markdown files that are about the repository, not the subject. */
export const IGNORED_MARKDOWN = new Set(["readme.md", "license.md", "contributing.md", "credits.md"]);

const isCategoryFile = (name: string) => name.toLowerCase() === "category.md";
const isMarkdown = (name: string) => extensionOf(name) === "md";

export interface DiscoverOptions {
  /** Absolute path of the content directory. */
  contentRoot: string;
  /** Include resources marked `draft: true`. */
  includeDrafts?: boolean;
  /** Git history keyed by file path relative to the content root. */
  history?: Record<string, History>;
  /** Read the library in another language. Pages without a translation stay in English. */
  translation?: { language: Language; root: string };
}

export interface Library {
  language: Language;
  contentRoot: string;
  root: Category;
  /** Every page under `/learn`, by route. */
  entries: Map<string, Entry>;
  /** Route of each Markdown file, PDF and folder, by path. */
  routes: Map<string, string>;
  assets: Map<string, Asset>;
  /** Markdown files with their parsed metadata, for validation. */
  sources: Map<string, ParsedFile>;
  diagnostics: Diagnostic[];
}

interface Listing {
  files: string[];
  folders: string[];
}

/**
 * Read the content directory and work out everything that should be on the site.
 *
 * The rules are the ones documented for contributors:
 * - a folder with an entry file (`course.md`, `tutorial.md`...) is a resource;
 * - any other folder is a category, at any depth;
 * - everything else inside a resource folder belongs to that resource.
 *
 * Problems never throw. They are collected as diagnostics so one broken
 * contribution cannot take the rest of the library down.
 */
export function discover({ contentRoot, includeDrafts = false, history = {}, translation }: DiscoverOptions): Library {
  const language = translation?.language ?? "en";
  const entries = new Map<string, Entry>();
  const routes = new Map<string, string>();
  const assets = new Map<string, Asset>();
  const sources = new Map<string, ParsedFile>();
  const diagnostics: Diagnostic[] = [];
  const assetOwners = new Map<string, string>();

  const report = (level: Diagnostic["level"], file: string, message: string, fix: string) =>
    diagnostics.push({ level, file, message, fix });

  const listings = new Map<string, Listing>();

  function list(dir: string): Listing {
    const cached = listings.get(dir);
    if (cached) return cached;
    const listing: Listing = { files: [], folders: [] };
    for (const item of readdirSync(path.join(contentRoot, dir), { withFileTypes: true })) {
      if (/^[._]/.test(item.name) || item.name === "node_modules") continue;
      const itemPath = path.posix.join(dir, item.name);
      if (item.isSymbolicLink()) {
        // A link could point anywhere on the build machine.
        report("error", itemPath, "Symbolic links are not allowed in content/.", "Commit the real file or folder instead.");
      } else if (item.isDirectory()) listing.folders.push(item.name);
      else if (item.isFile()) listing.files.push(item.name);
    }
    const byName = (a: string, b: string) => compareOrdered({ order: orderOf(a), name: a }, { order: orderOf(b), name: b });
    listing.files.sort(byName);
    listing.folders.sort(byName);
    listings.set(dir, listing);
    return listing;
  }

  function read(file: string): ParsedFile {
    const cached = sources.get(file);
    if (cached) return cached;
    const source = readFileSync(path.join(contentRoot, file), "utf8");
    const parsed = parseFrontmatter(source, file);
    diagnostics.push(...parsed.diagnostics);
    if (translation) {
      const translated = readTranslation(translation.root, file);
      parsed.translation = {
        state: !translated ? "missing" : translated.version === versionOf(source) ? "current" : "outdated",
        original: parsed.body,
      };
      if (translated) Object.assign(parsed, { meta: { ...parsed.meta, ...typeset(translated.meta, language) }, body: translated.body });
    }
    sources.set(file, parsed);
    return parsed;
  }

  const routeOf = (segments: string[]) => `${prefixOf(language)}/learn/${segments.map(encodeURIComponent).join("/")}`;

  /** Claim a URL. The first owner keeps it; a second one is an error. */
  function register<T extends Entry>(entry: T): T | undefined {
    const existing = entries.get(entry.route);
    if (existing) {
      report(
        "error",
        entry.path,
        `This would be published at ${decodeURI(entry.route)}, which "${existing.path}" already uses.`,
        "Rename the file or folder so that its name is unique among its neighbours.",
      );
      return undefined;
    }
    entries.set(entry.route, entry);
    routes.set(entry.path, entry.route);
    return entry;
  }

  function addAsset(file: string): Asset | undefined {
    if (!isPublishable(file)) {
      report(
        "error",
        file,
        `Files of type ".${extensionOf(file) || "(none)"}" cannot be published.`,
        `Supported files are ${publishableSummary}. Put anything else in a code block or link to it.`,
      );
      return undefined;
    }
    const asset = toAsset(file, statSync(path.join(contentRoot, file)).size);
    const owner = assetOwners.get(asset.url);
    if (owner) {
      report("error", file, `This file would get the same address as "${owner}".`, "Rename one of the two files.");
      return undefined;
    }
    assetOwners.set(asset.url, file);
    assets.set(file, asset);
    return asset;
  }

  const entryFilesIn = (listing: Listing) => listing.files.filter((name) => typeOfEntryFile(name));

  /** The file that makes a folder a resource. `quiz.md` only counts when it is alone. */
  function entryFileOf(dir: string): string | undefined {
    const candidates = entryFilesIn(list(dir));
    return candidates.find((name) => typeOfEntryFile(name) !== "quiz") ?? candidates[0];
  }

  /** Whether a folder inside a resource is itself a resource, or leads to one. */
  function leadsToResource(dir: string): boolean {
    const entry = entryFileOf(dir);
    if (entry && typeOfEntryFile(entry) !== "quiz") return true;
    return list(dir).folders.some(
      (name) => !MATERIAL_FOLDERS.has(name.toLowerCase()) && leadsToResource(path.posix.join(dir, name)),
    );
  }

  function segmentFor(dir: string, name: string): string | undefined {
    const segment = slugify(name);
    if (!segment) {
      report("error", path.posix.join(dir, name), "This name has no letters or digits, so it cannot become a web address.", "Rename it using letters or numbers.");
      return undefined;
    }
    return segment;
  }

  function scanFolder(dir: string, name: string, parents: string[]): ContentNode | undefined {
    const segment = segmentFor(path.posix.dirname(dir), name);
    if (!segment) return undefined;
    const segments = [...parents, segment];
    return entryFileOf(dir) ? scanResource(dir, name, segments) : scanCategory(dir, name, segments);
  }

  function scanChildren(dir: string, names: string[], segments: string[]): ContentNode[] {
    return names
      .map((name) => scanFolder(path.posix.join(dir, name), name, segments))
      .filter((node) => node !== undefined)
      .sort((a, b) => compareOrdered({ order: a.order, name: a.title }, { order: b.order, name: b.title }));
  }

  function scanCategory(dir: string, name: string, segments: string[]): Category | undefined {
    const { files, folders } = list(dir);
    const strays = files.filter((file) => !isCategoryFile(file) && !IGNORED_MARKDOWN.has(file.toLowerCase()));
    const categoryFile = files.find(isCategoryFile);
    const hasMaterial = folders.some(
      (folder) => MATERIAL_FOLDERS.has(folder.toLowerCase()) && !leadsToResource(path.posix.join(dir, folder)),
    );

    if (hasMaterial || (strays.length > 0 && folders.length === 0 && !categoryFile)) {
      report(
        "error",
        dir,
        "This folder has material in it but no entry file, so it cannot be published.",
        `Add the file that says what it is: ${entryFileNames.join(", ")}.`,
      );
      return undefined;
    }
    for (const file of strays) {
      report(
        "error",
        path.posix.join(dir, file),
        "This file sits directly in a category, so it will not appear on the site.",
        "Give it its own folder with an entry file, for example My-Guide/tutorial.md.",
      );
    }

    // A category needs no file in English, but its name may still need translating.
    const parsed = categoryFile
      ? read(path.posix.join(dir, categoryFile))
      : translation && readTranslation(translation.root, path.posix.join(dir, "category.md"));
    const category: Category = {
      kind: "category",
      title: parsed?.meta.title ?? titleFromName(name),
      description: parsed?.meta.description,
      route: routeOf(segments),
      segments,
      path: dir,
      order: parsed?.meta.order ?? orderOf(name),
      children: [],
    };
    if (!register(category)) return undefined;
    category.children = scanChildren(dir, folders, segments);

    if (category.children.length === 0 && !categoryFile) {
      entries.delete(category.route);
      routes.delete(dir);
      return undefined;
    }
    return category;
  }

  function scanResource(dir: string, name: string, segments: string[]): Resource | undefined {
    const listing = list(dir);
    const entryFile = entryFileOf(dir)!;
    const type = typeOfEntryFile(entryFile)!;
    const file = path.posix.join(dir, entryFile);
    const { meta, body, translation } = read(file);

    const rivals = entryFilesIn(listing).filter((other) => other !== entryFile && typeOfEntryFile(other) !== "quiz");
    if (rivals.length > 0) {
      report(
        "error",
        dir,
        `This folder has more than one entry file: ${[entryFile, ...rivals].join(", ")}.`,
        "Keep one, and move the others to their own folders.",
      );
    }
    if (meta.type && parseResourceType(meta.type) !== type) {
      report(
        "warning",
        file,
        `The frontmatter says "type: ${meta.type}", but a file named ${entryFile} is always a ${resourceTypes[type].label.toLowerCase()}.`,
        `Remove the type line, or rename the file to ${suggestedEntryFile(meta.type)}.`,
      );
    }
    if (meta.draft && !includeDrafts) return undefined;

    const resource: Resource = {
      kind: "resource",
      type,
      title: meta.title ?? firstHeading(body) ?? titleFromName(name),
      description: meta.description,
      route: routeOf(segments),
      segments,
      path: file,
      dir,
      meta,
      body,
      translation,
      order: meta.order ?? orderOf(name),
      outline: [],
      quizzes: [],
      documents: [],
      attachments: [],
      children: [],
    };
    if (!register(resource)) return undefined;
    routes.set(dir, resource.route);

    const nested: string[] = [];
    collectMaterial(resource, dir, segments, resource.outline, new Set([entryFile, ...rivals]), nested);
    resource.children = scanChildren(dir, nested, segments);
    resource.history = summariseHistory(dir, resource);
    return resource;
  }

  /** Sort a folder's files into lessons, quizzes, PDFs and downloads. */
  function collectMaterial(
    resource: Resource,
    dir: string,
    segments: string[],
    outline: OutlineItem[],
    skip: Set<string>,
    nested?: string[],
  ) {
    const { files, folders } = list(dir);
    const inQuizFolder = /(^|\/)quizzes(\/|$)/i.test(dir.slice(resource.dir.length));
    const items: { order: number; name: string; item: OutlineItem }[] = [];
    const quizzes: { order: number; name: string; page: Page }[] = [];

    for (const name of files) {
      if (skip.has(name) || IGNORED_MARKDOWN.has(name.toLowerCase())) continue;
      const file = path.posix.join(dir, name);

      if (!isMarkdown(name)) {
        const asset = addAsset(file);
        if (asset?.extension === "pdf") addDocument(resource, asset);
        else if (asset && !isImage(asset)) resource.attachments.push(asset);
        continue;
      }

      const page = toPage(file, name, segments, inQuizFolder);
      if (!page || (page.meta.draft && !includeDrafts) || !register(page)) continue;
      const atRoot = dir === resource.dir;
      const order = page.meta.order ?? orderOf(name);
      if (atRoot && name.toLowerCase() === "resources.md") resource.furtherReading = page;
      else if (inQuizFolder || (atRoot && page.kind === "quiz")) quizzes.push({ order, name, page });
      else items.push({ order, name, item: page });
    }

    for (const name of folders) {
      const folder = path.posix.join(dir, name);
      const isMaterial = MATERIAL_FOLDERS.has(name.toLowerCase());
      if (nested && !isMaterial && leadsToResource(folder)) {
        nested.push(name);
        continue;
      }
      const segment = pageSlug(name);
      if (!segment) {
        segmentFor(dir, name);
        continue;
      }
      if (isMaterial) {
        const inner: OutlineItem[] = [];
        collectMaterial(resource, folder, [...segments, segment], inner, new Set());
        inner.forEach((item, index) => items.push({ order: 1000 + index, name, item }));
      } else {
        const translated = translation && readTranslation(translation.root, path.posix.join(folder, "section.md"));
        const section: OutlineSection = {
          kind: "section",
          path: folder,
          title: translated?.meta.title ?? titleFromName(name),
          items: [],
        };
        collectMaterial(resource, folder, [...segments, segment], section.items, new Set());
        if (section.items.length > 0) items.push({ order: orderOf(name), name, item: section });
      }
    }

    resource.quizzes.push(...quizzes.sort(compareOrdered).map(({ page }) => page));
    items.sort(compareOrdered).forEach(({ item }) => outline.push(item));
  }

  const isImage = (asset: Asset) => /^(png|jpe?g|gif|webp|avif|svg)$/.test(asset.extension);

  function toPage(file: string, name: string, parents: string[], inQuizFolder: boolean): Page | undefined {
    const base = name.replace(/\.md$/i, "");
    const slug = pageSlug(base);
    if (!slug) {
      segmentFor(path.posix.dirname(file), name);
      return undefined;
    }
    const { meta, body, translation } = read(file);
    const isQuiz = inQuizFolder || meta.type === "quiz" || /(^|[-_ ])quiz$/i.test(base);
    const segments = [...parents, slug];
    return {
      kind: isQuiz ? "quiz" : "lesson",
      title: meta.title ?? firstHeading(body) ?? titleFromName(base),
      description: meta.description,
      route: routeOf(segments),
      segments,
      path: file,
      meta,
      body,
      translation,
    };
  }

  function addDocument(resource: Resource, asset: Asset) {
    const base = asset.name.replace(/\.pdf$/i, "");
    const segments = [...resource.segments, "pdf", pageSlug(base) || "document"];
    const document = register<Document>({
      kind: "document",
      title: titleFromName(base),
      route: routeOf(segments),
      segments,
      path: asset.path,
      asset,
    });
    if (document) resource.documents.push(document);
  }

  function summariseHistory(dir: string, resource: Resource): History | undefined {
    const files = Object.entries(history).filter(([file]) => file.startsWith(`${dir}/`));
    const override = resource.meta.date;
    if (files.length === 0) {
      return override ? { added: override, updated: override, contributors: [] } : undefined;
    }
    const contributors = new Map(
      files.flatMap(([, item]) => item.contributors).map((person) => [person.login ?? person.name, person]),
    );
    return {
      added: override ?? files.map(([, item]) => item.added).sort()[0]!,
      updated: files.map(([, item]) => item.updated).sort().at(-1)!,
      contributors: [...contributors.values()],
    };
  }

  const root: Category = {
    kind: "category",
    title: "Library",
    route: localise("/explore", language),
    segments: [],
    path: "",
    order: 0,
    children: [],
  };
  const top = list("");
  for (const file of top.files) {
    if (IGNORED_MARKDOWN.has(file.toLowerCase())) continue;
    report("error", file, "This file sits directly in content/, so it will not appear on the site.", "Move it into a category and a resource folder.");
  }
  root.children = scanChildren("", top.folders, []);

  return { language, contentRoot, root, entries, routes, assets, sources, diagnostics };
}

function suggestedEntryFile(type: string): string {
  const id: ResourceTypeId | undefined = parseResourceType(type);
  return id ? resourceTypes[id].entryFiles[0] : "course.md";
}
