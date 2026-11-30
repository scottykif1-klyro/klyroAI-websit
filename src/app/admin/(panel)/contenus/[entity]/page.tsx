import { requirePermission } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc } from "drizzle-orm";
import { Eye, EyeOff, ExternalLink, Pencil, Plus } from "lucide-react";
import { db } from "@/db";
import { getEntity } from "@/lib/admin/entities";
import { togglePublished } from "@/app/admin/actions";
import { AdminHeader, Badge, Notice } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ entity: string }>; searchParams: Promise<{ ok?: string; supprime?: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: getEntity((await params).entity)?.label ?? "Contenus" };
}

export default async function EntityList({ params, searchParams }: Props) {
  await requirePermission("content.manage");
  const { entity: key } = await params;
  const { ok, supprime } = await searchParams;
  const entity = getEntity(key);
  if (!entity) notFound();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = entity.table as any;
  const order = entity.orderBy === "position" ? [asc(table.position), asc(table.createdAt)] : [desc(table.publishedAt), desc(table.createdAt)];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows: any[] = await db.select().from(table).orderBy(...order);

  return (
    <>
      <AdminHeader
        title={entity.label}
        description={`${rows.length} élément${rows.length > 1 ? "s" : ""}`}
        actions={<Link href={`/admin/contenus/${key}/nouveau`} className={buttonClass("primary", "md")}><Plus className="h-4 w-4" aria-hidden /> Ajouter</Link>}
      />
      {ok && <Notice>Enregistré avec succès.</Notice>}
      {supprime && <Notice>Élément supprimé.</Notice>}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line bg-surface text-xs tracking-wide text-muted uppercase">
            <tr>
              {entity.listColumns.map((c) => <th key={c.name} className="p-4">{c.label}</th>)}
              <th className="p-4">Statut</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && (
              <tr><td colSpan={entity.listColumns.length + 2} className="p-8 text-center text-muted">Aucun élément. Cliquez sur « Ajouter » pour créer le premier.</td></tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-surface">
                {entity.listColumns.map((c, i) => (
                  <td key={c.name} className="p-4">
                    {i === 0 ? (
                      <Link href={`/admin/contenus/${key}/${row.id}`} className="font-semibold text-ink hover:text-brand-600">{row[c.name]}</Link>
                    ) : row[c.name] instanceof Date ? formatDate(row[c.name]) : String(row[c.name] ?? "—")}
                  </td>
                ))}
                <td className="p-4">{row.published ? <Badge tone="success">Publié</Badge> : <Badge tone="muted">Brouillon</Badge>}</td>
                <td className="p-4">
                  <div className="flex justify-end gap-1.5">
                    <form action={togglePublished.bind(null, key, row.id, !row.published)}>
                      <button className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-ink" title={row.published ? "Dépublier" : "Publier"} aria-label={row.published ? "Dépublier" : "Publier"}>
                        {row.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </form>
                    {row.published && entity.publicPath && (
                      <a href={entity.key === "secteurs" ? `/secteurs#${row.slug}` : `${entity.publicPath}/${row.slug}`} target="_blank" className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-ink" aria-label="Voir sur le site">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    <Link href={`/admin/contenus/${key}/${row.id}`} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-ink" aria-label="Modifier"><Pencil className="h-4 w-4" /></Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
