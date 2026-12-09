import { closeSync, openSync, readSync } from "node:fs";
import path from "node:path";
import { slugify } from "./slug";
import type { Asset } from "./types";

/** URL prefix and `public/` folder that published files are copied to. */
export const FILES_PREFIX = "files";

export const imageExtensions = new Set(["png", "jpg", "jpeg", "gif", "webp", "avif", "svg"]);

/** Source and data files offered as downloads. Archives and executables cannot be reviewed in a PR. */
const downloadExtensions = new Set(
  "csv tsv json txt ipynb tex bib py js ts c h cpp hpp java kt go rs rb php sh sql yml yaml toml xml r jl m".split(" "),
);

export function extensionOf(fileName: string): string {
  return path.posix.extname(fileName).slice(1).toLowerCase();
}

export function isPublishable(fileName: string): boolean {
  const extension = extensionOf(fileName);
  return extension === "pdf" || imageExtensions.has(extension) || downloadExtensions.has(extension);
}

export const publishableSummary = `PDF, images (${[...imageExtensions].join(", ")}) and source or data files (${[...downloadExtensions].slice(0, 8).join(", ")}...)`;

/** Build the public record for a file. The URL only ever contains slugged segments. */
export function toAsset(filePath: string, size: number): Asset {
  const name = path.posix.basename(filePath);
  const extension = extensionOf(name);
  const folder = path.posix.dirname(filePath).split("/").map(slugify);
  const base = slugify(name.slice(0, name.length - extension.length - 1)) || "file";
  const url = `/${[FILES_PREFIX, ...folder, `${base}.${extension}`].map(encodeURIComponent).join("/")}`;
  return { path: filePath, name, extension, url, size };
}

const SIGNATURES: Record<string, (head: Buffer) => boolean> = {
  pdf: (head) => head.subarray(0, 1024).includes("%PDF-"),
  png: (head) => head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  jpg: (head) => head[0] === 0xff && head[1] === 0xd8,
  jpeg: (head) => head[0] === 0xff && head[1] === 0xd8,
  gif: (head) => head.subarray(0, 4).toString("latin1") === "GIF8",
  webp: (head) => head.subarray(8, 12).toString("latin1") === "WEBP",
  avif: (head) => head.subarray(4, 12).toString("latin1").startsWith("ftyp"),
  svg: (head) => /<svg[\s>]/i.test(head.toString("utf8")) || head.toString("utf8").trimStart().startsWith("<?xml"),
};

/** Whether the file's bytes match its extension; catches renamed or truncated uploads. */
export function hasValidSignature(absolutePath: string, extension: string): boolean {
  const check = SIGNATURES[extension];
  if (!check) return true;
  const head = Buffer.alloc(2048);
  const descriptor = openSync(absolutePath, "r");
  try {
    const length = readSync(descriptor, head, 0, head.length, 0);
    return check(head.subarray(0, length));
  } finally {
    closeSync(descriptor);
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}
