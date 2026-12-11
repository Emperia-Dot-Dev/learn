import { copyFileSync, mkdirSync, rmSync, statSync, utimesSync } from "node:fs";
import path from "node:path";
import { FILES_PREFIX } from "./assets";
import type { Library } from "./discover";

/**
 * Copy PDFs, images and downloads to `public/files` so they are served as plain
 * static files. Unchanged files are skipped. With `clean`, files whose source is
 * gone are removed too.
 */
export function publishAssets(library: Library, publicDir: string, { clean = false } = {}): number {
  const target = path.join(publicDir, FILES_PREFIX);
  if (clean) rmSync(target, { recursive: true, force: true });

  let copied = 0;
  for (const asset of library.assets.values()) {
    const source = path.join(library.contentRoot, asset.path);
    // Asset URLs are built from slugs, so this cannot leave `target`.
    const destination = path.join(publicDir, ...asset.url.split("/").map(decodeURIComponent));
    const { mtime, size } = statSync(source);
    const existing = statSync(destination, { throwIfNoEntry: false });
    if (existing?.size === size && existing.mtimeMs === mtime.getTime()) continue;
    mkdirSync(path.dirname(destination), { recursive: true });
    copyFileSync(source, destination);
    utimesSync(destination, mtime, mtime);
    copied += 1;
  }
  return copied;
}
