import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, count, eq, ne } from "drizzle-orm";
import { ArrowLeft, Bot, Hand, Lock, MessageCircle, RotateCcw, Star, Target } from "lucide-react";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/auth/permissions";
import { Badge } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ConversationThread } from "@/components/admin/conversation-thread";
import { buttonClass } from "@/components/ui/button";
import {
  assignConversation, closeConversation, rateConversation, reactivateAi, retryAi, sendHumanReply, takeOverConversation, toggleBlockContact,
} from "@/app/admin/inbox-actions";
import { CONVERSATION_STATUS, INTEREST, LEAD_STAGE, PRIORITY, TRANSFER_LABELS } from "@/lib/whatsapp/labels";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Conversation" };

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePermission("conversations.view");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [row] = await db
    .select({ conversation: schema.conversations, contact: schema.waContacts })
    .from(schema.conversations)
    .innerJoin(schema.waContacts, eq(schema.waContacts.id, schema.conversations.contactId))
    .where(eq(schema.conversations.id, id));
  if (!row) notFound();
  const { conversation: c, contact } = row;

  const [messages, team, [lead], [{ value: pastCount }]] = await Promise.all([
    db.select().from(schema.messages).where(eq(schema.messages.conversationId, id)).orderBy(asc(schema.messages.createdAt)),
    db.select({ id: schema.users.id, name: schema.users.name, active: schema.users.active }).from(schema.users).orderBy(asc(schema.users.name)),
    db.select().from(schema.leads).where(eq(schema.leads.contactId, contact.id)),
    db.select({ value: count() }).from(schema.conversations).where(and(eq(schema.conversations.contactId, contact.id), ne(schema.conversations.id, id))),
  ]);
  if (c.unread) await db.update(schema.conversations).set({ unread: 0 }).where(eq(schema.conversations.id, id));
  const names = Object.fromEntries(team.map((u) => [u.id, u.name]));
  const st = CONVERSATION_STATUS[c.status];
  const canReactivate = can(me, "conversations.reactivateAi") || c.assignedToId === me.id;
  const lastCustomer = [...messages].reverse().find((m) => m.sender === "CUSTOMER");
  const lastOut = [...messages].reverse().find((m) => m.sender === "AI" || m.sender === "HUMAN");
  const unanswered = c.status === "ACTIVE" && lastCustomer && (!lastOut || lastOut.createdAt < lastCustomer.createdAt) && Date.now() - lastCustomer.createdAt.getTime() > 90_000;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Link href="/admin/conversations" className="flex items-center gap-1 text-sm font-semibold text-brand-600">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Conversations
        </Link>
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{contact.name || contact.profileName || "Client WhatsApp"}</h1>
        <a href={`https://wa.me/${contact.waId}`} target="_blank" className="text-muted hover:text-brand-600">+{contact.waId}</a>
        <Badge tone={st.tone}>{st.label}</Badge>
        {contact.blocked && <Badge tone="danger">Contact bloqué</Badge>}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <ConversationThread
          conversationId={id}
          canReply={can(me, "conversations.reply")}
          canSupervise={can(me, "supervision.view")}
          sendAction={sendHumanReply.bind(null, id)}
          initial={{
            status: c.status,
            lastInboundAt: contact.lastInboundAt?.toISOString() ?? null,
            messages: messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString(), authorName: m.authorId ? (names[m.authorId] ?? null) : null })),
          }}
        />

        <aside className="space-y-4">
          <section className="card p-5">
            <h2 className="text-sm font-bold tracking-wide text-muted uppercase">Statut</h2>
            <p className="mt-2 text-sm text-ink-soft">{st.hint}</p>
            {unanswered && (
              <div className="mt-3 rounded-lg bg-warning/10 p-3 text-sm text-[#b54708]">
                Le dernier message du client est resté sans réponse.
                {can(me, "conversations.reactivateAi") && (
                  <form action={retryAi.bind(null, id)} className="mt-2">
                    <button className="font-semibold underline">Relancer l&apos;agent IA</button>
                  </form>
                )}
              </div>
            )}
            <div className="mt-4 flex flex-col gap-2">
              {(c.status === "ACTIVE" || c.status === "HANDOFF") && can(me, "conversations.reply") && (
                <form action={takeOverConversation.bind(null, id)}>
                  <button className={buttonClass("primary", "sm", "w-full")}>
                    <Hand className="h-4 w-4" aria-hidden /> Prendre en charge (IA en pause)
                  </button>
                </form>
              )}
              {(c.status === "HUMAN" || c.status === "HANDOFF") && canReactivate && (
                <form action={reactivateAi.bind(null, id)}>
                  <button className={buttonClass("secondary", "sm", "w-full")}>
                    <Bot className="h-4 w-4" aria-hidden /> Réactiver l&apos;agent IA
                  </button>
                </form>
              )}
              {c.status !== "CLOSED" && can(me, "conversations.reply") && (
                <form action={closeConversation.bind(null, id)}>
                  <ConfirmButton message="Clôturer cette conversation ? Le prochain message du client ouvrira une nouvelle conversation." className={buttonClass("secondary", "sm", "w-full")}>
                    <Lock className="h-4 w-4" aria-hidden /> Clôturer la conversation
                  </ConfirmButton>
                </form>
              )}
            </div>
          </section>

          {c.handoffAt && (
            <section className="card border-danger/20 p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold tracking-wide text-muted uppercase">
                Transfert <Badge tone={PRIORITY[c.handoffPriority].tone}>{PRIORITY[c.handoffPriority].label}</Badge>
              </h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div><dt className="text-subtle">Motif</dt><dd className="font-medium">{TRANSFER_LABELS[c.handoffCategory] ?? c.handoffCategory} — {c.handoffReason}</dd></div>
                {c.handoffSummary && <div><dt className="text-subtle">Résumé</dt><dd className="whitespace-pre-line">{c.handoffSummary}</dd></div>}
                <div><dt className="text-subtle">Date</dt><dd>{formatDateTime(c.handoffAt)}</dd></div>
              </dl>
            </section>
          )}

          <section className="card p-5">
            <h2 className="text-sm font-bold tracking-wide text-muted uppercase">Attribution</h2>
            <p className="mt-2 text-sm">{c.assignedToId ? names[c.assignedToId] : "Non attribuée"}</p>
            {can(me, "conversations.assign") && (
              <form action={assignConversation.bind(null, id)} className="mt-3 flex gap-2">
                <select name="userId" defaultValue={c.assignedToId ?? ""} className="field py-2!" aria-label="Collaborateur">
                  <option value="">— Personne —</option>
                  {team.filter((u) => u.active).map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
                <button className={buttonClass("secondary", "sm")}>OK</button>
              </form>
            )}
          </section>

          <section className="card p-5">
            <h2 className="flex items-center justify-between text-sm font-bold tracking-wide text-muted uppercase">
              Fiche prospect
              {lead && can(me, "crm.manage") && <Link href={`/admin/crm/${lead.id}`} className="text-xs font-semibold text-brand-600 normal-case">Modifier</Link>}
            </h2>
            {lead ? (
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-subtle">Statut</dt><dd><Badge tone={LEAD_STAGE[lead.stage].tone}>{LEAD_STAGE[lead.stage].label}</Badge></dd></div>
                {(
                  [["Nom", lead.name], ["Entreprise", lead.company], ["Secteur", lead.sector], ["Service", lead.service], ["Budget", lead.budget], ["E-mail", lead.email], ["Intérêt", INTEREST[lead.interest]]] as const
                ).map(([k, v]) => v && <div key={k} className="flex justify-between gap-3"><dt className="text-subtle">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
                {lead.need && <div><dt className="text-subtle">Besoin</dt><dd className="mt-0.5 whitespace-pre-line">{lead.need}</dd></div>}
              </dl>
            ) : (
              <p className="mt-2 text-sm text-muted">Aucune fiche.</p>
            )}
            <p className="mt-3 flex items-center gap-1.5 text-xs text-subtle">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden /> {pastCount} autre(s) conversation(s) avec ce contact · client depuis le {formatDateTime(contact.createdAt)}
            </p>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold tracking-wide text-muted uppercase"><Star className="h-4 w-4" aria-hidden /> Évaluer la conversation</h2>
            <form action={rateConversation.bind(null, id)} className="mt-3 space-y-3">
              <div className="flex gap-1.5" role="radiogroup" aria-label="Note">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="cursor-pointer">
                    <input type="radio" name="rating" value={n} defaultChecked={c.rating === n} className="peer sr-only" required />
                    <span className="grid h-9 w-9 place-items-center rounded-lg border border-line text-sm font-semibold peer-checked:border-brand-500 peer-checked:bg-brand-500 peer-checked:text-white">{n}</span>
                  </label>
                ))}
              </div>
              <textarea name="ratingNote" defaultValue={c.ratingNote} rows={2} placeholder="Commentaire (qualité des réponses de l'IA, suivi…)" className="field text-sm" />
              <button className={buttonClass("secondary", "sm")}>Enregistrer l&apos;évaluation</button>
            </form>
          </section>

          {can(me, "conversations.assign") && (
            <form action={toggleBlockContact.bind(null, contact.id, id)} className="text-center">
              <button className="inline-flex items-center gap-1.5 text-xs text-subtle underline hover:text-danger">
                {contact.blocked ? <RotateCcw className="h-3.5 w-3.5" aria-hidden /> : <Target className="h-3.5 w-3.5" aria-hidden />}
                {contact.blocked ? "Débloquer ce contact" : "Bloquer ce contact (messages ignorés, spam)"}
              </button>
            </form>
          )}
        </aside>
      </div>
    </>
  );
}
