// Génère les déclinaisons du logo à partir du fichier source officiel.
import sharp from "sharp";
const SRC = "scripts/assets/klyroia-logo-source.webp";
const OUT = "public/brand";

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;

function process(mode) {
  const buf = Buffer.from(data);
  for (let i = 0; i < buf.length; i += 4) {
    const r = buf[i], g = buf[i + 1], b = buf[i + 2];
    // Distance au blanc -> opacité (détourage doux, anti-aliasing conservé)
    const minc = Math.min(r, g, b);
    const alpha = Math.max(0, Math.min(255, Math.round(((255 - minc) / (255 - 200)) * 255)));
    const a = minc > 246 ? 0 : alpha;
    // Dé-mélange du fond blanc pour retrouver la couleur d'origine
    const f = a / 255 || 1;
    let nr = Math.round((r - 255 * (1 - f)) / f), ng = Math.round((g - 255 * (1 - f)) / f), nb = Math.round((b - 255 * (1 - f)) / f);
    nr = Math.max(0, Math.min(255, nr)); ng = Math.max(0, Math.min(255, ng)); nb = Math.max(0, Math.min(255, nb));
    const isInk = nb - nr < 60; // pixels bleu nuit / gris (texte « Klyro »)
    if (mode === "light" && isInk && ((i / 4) % W) >= 580) { nr = 255; ng = 255; nb = 255; }
    buf[i] = nr; buf[i + 1] = ng; buf[i + 2] = nb; buf[i + 3] = a;
  }
  return sharp(buf, { raw: { width: W, height: H, channels: 4 } });
}

// Zones utiles (mesurées sur la source 1536x1463)
const full = { left: 95, top: 500, width: 1345, height: 415 };
const mark = { left: 95, top: 500, width: 460, height: 415 };

for (const mode of ["dark", "light"]) {
  const suffix = mode === "light" ? "-white" : "";
  await (await process(mode)).extract(full).resize({ height: 160 }).png({ compressionLevel: 9 }).toFile(`${OUT}/klyroia-logo${suffix}.png`);
}
await (await process("dark")).extract(mark).resize({ width: 512, height: 512, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(`${OUT}/klyroia-mark.png`);
// Icône d'application (fond blanc) et image sociale
await (await process("dark")).extract(mark).resize({ width: 400, height: 400, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .extend({ top: 56, bottom: 56, left: 56, right: 56, background: { r: 255, g: 255, b: 255, alpha: 1 } }).flatten({ background: "#ffffff" }).png().toFile(`src/app/apple-icon.png`);
console.log("✓ logos générés");
