import { sql } from "drizzle-orm";
import { db } from "@/db";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Diagnostic de déploiement : indique si chaque service est configuré et si la base répond.
 * Ne renvoie jamais de valeur secrète. Le public ne voit que l'état général (ok) ;
 * le détail des services configurés est réservé aux administrateurs connectés.
 */
export async function GET() {
  const secret = process.env.AUTH_SECRET ?? "";
  const checks = {
    database: false,
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    authSecret: secret.length >= 32,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? null,
    aiAssistant: Boolean(process.env.ANTHROPIC_API_KEY),
    email: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD),
    region: process.env.VERCEL_REGION ?? null,
  };
  try {
    await db.execute(sql`select 1`);
    checks.database = true;
  } catch (err) {
    console.error("[health] base de données injoignable", err instanceof Error ? err.message : err);
  }
  const ok = checks.database && checks.authSecret;
  const user = await getCurrentUser().catch(() => null);
  const body = user?.role === "ADMIN" ? { ok, checks } : { ok };
  return Response.json(body, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
