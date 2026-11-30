import { requirePermission } from "@/lib/auth";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminHeader, Badge, Notice, STATUS_LABELS } from "@/components/admin/ui";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Demandes de contact" };
const FILTERS = ["", "NEW", "IN_PROGRESS", "DONE", "ARCHIVED"] as const;

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ statut?: string; supprime?: string }> }) {
  await requirePermission("requests.view");
  const { statut, supprime } = await searchParams;
  const filter = FILTERS.find((f) => f && f === statut);
  const rows = await db
    .select()
    .from(schema.contactRequests)
    .where(filter ? eq(schema.contactRequests.status, filter) : undefined)
    .orderBy(desc(schema.contactRequests.createdAt))
    .limit(200);
  return (
    <>
      <AdminHeader title="Demandes de contact" description="Toutes les demandes envoyées depuis le formulaire du site." />
      {supprime && <Notice>Demande supprimée.</Notice>}
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f || "all"}
            href={f ? `/admin/demandes?statut=${f}` : "/admin/demandes"}
            className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium", (filter ?? "") === f ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-white")}
          >
            {f ? STATUS_LABELS[f].label : "Toutes"}
          </Link>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-surface text-xs tracking-wide text-muted uppercase">
            <tr><th className="p-4">Contact</th><th className="p-4">Service</th><th className="p-4">Reçue le</th><th className="p-4">E-mail</th><th className="p-4">Statut</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && <tr><td colSpan={5} className="p-6 text-muted">Aucune demande.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id} className={cn("hover:bg-surface", r.status === "NEW" && "font-semibold")}>
                <td className="p-4"><Link href={`/admin/demandes/${r.id}`} className="text-ink hover:text-brand-600">{r.name}</Link><div className="text-xs font-normal text-muted">{r.company || r.email}</div></td>
                <td className="p-4 font-normal">{r.service}</td>
                <td className="p-4 font-normal text-muted">{formatDateTime(r.createdAt)}</td>
                <td className="p-4 font-normal">{r.emailSent ? <Badge tone="success">Transmise</Badge> : <Badge tone="warning">Non transmise</Badge>}</td>
                <td className="p-4"><Badge tone={STATUS_LABELS[r.status].tone}>{STATUS_LABELS[r.status].label}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
