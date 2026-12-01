import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/** Fuseau de référence des statistiques : Kinshasa. */
const TZ = "Africa/Kinshasa";

export const PERIODS = {
  "7j": { label: "7 derniers jours", days: 7 },
  "30j": { label: "30 derniers jours", days: 30 },
  "6m": { label: "6 derniers mois", days: 182 },
  "12m": { label: "12 derniers mois", days: 365 },
} as const;
export type PeriodKey = keyof typeof PERIODS;

type Row = Record<string, unknown>;
const n = (v: unknown) => Number(v ?? 0);

async function rows<T extends Row>(q: ReturnType<typeof sql>): Promise<T[]> {
  const res = await db.execute(q);
  return res as unknown as T[];
}

/** Début du jour local (Kinshasa) il y a `daysAgo` jours, en horodatage absolu. */
const dayStart = (daysAgo: number) => sql`((date_trunc('day', now() at time zone ${TZ}) - make_interval(days => ${daysAgo})) at time zone ${TZ})`;

/** Visiteurs (uniques par jour) et pages vues sur une fenêtre [début, fin). */
async function totals(fromDaysAgo: number, toDaysAgo: number) {
  const [r] = await rows<{ visitors: number; views: number }>(sql`
    select count(distinct visitor) as visitors, count(*) as views
    from page_views
    where created_at >= ${dayStart(fromDaysAgo)} and created_at < ${toDaysAgo === 0 ? sql`now() + interval '1 minute'` : dayStart(toDaysAgo)}`);
  return { visitors: n(r?.visitors), views: n(r?.views) };
}

export type Kpi = { key: string; label: string; visitors: number; views: number; prevVisitors: number };

export async function getKpis(): Promise<{ live: number; today: Kpi; periods: Kpi[] }> {
  const [liveRow] = await rows<{ c: number }>(sql`select count(distinct visitor) as c from page_views where created_at > now() - interval '5 minutes'`);
  const todayNow = await totals(0, 0);
  // Comparaison équitable : hier, à la même heure.
  const [y] = await rows<{ visitors: number }>(sql`
    select count(distinct visitor) as visitors from page_views
    where created_at >= ${dayStart(1)} and created_at < now() - interval '1 day'`);
  const periods: Kpi[] = [];
  for (const [key, p] of Object.entries(PERIODS)) {
    // Période courante : les N derniers jours, aujourd'hui inclus ; période précédente de même durée.
    const cur = await totals(p.days - 1, 0);
    const prev = await totals(2 * p.days - 1, p.days - 1);
    periods.push({ key, label: p.label, visitors: cur.visitors, views: cur.views, prevVisitors: prev.visitors });
  }
  return {
    live: n(liveRow?.c),
    today: { key: "jour", label: "Aujourd'hui", ...todayNow, prevVisitors: n(y?.visitors) },
    periods,
  };
}

export type Point = { key: string; label: string; visitors: number; views: number };

/** Série temporelle : par jour (30 j), par semaine (26 semaines) ou par mois (12 mois). */
export async function getSeries(view: "jours" | "semaines" | "mois"): Promise<Point[]> {
  const unit = view === "jours" ? "day" : view === "semaines" ? "week" : "month";
  const count = view === "jours" ? 30 : view === "semaines" ? 26 : 12;
  const res = await rows<{ bucket: string; visitors: number; views: number }>(sql`
    with buckets as (
      select generate_series(
        date_trunc(${unit}, now() at time zone ${TZ}) - (${count - 1} * ${sql.raw(`interval '1 ${unit}'`)}),
        date_trunc(${unit}, now() at time zone ${TZ}),
        ${sql.raw(`interval '1 ${unit}'`)}
      ) as b
    )
    select to_char(b, 'YYYY-MM-DD') as bucket,
      (select count(distinct visitor) from page_views pv where date_trunc(${unit}, pv.created_at at time zone ${TZ}) = b) as visitors,
      (select count(*) from page_views pv where date_trunc(${unit}, pv.created_at at time zone ${TZ}) = b) as views
    from buckets order by b`);
  const fmt =
    view === "mois"
      ? new Intl.DateTimeFormat("fr-FR", { month: "short", year: "2-digit", timeZone: "UTC" })
      : new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
  return res.map((r) => {
    const d = new Date(`${r.bucket}T00:00:00Z`);
    const label = view === "semaines" ? `sem. du ${fmt.format(d)}` : fmt.format(d);
    return { key: r.bucket, label, visitors: n(r.visitors), views: n(r.views) };
  });
}

export type Share = { label: string; visitors: number; views: number };

/** Répartitions sur une période : pages, sources, appareils, langues, pays. */
export async function getBreakdowns(period: PeriodKey) {
  const from = dayStart(PERIODS[period].days - 1);
  const by = async (col: string, limit = 8) =>
    (
      await rows<{ label: string; visitors: number; views: number }>(sql`
        select ${sql.raw(col)} as label, count(distinct visitor) as visitors, count(*) as views
        from page_views where created_at >= ${from}
        group by 1 order by 2 desc, 3 desc limit ${limit}`)
    ).map((r) => ({ label: String(r.label ?? ""), visitors: n(r.visitors), views: n(r.views) }));
  const [pages, sources, devices, locales, countries] = await Promise.all([
    by("path", 10),
    by("case when referrer = '' then 'Accès direct' else referrer end", 8),
    by("device", 3),
    by("locale", 8),
    by("case when country = '' then '—' else country end", 8),
  ]);
  return { pages, sources, devices, locales, countries };
}
