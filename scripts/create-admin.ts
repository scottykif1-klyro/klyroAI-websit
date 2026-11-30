/** Crée ou réinitialise un compte administrateur : npm run admin:create -- email motdepasse "Nom" */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";

async function main() {
  const [email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD, name = process.env.ADMIN_NAME || "Administrateur"] =
    process.argv.slice(2);
  if (!email || !password || password.length < 12) {
    throw new Error("Usage : npm run admin:create -- <email> <mot-de-passe (12 caractères min.)> [nom]");
  }
  const client = postgres((process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)!, { max: 1 });
  const db = drizzle(client, { schema });
  const passwordHash = await bcrypt.hash(password, 12);
  await db
    .insert(schema.users)
    .values({ email: email.toLowerCase(), name, passwordHash, role: "ADMIN" })
    .onConflictDoUpdate({ target: schema.users.email, set: { passwordHash, role: "ADMIN", active: true } });
  await client.end();
  console.log(`✓ Administrateur prêt : ${email}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
