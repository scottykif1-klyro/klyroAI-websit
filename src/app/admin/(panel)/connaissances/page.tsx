import Link from "next/link";
import { asc, sum, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/auth/permissions";
import { deleteKnowledge, saveKnowledge, toggleKnowledge } from "@/app/admin/inbox-actions";
import { importKnowledge } from "@/app/admin/config-actions";
import { AdminHeader, Badge, Notice } from "@/components/admin/ui";
import { StatefulForm } from "@/components/admin/stateful-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { KnowledgeForm } from "@/components/admin/knowledge-form";
import { KNOWLEDGE_CATEGORIES } from "@/lib/agent/knowledge-categories";
import { KNOWLEDGE_CHAR_BUDGET } from "@/lib/agent/whatsapp-prompt";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Base de connaissances" };
export const maxDuration = 60; // import et transcription de PDF

export default async function KnowledgePage() {
  const me = await requirePermission("knowledge.view");
  const manage = can(me, "knowledge.manage");
  const [entries, [{ chars }]] = await Promise.all([
    db.select().from(schema.knowledgeEntries).orderBy(asc(schema.knowledgeEntries.category), asc(schema.knowledgeEntries.position), asc(schema.knowledgeEntries.title)),
    db.select({ chars: sum(sql`length(${schema.knowledgeEntries.content}) + length(${schema.knowledgeEntries.title})`).mapWith(Number) }).from(schema.knowledgeEntries).where(sql`${schema.knowledgeEntries.active}`),
  ]);
  const used = chars ?? 0;
  return (
    <>
      <AdminHeader
        title="Base de connaissances"
        description="Informations validées que l'agent IA utilise pour répondre : offres, tarifs, procédures, réponses fréquentes. En plus de ces fiches, l'agent connaît automatiquement les services, secteurs, solutions et coordonnées publiés sur le site."
      />
      {used > KNOWLEDGE_CHAR_BUDGET && (
        <Notice tone="warning">Les fiches actives dépassent la taille maximale lue par l&apos;agent ({Math.round(KNOWLEDGE_CHAR_BUDGET / 1000)} 000 caractères) : les dernières fiches sont ignorées. Désactivez ou raccourcissez des fiches.</Notice>
      )}
      <p className="mb-6 text-sm text-muted">{entries.filter((e) => e.active).length} fiche(s) active(s) · {used.toLocaleString("fr-FR")} caractères utilisés sur {KNOWLEDGE_CHAR_BUDGET.toLocaleString("fr-FR")}.</p>

      {manage && (
        <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_380px]">
          <section className="card p-6">
            <h2 className="mb-4 text-lg font-bold">Ajouter une fiche</h2>
            <KnowledgeForm action={saveKnowledge.bind(null, null)} submitLabel="Ajouter la fiche" />
          </section>
          <section className="card h-fit p-6">
            <h2 className="text-lg font-bold">Importer un document</h2>
            <p className="mt-1 text-sm text-muted">PDF, TXT, Markdown, CSV, JSON ou HTML (4 Mo max). Les PDF sont transcrits automatiquement par Claude.</p>
            <StatefulForm action={importKnowledge} submitLabel="Importer" successMessage="Document importé dans la base de connaissances." resetOnSuccess className="mt-4" encType="multipart/form-data">
              <div className="space-y-4">
                <input name="file" type="file" required accept=".pdf,.txt,.md,.markdown,.csv,.json,.html,.htm,.tsv" className="block w-full text-sm" aria-label="Fichier" />
                <input name="title" maxLength={200} placeholder="Titre (facultatif : nom du fichier)" className="field" aria-label="Titre" />
                <select name="category" defaultValue="DOCUMENT" className="field" aria-label="Catégorie">
                  {Object.entries(KNOWLEDGE_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
            </StatefulForm>
          </section>
        </div>
      )}

      <div className="card divide-y divide-line">
        {entries.length === 0 && <p className="p-8 text-center text-sm text-muted">Aucune fiche. Ajoutez vos offres, tarifs et réponses fréquentes pour des réponses précises.</p>}
        {entries.map((e) => (
          <div key={e.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/connaissances/${e.id}`} className="font-semibold text-brand-700 hover:underline">{e.title}</Link>
                <Badge tone="brand">{KNOWLEDGE_CATEGORIES[e.category] ?? e.category}</Badge>
                {!e.active && <Badge tone="muted">Désactivée</Badge>}
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-muted">{e.content}</p>
              <p className="mt-1 text-xs text-subtle">{e.source} · {e.content.length.toLocaleString("fr-FR")} caractères · modifiée le {formatDateTime(e.updatedAt)}</p>
            </div>
            {manage && (
              <div className="flex shrink-0 gap-3 text-sm">
                <form action={async () => { "use server"; await toggleKnowledge(e.id, !e.active); }}>
                  <button className="text-muted underline">{e.active ? "Désactiver" : "Activer"}</button>
                </form>
                <form action={async () => { "use server"; await deleteKnowledge(e.id); }}>
                  <ConfirmButton message={`Supprimer « ${e.title} » ?`} className="text-danger underline">Supprimer</ConfirmButton>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
