import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "KlyroIA — L'intelligence au service de vos ambitions";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const logo = await readFile(join(process.cwd(), "public/brand/klyroia-logo-white.png"));
  const src = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #060b1f 0%, #0c1433 55%, #18339b 100%)",
          color: "white",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" height={96} width={311} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 62, fontWeight: 800, lineHeight: 1.1, letterSpacing: -1.5, maxWidth: 980 }}>
            Nous transformons les entreprises grâce à l&apos;intelligence artificielle.
          </div>
          <div style={{ marginTop: 28, fontSize: 28, color: "#3db8f8" }}>Agents IA · Automatisation · Solutions numériques — Kinshasa, RDC</div>
        </div>
      </div>
    ),
    size,
  );
}
