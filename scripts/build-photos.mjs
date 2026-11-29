// Génère les déclinaisons optimisées de la photo officielle (accueil, portrait, partage social).
import sharp from "sharp";
const SRC = "scripts/assets/klyroia-hero-source.png";
await sharp(SRC).webp({ quality: 82 }).toFile("public/images/klyroia-hero.webp");
await sharp(SRC).extract({ left: 700, top: 0, width: 560, height: 700 }).resize(560, 700).webp({ quality: 85 }).toFile("public/images/scotty-kif.webp");
await sharp(SRC).resize(1200, 630, { fit: "cover", position: "right" }).jpeg({ quality: 80 }).toFile("public/images/og-photo.jpg");
console.log("✓ photos générées");
