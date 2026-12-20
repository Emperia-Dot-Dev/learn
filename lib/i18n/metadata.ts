import type { Metadata } from "next";
import { languageCodes, localise, type Language } from "./languages";

/** Canonical address of a page, and where its versions in other languages are. */
export function alternates(language: Language, path: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: localise(path, language),
    languages: {
      ...Object.fromEntries(languageCodes.map((code) => [code, localise(path, code)])),
      "x-default": path,
    },
  };
}
