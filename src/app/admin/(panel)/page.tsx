import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { ArrowRight, BarChart3, Briefcase, FileText, Inbox, Layers, MailWarning, Wrench } from "lucide-react";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { isMailConfigured } from "@/lib/mail";
import { AdminHeader, Badge, Notice, STATUS_LABELS } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";
import { getKpis } from "@/lib/analytics";

export const metadata = { title: "Tableau de bord" };

async function countOf(table: typeof schema.services | typeof schema.products | typeof schema.projects | typeof schema.posts) {
  const [r] = await db.select({ value: count() }).from(table);
  return r.value;
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const user = await requireUser();
  const { erreur } = await searchParams;
  const [[{ value: newReq }], latest, services, products, projects, posts] = await Promise.all([
    db.select({ value: count() }).from(schema.contactRequests).where(eq(schema.contactRequests.status, "NEW")),
    db.select().from(schema.contactRequests).orderBy(desc(schema.contactRequests.createdAt)).limit(5),
    countOf(schema.services),
    countOf(schema.products),
    countOf(schema.projects),
    countOf(schema.posts),
  ]);
  const visits = await getKpis().catch(() => null);
  const tiles = [
    { href: "/admin/demandes", label: "Nouvelles demandes", value: newReq, icon: Inbox },
    { href: "/admin/contenus/services", label: "Services", value: services, icon: Wrench },
    { href: "/admin/contenus/solutions", label: "Solutions", value: products, icon: Layers },
    { href: "/admin/contenus/realisations", label: "Réalisations", value: projects, icon: Briefcase },
    { href: "/admin/contenus/blog", label: "Articles", value: posts, icon: FileText },
  ];
  return (
    <>
      <AdminHeader title={`Bonjour ${user.name.split(" ")[0]}`} description="Vue d'ensemble du site KlyroIA." />
      {erreur === "permission" && <Notice tone="danger">Cette section est réservée aux administrateurs.</Notice>}
      {!isMailConfigured() && (
        <p className="mb-6 flex gap-2 rounded-xl border border-warning/30 bg-warning/5 p-4 text-sm text-[#b54708]">
          <MailWarning className="h-5 w-5 shrink-0" aria-hidden />
          L&apos;envoi d&apos;e-mails (SMTP) n&apos;est pas configuré : les demandes de contact sont enregistrées ici mais ne sont pas transmises par e-mail.
        </p>
      )}
      {visits && (
        <Link href="/admin/statistiques" className="card mb-6 flex flex-wrap items-center gap-x-8 gap-y-3 p-5 transition hover:border-brand-200">
          <span className="flex items-center gap-2 font-bold"><BarChart3 className="h-5 w-5 text-brand-500" aria-hidden /> Visites du site</span>
          {[visits.today, ...visits.periods.slice(0, 2)].map((k) => (
            <span key={k.key} className="text-sm text-muted">
              {k.label} : <strong className="font-display text-lg text-ink tabular-nums">{k.visitors.toLocaleString("fr-FR")}</strong> visiteurs
            </span>
          ))}
          <span className="ml-auto flex items-center gap-1 text-sm font-semibold text-brand-600">Statistiques détaillées <ArrowRight className="h-4 w-4" aria-hidden /></span>
        </Link>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} className="card p-5 transition hover:border-brand-200">
            <t.icon className="h-5 w-5 text-brand-500" aria-hidden />
            <p className="mt-4 font-display text-3xl font-bold">{t.value}</p>
            <p className="text-sm text-muted">{t.label}</p>
          </Link>
        ))}
      </div>
      <section className="card mt-8">
        <div className="flex items-center justify-between border-b border-line p-5">
          <h2 className="font-bold">Dernières demandes de contact</h2>
          <Link href="/admin/demandes" className="flex items-center gap-1 text-sm font-semibold text-brand-600">Tout voir <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        {latest.length === 0 ? (
          <p className="p-6 text-sm text-muted">Aucune demande reçue pour le moment.</p>
        ) : (
          <ul className="divide-y divide-line">
            {latest.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/demandes/${r.id}`} className="flex flex-col gap-1 p-5 hover:bg-surface sm:flex-row sm:items-center sm:gap-4">
                  <span className="flex-1 font-semibold">{r.name} {r.company && <span className="font-normal text-muted">· {r.company}</span>}</span>
                  <span className="text-sm text-muted">{r.service}</span>
                  <span className="text-sm text-subtle">{formatDateTime(r.createdAt)}</span>
                  <Badge tone={STATUS_LABELS[r.status].tone}>{STATUS_LABELS[r.status].label}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
