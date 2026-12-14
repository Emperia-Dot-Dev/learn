"use client";

import { FileText } from "lucide-react";
import { useSyncExternalStore } from "react";

const query = "(min-width: 48rem)";

function subscribe(notify: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

/** Phones either refuse to show a PDF in a page or only show its first page. */
const canEmbed = () => navigator.pdfViewerEnabled !== false && window.matchMedia(query).matches;

/** The browser's own PDF viewer where it works well, a clear way out where it does not. */
export function PdfViewer({ url, title }: { url: string; title: string }) {
  const embed = useSyncExternalStore(subscribe, canEmbed, () => undefined);

  if (embed === false) {
    return (
      <div className="flex items-start gap-4 border border-line bg-raised p-6">
        <FileText className="size-6 shrink-0 text-accent" aria-hidden="true" />
        <p className="text-soft">
          This browser does not show PDFs inside a page. Open the document in its own tab, or download it to read it later.
        </p>
      </div>
    );
  }
  return (
    <div className="h-[80vh] min-h-120 border border-line bg-sunken">
      {/* Fit the width and leave the thumbnails closed, where the browser understands it. */}
      {embed && <iframe src={`${url}#navpanes=0&view=FitH`} title={title} loading="lazy" className="size-full" />}
    </div>
  );
}
