import { requirePermission } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ArrowLeft, Trash2 } from "lucide-react";
import { db, schema } from "@/db";
import { getEntity } from "@/lib/admin/entities";
import { deleteEntity, saveEntity } from "@/app/admin/actions";
import { AdminHeader } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { EntityForm } from "@/components/admin/entity-form";
import { ICON_NAMES } from "@/components/ui/icon";

type Props = { params: Promise<{ entity: string; id: string }> };

export async function generateMetadata({ params }: Props) {
  const e = getEntity((await params).entity);
  return { title: e ? `Modifier — ${e.label}` : "Contenus" };
}

export default async function EntityEdit({ params }: Props) {
  await requirePermission("content.manage");
  const { entity: key, id } = await params;
  const entity = getEntity(key);
  if (!entity) notFound();
  const isNew = id === "nouveau";
  if (!isNew && !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = entity.table as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [row]: any[] = isNew ? [{}] : await db.select().from(table).where(eq(table.id, id));
  if (!row) notFound();
  const mediaList = await db
    .select({ id: schema.media.id, filename: schema.media.filename })
    .from(schema.media)
    .orderBy(desc(schema.media.createdAt))
    .limit(60);

  const fields = entity.fields.map(({ name, label, type, required, help, options, max, full }) => ({ name, label, type, required, help, options, max, full }));
  const values: Record<string, string | boolean> = {};
  for (const f of entity.fields) {
    const v = row[f.name];
    if (f.type === "boolean") values[f.name] = isNew ? false : Boolean(v);
    else if (Array.isArray(v)) values[f.name] = v.join("\n");
    else values[f.name] = v == null ? "" : String(v);
  }

  return (
    <>
      <Link href={`/admin/contenus/${key}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" aria-hidden /> {entity.label}</Link>
      <AdminHeader title={isNew ? `Nouveau ${entity.singular}` : String(row[entity.titleField])} />
      <EntityForm action={saveEntity.bind(null, key, isNew ? null : id)} fields={fields} values={values} icons={ICON_NAMES} media={mediaList} />
      {!isNew && (
        <form action={deleteEntity.bind(null, key, id)} className="mt-6 flex justify-end">
          <ConfirmButton message={`Supprimer définitivement ce ${entity.singular} ?`} className="inline-flex items-center gap-2 rounded-full border border-danger/40 px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/5">
            <Trash2 className="h-4 w-4" aria-hidden /> Supprimer
          </ConfirmButton>
        </form>
      )}
    </>
  );
}
