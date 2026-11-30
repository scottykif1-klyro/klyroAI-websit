import Link from "next/link";
import { and, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { Search } from "lucide-react";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { AdminHeader, Badge } from "@/components/admin/ui";
import { INTEREST, LEAD_STAGE } from "@/lib/whatsapp/labels";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Prospects (CRM)" };

export default async function CrmPage({ searchParams }: { searchParams: Promise<{ statut?: string; q?: string; export?: string }> }) {
  await requirePermission("crm.manage");
  const sp = await searchParams;
  const l = schema.leads;
  const k = schema.waContacts;
  const where: SQL[] = [];
  if (sp.statut && sp.statut in LEAD_STAGE) where.push(eq(l.stage, sp.statut as "NEW"));
  const q = (sp.q ?? "").trim().slice(0, 100);
  if (q) {
    const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
    where.push(or(ilike(l.name, like), ilike(l.company, like), ilike(l.service, like), ilike(l.sector, like), ilike(l.need, like), ilike(k.waId, `%${q.replace(/\D/g, "") || "~"}%`), ilike(k.profileName, like))!);
  }
  const cond = where.length ? and(...where) : undefined;
  const [rows, stages] = await Promise.all([
    db
      .select({ lead: l, contact: k, lastConversation: sql<string | null>`(select c.id from ${schema.conversations} c where c.contact_id = ${k.id} order by c.last_message_at desc limit 1)` })
      .from(l)
      .innerJoin(k, eq(k.id, l.contactId))
      .where(cond)
      .orderBy(desc(l.updatedAt))
      .limit(200),
    db.select({ stage: l.stage, value: count() }).from(l).groupBy(l.stage),
  ]);
  const byStage = Object.fromEntries(stages.map((s) => [s.stage, s.value]));
  const total = stages.reduce((n, s) => n + s.value, 0);

  return (
    <>
      <AdminHeader title="Prospects (CRM)" description="Fiches créées automatiquement pour chaque contact WhatsApp et complétées par l'agent IA au fil des échanges." />
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        <Link href="/admin/crm" className={cn("card p-4", !sp.statut && "border-brand-500 ring-2 ring-brand-100")}>
          <p className="font-display text-2xl font-bold">{total}</p>
          <p className="text-xs text-muted">Tous</p>
        </Link>
        {Object.entries(LEAD_STAGE).map(([key, s]) => (
          <Link key={key} href={`/admin/crm?statut=${key}`} className={cn("card p-4", sp.statut === key && "border-brand-500 ring-2 ring-brand-100")}>
            <p className="font-display text-2xl font-bold">{byStage[key] ?? 0}</p>
            <p className="text-xs text-muted">{s.label}</p>
          </Link>
        ))}
      </div>
      <form className="card mb-6 flex gap-3 p-4" action="/admin/crm">
        {sp.statut && <input type="hidden" name="statut" value={sp.statut} />}
        <label className="relative flex-1">
          <span className="sr-only">Rechercher</span>
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Nom, entreprise, service, numéro…" className="field pl-10!" />
        </label>
        <button className="rounded-xl bg-ink px-5 text-sm font-semibold text-white">Rechercher</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-line bg-surface text-left text-xs tracking-wide text-muted uppercase">
            <tr>
              <th className="p-4">Prospect</th>
              <th className="p-4">Entreprise / secteur</th>
              <th className="p-4">Service recherché</th>
              <th className="p-4">Budget</th>
              <th className="p-4">Intérêt</th>
              <th className="p-4">Statut</th>
              <th className="p-4">Mis à jour</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-muted">Aucun prospect pour le moment.</td></tr>
            )}
            {rows.map(({ lead, contact, lastConversation }) => (
              <tr key={lead.id} className="hover:bg-surface">
                <td className="p-4">
                  <Link href={`/admin/crm/${lead.id}`} className="font-semibold text-brand-700 hover:underline">{lead.name || contact.profileName || "Sans nom"}</Link>
                  <p className="text-xs text-subtle">+{contact.waId}{lastConversation && <> · <Link className="underline" href={`/admin/conversations/${lastConversation}`}>conversation</Link></>}</p>
                </td>
                <td className="p-4">{lead.company || "—"}<p className="text-xs text-subtle">{lead.sector}</p></td>
                <td className="max-w-[220px] p-4"><p className="line-clamp-2">{lead.service || "—"}</p></td>
                <td className="p-4">{lead.budget || "—"}</td>
                <td className="p-4">{INTEREST[lead.interest]}</td>
                <td className="p-4"><Badge tone={LEAD_STAGE[lead.stage].tone}>{LEAD_STAGE[lead.stage].label}</Badge></td>
                <td className="p-4 text-xs text-subtle">{formatDateTime(lead.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
