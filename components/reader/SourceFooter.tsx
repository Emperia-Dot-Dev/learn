import { Pencil } from "lucide-react";
import { formatDate } from "@/lib/format";
import { github } from "@/lib/site";
import type { Entry, Resource } from "@/lib/content/types";

/** Who made this page, under which terms, and how to improve it. */
export function SourceFooter({ resource, entry }: { resource: Resource; entry: Entry }) {
  const source = `content/${entry.path}`;
  const isText = entry.kind !== "document";
  const contributors = resource.history?.contributors ?? [];
  return (
    <footer className="mt-16 border-t border-line pt-6 text-[0.9375rem] leading-relaxed text-faint">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        {isText && (
          <a href={github.edit(source)} className="link inline-flex min-h-11 items-center gap-2">
            <Pencil className="size-4" aria-hidden="true" /> Suggest an edit
          </a>
        )}
        <a href={github.blob(source)} className="link inline-flex min-h-11 items-center">
          View source on GitHub
        </a>
      </div>
      <p className="mt-2">
        {resource.meta.license ? `Licence: ${resource.meta.license}.` : "No licence is stated for this resource."}{" "}
        {resource.meta.source && (
          <>
            First published at{" "}
            <a href={resource.meta.source} rel="noopener noreferrer" className="link">
              {new URL(resource.meta.source).hostname}
            </a>
            .{" "}
          </>
        )}
        {resource.history && `Last updated ${formatDate(resource.history.updated)}.`}
      </p>
      {contributors.length > 0 && (
        <p className="mt-1">
          Contributors:{" "}
          {contributors.map((person, index) => (
            <span key={person.login ?? person.name}>
              {index > 0 && ", "}
              {person.login ? (
                <a href={`https://github.com/${person.login}`} className="link">
                  {person.name}
                </a>
              ) : (
                person.name
              )}
            </span>
          ))}
        </p>
      )}
    </footer>
  );
}
