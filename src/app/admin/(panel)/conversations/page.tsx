import Link from "next/link";
import { and, count, desc, eq, ilike, isNull, ne, or, sql, type SQL } from "drizzle-orm";
import { Search } from "lucide-react";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { AdminHeader, Badge } from "@/components/admin/ui";
import { CONVERSATION_STATUS, PRIORITY } from "@/lib/whatsapp/labels";
import { formatDateTime, cn } from "@/lib/utils";

export const metadata = { title: "Conversations WhatsApp" };

const PAGE = 40;
const FILTERS = [
  { key: "ouvertes", label: "Ouvertes" },
  { key: "HANDOFF", label: "À reprendre" },
  { key: "HUMAN", label: "Conseiller" },
  { key: "ACTIVE", label: "IA active" },
  { key: "CLOSED", label: "Terminées" },
  { key: "toutes", label: "Toutes" },
];

type SP = { statut?: string; q?: string; attribution?: string; priorite?: string; page?: string };

export default async function ConversationsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await requirePermission("conversations.view");
  const sp = await searchParams;
  const statut = sp.statut ?? "ouvertes";
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.max(1, Number(sp.page) || 1);
  const c = schema.conversations;
  const k = schema.waContacts;

  const where: SQL[] = [];
  if (statut === "ouvertes") where.push(ne(c.status, "CLOSED"));
  else if (["ACTIVE", "HANDOFF", "HUMAN", "CLOSED"].includes(statut)) where.push(eq(c.status, statut as "ACTIVE"));
  if (sp.attribution === "moi") where.push(eq(c.assignedToId, me.id));
  else if (sp.attribution === "aucune") where.push(isNull(c.assignedToId));
  else if (sp.attribution && /^[0-9a-f-]{36}$/.test(sp.attribution)) where.push(eq(c.assignedToId, sp.attribution));
  if (sp.priorite && sp.priorite in PRIORITY) where.push(and(eq(c.handoffPriority, sp.priorite as "HIGH"), sql`${c.handoffAt} is not null`)!);
  if (q) {
    const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
    where.push(
      or(
        ilike(k.name, like),
        ilike(k.profileName, like),
        ilike(k.waId, `%${q.replace(/\D/g, "") || "~"}%`),
        ilike(c.lastMessagePreview, like),
        sql`exists (select 1 from ${schema.messages} m where m.conversation_id = ${c.id} and m.body ilike ${like})`,
      )!,
    );
  }
  const cond = where.length ? and(...where) : undefined;

  const [rows, [{ value: total }], team] = await Promise.all([
    db
      .select({ conversation: c, contact: k, assignee: schema.users.name })
      .from(c)
      .innerJoin(k, eq(k.id, c.contactId))
      .leftJoin(schema.users, eq(schema.users.id, c.assignedToId))
      .where(cond)
      .orderBy(sql`case when ${c.status} = 'HANDOFF' then 0 else 1 end`, desc(c.lastMessageAt))
      .limit(PAGE)
      .offset((page - 1) * PAGE),
    db.select({ value: count() }).from(c).innerJoin(k, eq(k.id, c.contactId)).where(cond),
    db.select({ id: schema.users.id, name: schema.users.name }).from(schema.users).where(eq(schema.users.active, true)),
  ]);

  const qs = (patch: Partial<SP>) => {
    const p = new URLSearchParams(Object.entries({ ...sp, page: undefined, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/admin/conversations${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <AdminHeader title="Conversations WhatsApp" description="Tous les échanges avec vos clients. Les conversations transférées par l'IA apparaissent en premier." />
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link key={f.key} href={qs({ statut: f.key })} className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium", statut === f.key ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-white text-ink-soft hover:border-brand-300")}>
            {f.label}
          </Link>
        ))}
      </div>
      <form className="card mb-6 grid gap-3 p-4 md:grid-cols-[1fr_auto_auto_auto]" action="/admin/conversations">
        <input type="hidden" name="statut" value={statut} />
        <label className="relative">
          <span className="sr-only">Rechercher</span>
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Nom, numéro ou contenu d'un message…" className="field pl-10!" />
        </label>
        <select name="attribution" defaultValue={sp.attribution ?? ""} className="field md:w-52!" aria-label="Attribution">
          <option value="">Toute l&apos;équipe</option>
          <option value="moi">Attribuées à moi</option>
          <option value="aucune">Non attribuées</option>
          {team.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
        <select name="priorite" defaultValue={sp.priorite ?? ""} className="field md:w-44!" aria-label="Priorité du transfert">
          <option value="">Toute priorité</option>
          {Object.entries(PRIORITY).map(([key, p]) => (
            <option key={key} value={key}>{p.label}</option>
          ))}
        </select>
        <button className="rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white">Filtrer</button>
      </form>

      <div className="card overflow-hidden">
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">
            Aucune conversation{q || statut !== "ouvertes" ? " pour ces critères" : " pour le moment. Les messages reçus sur votre numéro WhatsApp Business apparaîtront ici"}.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map(({ conversation: cv, contact, assignee }) => {
              const st = CONVERSATION_STATUS[cv.status];
              return (
                <li key={cv.id}>
                  <Link href={`/admin/conversations/${cv.id}`} className={cn("flex gap-4 p-4 transition hover:bg-surface sm:p-5", cv.status === "HANDOFF" && "bg-danger/[0.03]")}>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 font-display font-bold text-brand-700" aria-hidden>
                      {(contact.name || contact.profileName || "#").charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className={cn("truncate font-semibold", cv.unread > 0 && "text-brand-700")}>{contact.name || contact.profileName || "Sans nom"}</span>
                        <span className="text-sm text-subtle">+{contact.waId}</span>
                        <Badge tone={st.tone}>{st.label}</Badge>
                        {cv.handoffAt && cv.status !== "ACTIVE" && cv.status !== "CLOSED" && <Badge tone={PRIORITY[cv.handoffPriority].tone}>Priorité {PRIORITY[cv.handoffPriority].label.toLowerCase()}</Badge>}
                        {cv.unread > 0 && <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[11px] font-bold text-white">{cv.unread}</span>}
                      </span>
                      <span className="mt-1 block truncate text-sm text-muted">{cv.lastMessagePreview || "—"}</span>
                      {cv.status === "HANDOFF" && cv.handoffReason && <span className="mt-1 block truncate text-xs font-medium text-danger">Motif : {cv.handoffReason}</span>}
                    </span>
                    <span className="hidden shrink-0 text-right text-xs text-subtle sm:block">
                      {formatDateTime(cv.lastMessageAt)}
                      <span className="mt-1 block">{assignee ? `→ ${assignee}` : "Non attribuée"}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {total > PAGE && (
        <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Pagination">
          <span className="text-muted">{total} conversations · page {page} / {Math.ceil(total / PAGE)}</span>
          <span className="flex gap-2">
            {page > 1 && <Link className="rounded-lg border border-line px-3 py-1.5" href={`${qs({})}${qs({}).includes("?") ? "&" : "?"}page=${page - 1}`}>Précédente</Link>}
            {page * PAGE < total && <Link className="rounded-lg border border-line px-3 py-1.5" href={`${qs({})}${qs({}).includes("?") ? "&" : "?"}page=${page + 1}`}>Suivante</Link>}
          </span>
        </nav>
      )}
    </>
  );
}
