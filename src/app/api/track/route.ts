import { createHash } from "node:crypto";
import { lt } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { isLocale } from "@/i18n/locales";
import { rateLimit } from "@/lib/rate-limit";
import { getClientInfo } from "@/lib/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|headless|python|curl|wget|httpclient|monitor|uptime/i;

const Body = z.object({
  path: z.string().max(300).startsWith("/"),
  locale: z.string().max(10).optional(),
  referrer: z.string().max(500).optional(),
});

function device(ua: string) {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablette";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "ordinateur";
}

/**
 * Mesure d'audience sans cookie : enregistre une page vue.
 * L'empreinte du visiteur combine l'adresse IP, le navigateur et la date du jour avec un secret :
 * elle change chaque jour et ne permet pas de retrouver la personne ; l'adresse IP n'est pas conservée.
 */
export async function POST(req: Request) {
  const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  try {
    const { ip, userAgent } = await getClientInfo();
    if (!userAgent || BOT.test(userAgent)) return done();
    if (!rateLimit(`track:${ip}`, 120, 10 * 60 * 1000).ok) return done();
    const parsed = Body.safeParse(JSON.parse((await req.text()) || "{}"));
    if (!parsed.success) return done();
    const path = parsed.data.path.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
    if (/^\/(admin|api|_next)(\/|$)/.test(path)) return done();

    const day = new Intl.DateTimeFormat("fr-CA", { timeZone: "Africa/Kinshasa" }).format(new Date());
    const visitor = createHash("sha256").update(`${process.env.AUTH_SECRET ?? ""}|${day}|${ip}|${userAgent}`).digest("hex").slice(0, 20);

    let referrer = "";
    try {
      const r = parsed.data.referrer ? new URL(parsed.data.referrer) : null;
      const own = new URL(req.url).host.replace(/^www\./, "");
      if (r && /^https?:$/.test(r.protocol) && r.host.replace(/^www\./, "") !== own) referrer = r.host.replace(/^www\./, "").slice(0, 120);
    } catch {
      referrer = "";
    }

    await db.insert(schema.pageViews).values({
      path: path.slice(0, 200),
      locale: isLocale(parsed.data.locale) ? parsed.data.locale : "fr",
      visitor,
      referrer,
      device: device(userAgent),
      country: (req.headers.get("x-vercel-ip-country") || "").slice(0, 2).toUpperCase(),
    });
    // Conservation limitée : environ 13 mois.
    if (Math.random() < 0.01) await db.delete(schema.pageViews).where(lt(schema.pageViews.createdAt, new Date(Date.now() - 400 * 864e5)));
  } catch (err) {
    console.error("[track] page vue non enregistrée", err instanceof Error ? err.message : err);
  }
  return done();
}
