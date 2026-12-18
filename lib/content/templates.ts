import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { resourceTypeIds, resourceTypes, type ResourceTypeId } from "./resource-types";

export interface Template {
  type: ResourceTypeId;
  label: string;
  description: string;
  entryFile: string;
  /** Starting text of the entry file. */
  source: string;
  /** The other files in the template folder, as paths. */
  companions: string[];
}

/** The starter files in templates/, one folder per resource type. */
export function readTemplates(root: string): Template[] {
  return resourceTypeIds.flatMap((type) => {
    const folder = path.join(root, "templates", type);
    const { label, description, entryFiles } = resourceTypes[type];
    const file = path.join(folder, entryFiles[0]);
    if (!existsSync(file)) return [];
    const companions = readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((item) => item.isFile())
      .map((item) => path.relative(folder, path.join(item.parentPath, item.name)).split(path.sep).join("/"))
      .filter((name) => name !== entryFiles[0])
      .sort();
    return [{ type, label, description, entryFile: entryFiles[0], source: readFileSync(file, "utf8"), companions }];
  });
}
