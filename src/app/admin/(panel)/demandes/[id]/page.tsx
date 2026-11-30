import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, Mail, Phone, Trash2 } from "lucide-react";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { deleteRequest, markRequestRead, updateRequest } from "@/app/admin/actions";
import { AdminHeader, Badge, Notice, STATUS_LABELS } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/icon";
import { buttonClass } from "@/components/ui/button";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Demande de contact" };

export default async function RequestPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const user = await requirePermission("requests.view");
  const { id } = await params;
  const { ok } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [r] = await db.select().from(schema.contactRequests).where(eq(schema.contactRequests.id, id));
  if (!r) notFound();
  if (r.status === "NEW") await markRequestRead(r.id);
  const status = r.status === "NEW" ? "IN_PROGRESS" : r.status;
  const wa = r.phone.replace(/\D/g, "");

  return (
    <>
      <Link href="/admin/demandes" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" aria-hidden /> Toutes les demandes</Link>
      <AdminHeader title={r.name} description={`Reçue le ${formatDateTime(r.createdAt)}`} />
      {ok && <Notice>Demande mise à jour.</Notice>}
      {!r.emailSent && (
        <Notice tone="warning">
          Cette demande n&apos;a pas été transmise par e-mail{r.emailError ? ` (${r.emailError})` : " (SMTP non configuré)"}.
        </Notice>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="card p-6 sm:p-8">
          <dl className="grid gap-5 sm:grid-cols-2">
            {[["E-mail", r.email], ["Téléphone", r.phone || "—"], ["Entreprise", r.company || "—"], ["Service recherché", r.service]].map(([k, v]) => (
              <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="mt-0.5 font-semibold break-words">{v}</dd></div>
            ))}
          </dl>
          <h2 className="mt-8 text-sm font-semibold text-muted">Description du projet</h2>
          <p className="mt-2 leading-relaxed whitespace-pre-wrap">{r.message}</p>
          <div className="mt-8 flex flex-wrap gap-2 border-t border-line pt-6">
            <a href={`mailto:${r.email}?subject=${encodeURIComponent("Votre demande — KlyroIA")}`} className={buttonClass("primary", "sm")}><Mail className="h-4 w-4" aria-hidden /> Répondre par e-mail</a>
            {r.phone && <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className={buttonClass("secondary", "sm")}><Phone className="h-4 w-4" aria-hidden /> Appeler</a>}
            {wa.length >= 8 && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "sm")}><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a>}
          </div>
        </div>
        <div className="space-y-6">
          <form action={updateRequest.bind(null, r.id)} className="card p-6">
            <h2 className="font-bold">Suivi</h2>
            <p className="mt-1 text-sm">Statut actuel : <Badge tone={STATUS_LABELS[status].tone}>{STATUS_LABELS[status].label}</Badge></p>
            <label htmlFor="status" className="field-label mt-5">Changer le statut</label>
            <select id="status" name="status" defaultValue={status} className="field">
              {Object.entries(STATUS_LABELS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
            </select>
            <label htmlFor="notes" className="field-label mt-4">Notes internes</label>
            <textarea id="notes" name="notes" rows={5} defaultValue={r.notes} className="field" />
            <button className={buttonClass("primary", "md", "mt-5 w-full")}>Enregistrer</button>
          </form>
          {user.role === "ADMIN" && (
            <form action={deleteRequest.bind(null, r.id)} className="card p-6">
              <h2 className="font-bold">Supprimer la demande</h2>
              <p className="mt-1 text-sm text-muted">Action définitive (droit à l&apos;effacement, spam…).</p>
              <ConfirmButton message="Supprimer définitivement cette demande ?" className="mt-4 inline-flex items-center gap-2 rounded-full border border-danger/40 px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/5">
                <Trash2 className="h-4 w-4" aria-hidden /> Supprimer
              </ConfirmButton>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
