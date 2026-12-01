/**
 * Initialise la base avec les contenus officiels de KlyroIA.
 * Idempotent : les contenus déjà présents (et éventuellement modifiés depuis
 * l'administration) ne sont jamais écrasés.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import { DEFAULT_POSTS, DEFAULT_SECTORS, DEFAULT_SERVICES, DEFAULT_SETTINGS } from "../src/content/defaults";

async function main() {
  const client = postgres((process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)!, { max: 1 });
  const db = drizzle(client, { schema });

  await db
    .insert(schema.settings)
    .values(Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value })))
    .onConflictDoNothing();

  await db
    .insert(schema.services)
    .values(DEFAULT_SERVICES.map((s, i) => ({ ...s, position: i + 1, published: true })))
    .onConflictDoNothing();

  await db
    .insert(schema.sectors)
    .values(DEFAULT_SECTORS.map((s, i) => ({ ...s, position: i + 1, published: true })))
    .onConflictDoNothing();

  await db
    .insert(schema.posts)
    .values(DEFAULT_POSTS.map((p) => ({ ...p, published: true, publishedAt: new Date("2026-01-13T09:00:00+01:00") })))
    .onConflictDoNothing();

  const existing = await db.select({ id: schema.users.id }).from(schema.users).limit(1);
  if (existing.length === 0) {
    // Compte administrateur officiel : adresse de la société.
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "support@klyroia.com";
    const { ADMIN_PASSWORD, ADMIN_NAME } = process.env;
    if (ADMIN_PASSWORD && ADMIN_PASSWORD.length >= 12) {
      await db.insert(schema.users).values({
        email: ADMIN_EMAIL.toLowerCase(),
        name: ADMIN_NAME || "Administrateur",
        passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
        role: "ADMIN",
      });
      console.log(`✓ Compte administrateur créé : ${ADMIN_EMAIL}`);
    } else {
      console.warn("! Aucun administrateur créé : définissez ADMIN_PASSWORD (12 caractères min.).");
    }
  }

  // Réinitialisation de secours (sans e-mail) : variable temporaire ADMIN_RESET_PASSWORD.
  // Le compte (créé s'il n'existe pas) prend ce mot de passe à chaque déploiement de production
  // tant que la variable existe : la supprimer de Vercel une fois connecté.
  const RESET = process.env.ADMIN_RESET_PASSWORD;
  if (RESET) {
    const email = (process.env.ADMIN_EMAIL || "support@klyroia.com").trim().toLowerCase();
    if (RESET.length < 12) {
      console.warn("! ADMIN_RESET_PASSWORD ignoré : 12 caractères minimum.");
    } else {
      const now = new Date();
      await db
        .insert(schema.users)
        .values({ email, name: process.env.ADMIN_NAME || "Administrateur", passwordHash: await bcrypt.hash(RESET, 12), role: "ADMIN", passwordChangedAt: now })
        .onConflictDoUpdate({
          target: schema.users.email,
          set: { passwordHash: await bcrypt.hash(RESET, 12), role: "ADMIN", active: true, passwordChangedAt: now },
        });
      console.log(`✓ Réinitialisation de secours : mot de passe mis à jour pour ${email}. Supprimez maintenant ADMIN_RESET_PASSWORD dans Vercel.`);
    }
  }

  await client.end();
  console.log("✓ Contenus initiaux en place");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
