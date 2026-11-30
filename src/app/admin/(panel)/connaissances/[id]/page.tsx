import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/auth/permissions";
import { saveKnowledge } from "@/app/admin/inbox-actions";
import { AdminHeader } from "@/components/admin/ui";
import { KnowledgeForm } from "@/components/admin/knowledge-form";

export const metadata = { title: "Fiche de connaissance" };

export default async function KnowledgeEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePermission("knowledge.view");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [entry] = await db.select().from(schema.knowledgeEntries).where(eq(schema.knowledgeEntries.id, id));
  if (!entry) notFound();
  return (
    <>
      <Link href="/admin/connaissances" className="mb-5 flex items-center gap-1 text-sm font-semibold text-brand-600"><ArrowLeft className="h-4 w-4" aria-hidden /> Base de connaissances</Link>
      <AdminHeader title={entry.title} description={entry.source} />
      <section className="card p-6">
        {can(me, "knowledge.manage") ? (
          <KnowledgeForm action={saveKnowledge.bind(null, entry.id)} entry={entry} submitLabel="Enregistrer" />
        ) : (
          <pre className="text-sm whitespace-pre-wrap">{entry.content}</pre>
        )}
      </section>
    </>
  );
}
