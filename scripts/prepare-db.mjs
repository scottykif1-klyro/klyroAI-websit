// Exécuté avant chaque build : applique les migrations et les contenus initiaux.
// - Sans base configurée, le build continue (aucune connexion n'est ouverte au build).
// - Sur Vercel, uniquement pour les déploiements de production : un déploiement de
//   prévisualisation ne modifie jamais la base de production (MIGRATE_ON_PREVIEW=1 pour forcer).
import "dotenv/config";
import { execSync } from "node:child_process";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
const vercelEnv = process.env.VERCEL_ENV; // production | preview | development | undefined (hors Vercel)

if (!url) {
  console.log("ℹ DATABASE_URL absent : préparation de la base ignorée.");
} else if (vercelEnv && vercelEnv !== "production" && process.env.MIGRATE_ON_PREVIEW !== "1") {
  console.log(`ℹ Déploiement « ${vercelEnv} » : préparation de la base ignorée (production uniquement).`);
} else {
  execSync("npm run db:setup", { stdio: "inherit" });
  // Traductions de toutes les langues (textes manquants uniquement) : jamais bloquant.
  try {
    execSync("npm run i18n:generate", { stdio: "inherit" });
  } catch (err) {
    console.warn("! Génération des traductions non terminée :", err instanceof Error ? err.message : err);
  }
}
