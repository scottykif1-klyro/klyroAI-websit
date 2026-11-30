import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pgClient?: ReturnType<typeof postgres> };

function createClient() {
  const url = process.env.DATABASE_URL;
  // La connexion n'est ouverte qu'à la première requête : le build fonctionne sans base.
  if (!url) console.warn("[db] DATABASE_URL n'est pas défini : les requêtes échoueront.");
  // prepare: false est requis avec le pooler Neon (PgBouncer, mode transaction).
  return postgres(url || "postgres://localhost:5432/klyroia", {
    max: Number(process.env.DATABASE_POOL_MAX || 5),
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 15,
  });
}

const client = globalForDb.pgClient ?? createClient();
if (process.env.NODE_ENV !== "production") globalForDb.pgClient = client;

export const db = drizzle(client, { schema });
export { schema };
