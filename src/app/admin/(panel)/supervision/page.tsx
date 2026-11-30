import Link from "next/link";
import { and, desc, eq, isNotNull, lte } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { unflagMessage } from "@/app/admin/inbox-actions";
import { AdminHeader, Badge } from "@/components/admin/ui";
import { getHandoffReasons, getInboxStats } from "@/lib/whatsapp/stats";
import { formatDuration, TRANSFER_LABELS } from "@/lib/whatsapp/labels";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Supervision de l'IA" };

export default async function SupervisionPage({ searchParams }: { searchParams: Promise<{ jours?: string }> }) {
  await requirePermission("supervision.view");
  const days = [7, 30, 90].includes(Number((await searchParams).jours)) ? Number((await searchParams).jours) : 30;
  const m = schema.messages;
  const [stats, reasons, flagged, recent, lowRated] = await Promise.all([
    getInboxStats(days),
    getHandoffReasons(days),
    db
      .select({ message: m, contact: schema.waContacts, flaggedBy: schema.users.name })
      .from(m)
      .innerJoin(schema.conversations, eq(schema.conversations.id, m.conversationId))
      .innerJoin(schema.waContacts, eq(schema.waContacts.id, schema.conversations.contactId))
      .leftJoin(schema.users, eq(schema.users.id, m.flaggedById))
      .where(eq(m.flagged, true))
      .orderBy(desc(m.createdAt))
      .limit(50),
    db
      .select({ message: m, contact: schema.waContacts })
      .from(m)
      .innerJoin(schema.conversations, eq(schema.conversations.id, m.conversationId))
      .innerJoin(schema.waContacts, eq(schema.waContacts.id, schema.conversations.contactId))
      .where(and(eq(m.sender, "AI"), eq(m.flagged, false)))
      .orderBy(desc(m.createdAt))
      .limit(25),
    db
      .select({ conversation: schema.conversations, contact: schema.waContacts })
      .from(schema.conversations)
      .innerJoin(schema.waContacts, eq(schema.waContacts.id, schema.conversations.contactId))
      .where(and(isNotNull(schema.conversations.rating), lte(schema.conversations.rating, 2)))
      .orderBy(desc(schema.conversations.updatedAt))
      .limit(20),
  ]);
  const maxReason = Math.max(1, ...reasons.map((r) => r.value));
  const kpis = [
    ["Réponses de l'IA", String(stats.ai_replies)],
    ["Temps de réponse moyen de l'IA", formatDuration(stats.avg_ai_latency)],
    ["Conversations traitées sans transfert", stats.resolvedByAi == null ? "—" : `${Math.round(stats.resolvedByAi * 100)} %`],
    ["Conversations transférées", String(stats.handed_off_period)],
    ["Réponses signalées incorrectes", String(stats.flagged)],
    ["Note moyenne des conversations", stats.avg_rating == null ? "—" : `${stats.avg_rating.toFixed(1)} / 5 (${stats.rated})`],
  ];

  return (
    <>
      <AdminHeader
        title="Supervision de l'IA"
        description="Qualité des réponses de l'agent, motifs de transfert et réponses signalées. Pour corriger durablement une erreur, complétez la base de connaissances."
        actions={
          <div className="flex gap-1 rounded-full border border-line bg-white p-1 text-sm">
            {[7, 30, 90].map((d) => (
              <Link key={d} href={`/admin/supervision?jours=${d}`} className={`rounded-full px-3 py-1 ${d === days ? "bg-brand-500 text-white" : "text-muted"}`}>{d} j</Link>
            ))}
          </div>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map(([label, value]) => (
          <div key={label} className="card p-5">
            <p className="font-display text-3xl font-bold">{value}</p>
            <p className="mt-1 text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-bold">Motifs de transfert ({days} jours)</h2>
          {reasons.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Aucun transfert sur la période.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {reasons.map((r) => (
                <li key={r.category}>
                  <div className="flex justify-between text-sm"><span>{TRANSFER_LABELS[r.category] ?? r.category}</span><span className="font-semibold">{r.value}</span></div>
                  <div className="mt-1 h-2 rounded-full bg-surface-2"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${(r.value / maxReason) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-6">
          <h2 className="font-bold">Conversations mal notées (1–2 / 5)</h2>
          {lowRated.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Aucune.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {lowRated.map(({ conversation: c, contact }) => (
                <li key={c.id} className="py-3 text-sm">
                  <Link href={`/admin/conversations/${c.id}`} className="font-semibold text-brand-700">{contact.name || contact.profileName || `+${contact.waId}`}</Link> — {c.rating}/5
                  {c.ratingNote && <p className="text-muted">{c.ratingNote}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-8">
        <h2 className="border-b border-line p-5 font-bold">Réponses signalées comme incorrectes</h2>
        {flagged.length === 0 ? (
          <p className="p-5 text-sm text-muted">Aucune réponse signalée. Signalez une réponse depuis le fil d&apos;une conversation.</p>
        ) : (
          <ul className="divide-y divide-line">
            {flagged.map(({ message: msg, contact, flaggedBy }) => (
              <li key={msg.id} className="p-5">
                <p className="text-xs text-subtle">
                  {formatDateTime(msg.createdAt)} · <Link className="font-semibold text-brand-600" href={`/admin/conversations/${msg.conversationId}`}>{contact.name || contact.profileName || `+${contact.waId}`}</Link>
                  {flaggedBy && ` · signalé par ${flaggedBy}`}
                </p>
                <p className="mt-2 rounded-xl bg-brand-50 p-3 text-sm whitespace-pre-wrap">{msg.body}</p>
                {msg.flagNote && <p className="mt-2 text-sm text-danger"><strong>Correction :</strong> {msg.flagNote}</p>}
                <form action={async () => { "use server"; await unflagMessage(msg.id); }} className="mt-2">
                  <button className="text-xs text-muted underline">Marquer comme traité</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card mt-8">
        <h2 className="border-b border-line p-5 font-bold">Dernières réponses de l&apos;IA</h2>
        <ul className="divide-y divide-line">
          {recent.length === 0 && <li className="p-5 text-sm text-muted">Aucune réponse pour le moment.</li>}
          {recent.map(({ message: msg, contact }) => (
            <li key={msg.id} className="flex flex-col gap-2 p-5 sm:flex-row sm:gap-4">
              <div className="w-48 shrink-0 text-xs text-subtle">
                {formatDateTime(msg.createdAt)}
                <Link className="mt-1 block font-semibold text-brand-600" href={`/admin/conversations/${msg.conversationId}`}>{contact.name || contact.profileName || `+${contact.waId}`}</Link>
                {msg.latencyMs != null && <span>en {formatDuration(msg.latencyMs)}</span>}
              </div>
              <p className="flex-1 text-sm whitespace-pre-wrap">{msg.body}</p>
              {msg.status === "failed" && <Badge tone="danger">Non distribuée</Badge>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
