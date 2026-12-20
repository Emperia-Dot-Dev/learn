import { RIGHT_TO_LEFT_COPY } from "@/lib/i18n/google";

/**
 * Runs while the page is parsed, so the right theme is there for the first
 * paint. On Google's translated copy it also sets the direction of languages
 * written from right to left, which Google leaves out.
 */
const script = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem("theme")}catch(e){}
if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
d.dataset.theme=t;
if(new RegExp(${JSON.stringify(RIGHT_TO_LEFT_COPY)}).test(location.href))d.dir="rtl"})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
