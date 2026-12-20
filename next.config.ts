import type { NextConfig } from "next";
import { translatedLanguages } from "./lib/i18n/languages";

const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Pages are static, so there is no per-request nonce and inline scripts have to
 * be allowed for Next.js itself. Contributed Markdown cannot add any: it is
 * sanitised at build time (lib/markdown/to-hast.ts).
 */
const pagePolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  `connect-src 'self'${isDevelopment ? " ws:" : ""}`,
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: pagePolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The site has one root layout for English and one for translations, so no
  // layout could hold a shared 404 page (app/global-not-found.tsx).
  experimental: { globalNotFound: true },
  images: { formats: ["image/avif", "image/webp"] },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Contributed files. An SVG opened on its own must not be able to run scripts.
        source: "/files/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; frame-ancestors 'self'; sandbox" },
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
        ],
      },
      {
        // Browsers refuse to open their PDF viewer in a sandboxed response.
        source: "/files/:path*.pdf",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }],
      },
      { source: "/:language*/quiz-key/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },

  async redirects() {
    const language = `:language(${translatedLanguages.join("|")})`;
    return [
      { source: "/learn", destination: "/explore", permanent: true },
      { source: `/${language}/learn`, destination: "/:language/explore", permanent: true },
      // English has no prefix, but people will try one.
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
