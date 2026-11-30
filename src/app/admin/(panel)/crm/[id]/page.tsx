import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { saveLead } from "@/app/admin/inbox-actions";
import { AdminHeader, Badge } from "@/components/admin/ui";
import { StatefulForm } from "@/components/admin/stateful-form";
import { CONVERSATION_STATUS, INTEREST, LEAD_STAGE } from "@/lib/whatsapp/labels";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Fiche prospect" };

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("crm.manage");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [row] = await db.select({ lead: schema.leads, contact: schema.waContacts }).from(schema.leads).innerJoin(schema.waContacts, eq(schema.waContacts.id, schema.leads.contactId)).where(eq(schema.leads.id, id));
  if (!row) notFound();
  const { lead, contact } = row;
  const [team, convs] = await Promise.all([
    db.select({ id: schema.users.id, name: schema.users.name }).from(schema.users).where(eq(schema.users.active, true)).orderBy(asc(schema.users.name)),
    db.select().from(schema.conversations).where(eq(schema.conversations.contactId, contact.id)).orderBy(desc(schema.conversations.lastMessageAt)),
  ]);
  const text = (name: keyof typeof lead, label: string, type = "text") => (
    <div>
      <label htmlFor={name} className="field-label">{label}</label>
      <input id={name} name={name} type={type} defaultValue={String(lead[name] ?? "")} className="field" maxLength={300} />
    </div>
  );
  return (
    <>
      <Link href="/admin/crm" className="mb-5 flex items-center gap-1 text-sm font-semibold text-brand-600"><ArrowLeft className="h-4 w-4" aria-hidden /> Prospects</Link>
      <AdminHeader title={lead.name || contact.profileName || `+${contact.waId}`} description={`WhatsApp +${contact.waId} · premier contact le ${formatDateTime(contact.createdAt)}`} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="card p-6">
          <StatefulForm action={saveLead.bind(null, lead.id)} successMessage="Fiche enregistrée.">
            <div className="grid gap-4 md:grid-cols-2">
              {text("name", "Nom")}
              {text("email", "E-mail", "email")}
              {text("company", "Entreprise")}
              {text("sector", "Secteur d'activité")}
              {text("service", "Service recherché")}
              {text("budget", "Budget")}
              <div>
                <label htmlFor="interest" className="field-label">Niveau d&apos;intérêt</label>
                <select id="interest" name="interest" defaultValue={lead.interest} className="field">
                  {Object.entries(INTEREST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="stage" className="field-label">Statut commercial</label>
                <select id="stage" name="stage" defaultValue={lead.stage} className="field">
                  {Object.entries(LEAD_STAGE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="ownerId" className="field-label">Responsable commercial</label>
                <select id="ownerId" name="ownerId" defaultValue={lead.ownerId ?? ""} className="field">
                  <option value="">—</option>
                  {team.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="need" className="field-label">Besoin exprimé</label>
              <textarea id="need" name="need" rows={4} defaultValue={lead.need} className="field" maxLength={4000} />
            </div>
            <div className="mt-4">
              <label htmlFor="notes" className="field-label">Notes internes</label>
              <textarea id="notes" name="notes" rows={5} defaultValue={lead.notes} className="field" maxLength={10000} />
            </div>
          </StatefulForm>
        </section>
        <aside className="card h-fit p-5">
          <h2 className="text-sm font-bold tracking-wide text-muted uppercase">Conversations</h2>
          <ul className="mt-3 space-y-3">
            {convs.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/conversations/${c.id}`} className="block rounded-lg border border-line p-3 hover:border-brand-300">
                  <span className="flex items-center justify-between gap-2 text-xs text-subtle">{formatDateTime(c.createdAt)} <Badge tone={CONVERSATION_STATUS[c.status].tone}>{CONVERSATION_STATUS[c.status].label}</Badge></span>
                  <span className="mt-1 line-clamp-2 block text-sm">{c.lastMessagePreview || "—"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
