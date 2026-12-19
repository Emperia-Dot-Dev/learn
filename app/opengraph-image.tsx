import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { MARK } from "@/components/brand/logo-paths";
import { site } from "@/lib/site";

export const alt = `${site.fullName}. ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const bodoni = await readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "assets", "BodoniModa-SemiBold.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#f5f6f0",
          color: "#121010",
          fontFamily: "Bodoni",
        }}
      >
        <svg width="106" height="128" viewBox={MARK.viewBox}>
          <path d={MARK.stroke} fill="#121010" />
          <path d={MARK.node} fill="#761218" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 118, lineHeight: 1, letterSpacing: "-0.02em" }}>
          <span>Learn anything.</span>
          <span>Share everything.</span>
        </div>
        <div style={{ display: "flex", fontSize: 34, color: "#4f4d55" }}>{new URL(site.url).hostname}</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Bodoni", data: bodoni, weight: 600 }] },
  );
}
