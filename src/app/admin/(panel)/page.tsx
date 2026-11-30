import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { ArrowRight, Bot, CheckCircle2, Clock, Hand, Inbox, MailWarning, MessagesSquare, PlugZap, Target, UserCheck, Users } from "lucide-react";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/auth/permissions";
import { isMailConfigured } from "@/lib/mail";
import { isWhatsAppConfigured, getConfig } from "@/lib/config";
import { AdminHeader, Badge, Notice, STATUS_LABELS } from "@/components/admin/ui";
import { getDailyVolume, getInboxStats } from "@/lib/whatsapp/stats";
import { formatDuration, PRIORITY } from "@/lib/whatsapp/labels";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Vue générale" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const user = await requireUser();
  const { erreur } = await searchParams;
  const inbox = can(user, "conversations.view");
  const [stats, volume, awaiting, config, [{ value: newReq }], latestRequests] = await Promise.all([
    inbox ? getInboxStats(30) : null,
    inbox ? getDailyVolume(14) : [],
    inbox
      ? db
          .select({ conversation: schema.conversations, contact: schema.waContacts })
          .from(schema.conversations)
          .innerJoin(schema.waContacts, eq(schema.waContacts.id, schema.conversations.contactId))
          .where(eq(schema.conversations.status, "HANDOFF"))
          .orderBy(desc(schema.conversations.handoffAt))
          .limit(8)
      : [],
    getConfig(),
    db.select({ value: count() }).from(schema.contactRequests).where(eq(schema.contactRequests.status, "NEW")),
    can(user, "requests.view") ? db.select().from(schema.contactRequests).orderBy(desc(schema.contactRequests.createdAt)).limit(5) : [],
  ]);

  const tiles = stats
    ? [
        { label: "Conversations au total", value: stats.conversations, sub: `${stats.conversations_period} sur 30 jours`, icon: MessagesSquare, href: "/admin/conversations?statut=toutes" },
        { label: "Clients WhatsApp", value: stats.contacts, sub: "numéros distincts", icon: Users, href: "/admin/crm" },
        { label: "Nouveaux prospects", value: stats.new_leads, sub: "sur 30 jours", icon: Target, href: "/admin/crm?statut=NEW" },
        { label: "Conversations actives (IA)", value: stats.active, sub: "l'IA répond", icon: Bot, href: "/admin/conversations?statut=ACTIVE" },
        { label: "Transférées, à reprendre", value: stats.handoff, sub: `${stats.human} prise(s) en charge`, icon: Hand, href: "/admin/conversations?statut=HANDOFF", alert: stats.handoff > 0 },
        { label: "Conversations terminées", value: stats.closed, sub: "clôturées", icon: CheckCircle2, href: "/admin/conversations?statut=CLOSED" },
        { label: "Temps moyen de réponse IA", value: formatDuration(stats.avg_ai_latency), sub: "sur 30 jours", icon: Clock },
        { label: "Prise en charge humaine", value: stats.avg_first_human_minutes == null ? "—" : formatDuration(stats.avg_first_human_minutes * 60000), sub: "délai moyen après transfert", icon: UserCheck },
        {
          label: "Performance de l'IA",
          value: stats.resolvedByAi == null ? "—" : `${Math.round(stats.resolvedByAi * 100)} %`,
          sub: `sans transfert · ${stats.flagged} réponse(s) signalée(s)`,
          icon: Bot,
          href: can(user, "supervision.view") ? "/admin/supervision" : undefined,
        },
      ]
    : [];
  const maxDay = Math.max(1, ...volume.map((d) => d.inbound + d.ai + d.human));

  return (
    <>
      <AdminHeader title={`Bonjour ${user.name.split(" ")[0]}`} description="Activité de l'agent IA WhatsApp et du site KlyroIA." />
      {erreur === "permission" && <Notice tone="danger">Cette section n&apos;est pas accessible avec votre rôle.</Notice>}
      {can(user, "settings.manage") && !isWhatsAppConfigured(config) && (
        <Link href="/admin/configuration" className="mb-6 flex gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-800">
          <PlugZap className="h-5 w-5 shrink-0" aria-hidden />
          <span><strong>WhatsApp n&apos;est pas encore connecté.</strong> Renseignez les identifiants Meta dans Configuration → WhatsApp et IA pour recevoir les messages.</span>
        </Link>
      )}
      {can(user, "settings.manage") && !isMailConfigured() && (
        <p className="mb-6 flex gap-2 rounded-xl border border-warning/30 bg-warning/5 p-4 text-sm text-[#b54708]">
          <MailWarning className="h-5 w-5 shrink-0" aria-hidden />
          L&apos;envoi d&apos;e-mails (SMTP) n&apos;est pas configuré : alertes et demandes de contact restent visibles ici, sans e-mail.
        </p>
      )}

      {stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tiles.map((t) => {
              const body = (
                <>
                  <t.icon className={`h-5 w-5 ${t.alert ? "text-danger" : "text-brand-500"}`} aria-hidden />
                  <p className="mt-4 font-display text-3xl font-bold">{t.value}</p>
                  <p className="text-sm font-medium text-ink-soft">{t.label}</p>
                  <p className="text-xs text-subtle">{t.sub}</p>
                </>
              );
              return t.href ? (
                <Link key={t.label} href={t.href} className={`card p-5 transition hover:border-brand-200 ${t.alert ? "border-danger/40" : ""}`}>{body}</Link>
              ) : (
                <div key={t.label} className="card p-5">{body}</div>
              );
            })}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr]">
            <section className="card">
              <div className="flex items-center justify-between border-b border-line p-5">
                <h2 className="font-bold">Conversations à reprendre</h2>
                <Link href="/admin/conversations?statut=HANDOFF" className="flex items-center gap-1 text-sm font-semibold text-brand-600">Tout voir <ArrowRight className="h-4 w-4" aria-hidden /></Link>
              </div>
              {awaiting.length === 0 ? (
                <p className="p-6 text-sm text-muted">Aucune conversation en attente d&apos;un conseiller.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {awaiting.map(({ conversation: c, contact }) => (
                    <li key={c.id}>
                      <Link href={`/admin/conversations/${c.id}`} className="block p-4 hover:bg-surface">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{contact.name || contact.profileName || `+${contact.waId}`}</span>
                          <Badge tone={PRIORITY[c.handoffPriority].tone}>{PRIORITY[c.handoffPriority].label}</Badge>
                          <span className="ml-auto text-xs text-subtle">{formatDateTime(c.handoffAt)}</span>
                        </span>
                        <span className="mt-1 block truncate text-sm text-muted">{c.handoffReason}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="card p-5">
              <h2 className="font-bold">Messages des 14 derniers jours</h2>
              <p className="mt-1 flex flex-wrap gap-4 text-xs text-muted">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-ink-soft" />Clients</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-400" />Agent IA</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-warning" />Conseillers</span>
              </p>
              <ul className="mt-4 space-y-1.5">
                {volume.map((d) => (
                  <li key={d.day} className="flex items-center gap-3 text-xs">
                    <span className="w-12 shrink-0 text-subtle">{d.day.slice(8, 10)}/{d.day.slice(5, 7)}</span>
                    <span className="flex h-3 flex-1 overflow-hidden rounded-sm bg-surface-2" title={`${d.inbound} reçus, ${d.ai} IA, ${d.human} conseillers`}>
                      <span className="bg-ink-soft" style={{ width: `${(d.inbound / maxDay) * 100}%` }} />
                      <span className="bg-brand-400" style={{ width: `${(d.ai / maxDay) * 100}%` }} />
                      <span className="bg-warning" style={{ width: `${(d.human / maxDay) * 100}%` }} />
                    </span>
                    <span className="w-24 shrink-0 text-right tabular-nums text-muted">{d.inbound} / {d.ai} / {d.human}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}

      {can(user, "requests.view") && (
        <section className="card mt-8">
          <div className="flex items-center justify-between border-b border-line p-5">
            <h2 className="flex items-center gap-2 font-bold"><Inbox className="h-4 w-4 text-brand-500" aria-hidden /> Demandes de contact du site {newReq > 0 && <Badge tone="brand">{newReq} nouvelle(s)</Badge>}</h2>
            <Link href="/admin/demandes" className="flex items-center gap-1 text-sm font-semibold text-brand-600">Tout voir <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          {latestRequests.length === 0 ? (
            <p className="p-6 text-sm text-muted">Aucune demande reçue pour le moment.</p>
          ) : (
            <ul className="divide-y divide-line">
              {latestRequests.map((r) => (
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
      )}
    </>
  );
}
