import { site } from "../site";

/** Languages Google Translate offers besides the ones we prepare ourselves. */
const codes =
  "af sq am hy az eu be bn bs bg ca ceb zh-CN zh-TW co hr cs da nl eo et fil fi fy gl ka el gu ht ha haw iw hi hmn hu is ig id ga it ja jv kn kk km rw ko ku ky lo lv lt lb mk mg ms ml mt mi mr mn my ne no ny or ps fa pl pt pa ro ru sm gd sr st sn sd si sk sl so su sw sv tg ta tt te th tr tk uk ur ug uz vi cy xh yi yo zu".split(" ");

/** Google still uses the old code for Hebrew. */
const standardCode = (code: string) => (code === "iw" ? "he" : code);

/** Every other language, named in the reader's own language. */
export function otherLanguages(locale: string): { code: string; name: string }[] {
  const names = new Intl.DisplayNames([locale, "en"], { type: "language" });
  return codes
    .map((code) => ({ code, name: names.of(standardCode(code)) ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}

/** Matches the address of a translated copy in a language written from right to left. Google does not set the direction. */
export const RIGHT_TO_LEFT_COPY = String.raw`^https://[^/]+\.translate\.goog/.*[?&]_x_tr_tl=(ar|fa|iw|he|ur|ps|sd|ug|yi)(&|#|$)`;

/** Address of Google's translated copy of a page: dots become dashes in the host name. */
export function googleTranslateUrl(englishPath: string, code: string): string {
  const host = new URL(site.url).hostname.replace(/-/g, "--").replace(/\./g, "-");
  return `https://${host}.translate.goog${englishPath}?_x_tr_sl=en&_x_tr_tl=${code}&_x_tr_hl=${code}`;
}
