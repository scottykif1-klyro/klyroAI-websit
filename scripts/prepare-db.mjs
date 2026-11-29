// Exécuté avant chaque build : applique les migrations et les contenus initiaux
// si une base est configurée (DATABASE_URL). Sans base, le build continue.
import "dotenv/config";
import { execSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.log("ℹ DATABASE_URL absent : préparation de la base ignorée.");
} else {
  execSync("npm run db:setup", { stdio: "inherit" });
}
