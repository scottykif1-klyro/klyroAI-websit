import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Eye, Minus, Users } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/ui";
import { BarChart } from "@/components/admin/analytics/bar-chart";
import { LiveSync } from "@/components/admin/analytics/live-sync";
import { getBreakdowns, getKpis, getSeries, PERIODS, type Kpi, type PeriodKey, type Share } from "@/lib/analytics";
import { localeInfo } from "@/i18n/locales";
import { cn } from "@/lib/utils";

export const metadata = { title: "Statistiques de visites" };
export const dynamic = "force-dynamic";

const VIEWS = {
  jours: { label: "Par jour", caption: "Visiteurs par jour, 30 derniers jours" },
  semaines: { label: "Par semaine", caption: "Visiteurs par semaine, 6 derniers mois" },
  mois: { label: "Par mois", caption: "Visiteurs par mois, 12 derniers mois" },
} as const;
type ViewKey = keyof typeof VIEWS;

const fmt = (v: number) => v.toLocaleString("fr-FR");

const PAGE_NAMES: Record<string, string> = {
  "/": "Accueil", "/a-propos": "À propos", "/services": "Services", "/solutions": "Solutions", "/secteurs": "Secteurs",
  "/realisations": "Réalisations", "/blog": "Blog", "/contact": "Contact", "/confidentialite": "Confidentialité",
};
const DEVICE_NAMES: Record<string, string> = { ordinateur: "Ordinateur", mobile: "Mobile", tablette: "Tablette" };
const countryName = (code: string) => {
  if (code.length !== 2) return "Inconnu";
  try {
    return new Intl.DisplayNames(["fr"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

function Trend({ cur, prev }: { cur: number; prev: number }) {
  if (!prev && !cur) return <span className="inline-flex items-center gap-1 text-xs text-muted"><Minus className="h-3.5 w-3.5" aria-hidden /> aucune visite</span>;
  if (!prev) return <span className="inline-flex items-center gap-1 text-xs font-semibold text-success"><ArrowUpRight className="h-3.5 w-3.5" aria-hidden /> nouveau</span>;
  const pct = Math.round(((cur - prev) / prev) * 100);
  const up = pct >= 0;
  return (
    <span className="block text-xs">
      <span className={cn("inline-flex items-center gap-1 font-semibold whitespace-nowrap", up ? "text-success" : "text-danger")}>
        {up ? <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /> : <ArrowDownRight className="h-3.5 w-3.5" aria-hidden />}
        {up ? "+" : "−"}{Math.abs(pct)} %
      </span>
      <span className="mt-0.5 block text-muted">vs période précédente ({fmt(prev)})</span>
    </span>
  );
}

function KpiCard({ k, highlight }: { k: Kpi; highlight?: boolean }) {
  return (
    <div className={cn("card p-5", highlight && "ring-1 ring-brand-200")}>
      <p className="text-sm font-medium text-muted">{k.label}</p>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="font-display text-3xl font-bold tabular-nums">{fmt(k.visitors)}</span>
        <span className="text-sm text-muted">visiteurs</span>
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><Eye className="h-3.5 w-3.5" aria-hidden /> {fmt(k.views)} pages vues</p>
      <div className="mt-3"><Trend cur={k.visitors} prev={k.prevVisitors} /></div>
    </div>
  );
}

function ShareList({ title, items, name }: { title: string; items: Share[]; name?: (l: string) => string }) {
  const max = Math.max(1, ...items.map((i) => i.visitors));
  return (
    <section className="card p-5">
      <h3 className="font-bold">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Pas encore de données sur cette période.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((i) => (
            <li key={i.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate">{name ? name(i.label) : i.label}</span>
                <span className="shrink-0 tabular-nums"><strong>{fmt(i.visitors)}</strong> <span className="text-muted">· {fmt(i.views)} vues</span></span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-brand-500" style={{ width: `${(i.visitors / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ vue?: string; periode?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const view: ViewKey = sp.vue && sp.vue in VIEWS ? (sp.vue as ViewKey) : "jours";
  const period: PeriodKey = sp.periode && sp.periode in PERIODS ? (sp.periode as PeriodKey) : "30j";
  const [kpis, series, br] = await Promise.all([getKpis(), getSeries(view), getBreakdowns(period)]);
  const q = (patch: Record<string, string>) => `?${new URLSearchParams({ vue: view, periode: period, ...patch })}`;
  const total = series.reduce((s, p) => s + p.visitors, 0);

  return (
    <>
      <AdminHeader
        title="Statistiques de visites"
        description="Mesure d'audience interne, sans cookie ni donnée personnelle. Heure de Kinshasa."
        actions={<LiveSync live={kpis.live} generatedAt={new Date().toISOString()} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard k={kpis.today} highlight />
        {kpis.periods.map((k) => <KpiCard key={k.key} k={k} />)}
      </div>

      <section className="card mt-8 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-bold"><Users className="h-4 w-4 text-brand-500" aria-hidden /> Évolution des visiteurs</h2>
            <p className="text-sm text-muted">{VIEWS[view].caption} · total : {fmt(total)}</p>
          </div>
          <div className="flex rounded-full border border-line bg-surface p-1 text-sm" role="tablist" aria-label="Échelle de temps">
            {(Object.keys(VIEWS) as ViewKey[]).map((v) => (
              <Link key={v} href={q({ vue: v })} role="tab" aria-selected={v === view} scroll={false}
                className={cn("rounded-full px-3.5 py-1.5 font-medium transition", v === view ? "bg-ink text-white" : "text-muted hover:text-ink")}>
                {VIEWS[v].label}
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-6"><BarChart data={series} caption={VIEWS[view].caption} /></div>
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Détail · {PERIODS[period].label}</h2>
        <div className="flex flex-wrap rounded-full border border-line bg-surface p-1 text-sm" role="tablist" aria-label="Période du détail">
          {(Object.keys(PERIODS) as PeriodKey[]).map((p) => (
            <Link key={p} href={q({ periode: p })} role="tab" aria-selected={p === period} scroll={false}
              className={cn("rounded-full px-3.5 py-1.5 font-medium transition", p === period ? "bg-ink text-white" : "text-muted hover:text-ink")}>
              {PERIODS[p].label}
            </Link>
          ))}
        </div>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ShareList title="Pages les plus visitées" items={br.pages} name={(p) => PAGE_NAMES[p] ?? p} />
        <ShareList title="Provenance des visiteurs" items={br.sources} />
        <ShareList title="Appareils" items={br.devices} name={(d) => DEVICE_NAMES[d] ?? d} />
        <ShareList title="Langue du site" items={br.locales} name={(l) => localeInfo(l).french} />
        <ShareList title="Pays" items={br.countries} name={countryName} />
      </div>

      <p className="mt-8 text-xs leading-relaxed text-muted">
        « Visiteurs » : personnes différentes chaque jour (une même personne revenue plusieurs jours est comptée une fois par jour).
        Les robots et l&apos;espace d&apos;administration ne sont pas comptés. Aucun cookie ni adresse IP n&apos;est conservé ; les données de plus de 13 mois sont supprimées.
      </p>
    </>
  );
}
