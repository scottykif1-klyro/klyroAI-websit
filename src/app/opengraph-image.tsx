import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "KlyroIA — L'intelligence au service de vos ambitions";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const [logo, photo] = await Promise.all([
    readFile(join(process.cwd(), "public/brand/klyroia-logo-white.png")),
    readFile(join(process.cwd(), "public/images/og-photo.jpg")),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", color: "white", background: "#060b1f" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${photo.toString("base64")}`} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex", backgroundImage: "linear-gradient(90deg, rgba(6,11,31,0.97) 0%, rgba(6,11,31,0.85) 48%, rgba(6,11,31,0.15) 100%)" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, width: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/png;base64,${logo.toString("base64")}`} alt="" height={84} width={272} />
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
            <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>L&apos;intelligence au service de vos ambitions.</div>
            <div style={{ marginTop: 24, fontSize: 26, color: "#7cd3ff" }}>Agents IA · Automatisation · Solutions numériques — Kinshasa, RDC</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
