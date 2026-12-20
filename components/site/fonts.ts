import { Bodoni_Moda, Geist, Geist_Mono, IBM_Plex_Sans_Arabic, Noto_Naskh_Arabic } from "next/font/google";

const geist = Geist({ variable: "--font-geist", subsets: ["latin", "latin-ext"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin", "latin-ext"], axes: ["opsz"] });

// Only downloaded when a page contains Arabic letters.
const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  preload: false,
});
const arabicDisplay = Noto_Naskh_Arabic({ variable: "--font-arabic-display", subsets: ["arabic"], preload: false });

export const fontVariables = [geist, geistMono, bodoni, arabic, arabicDisplay].map((font) => font.variable).join(" ");
