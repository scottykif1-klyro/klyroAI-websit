import { desc } from "drizzle-orm";
import { Trash2 } from "lucide-react";
import { db, schema } from "@/db";
import { deleteMedia, uploadMedia } from "@/app/admin/actions";
import { AdminHeader } from "@/components/admin/ui";
import { StatefulForm } from "@/components/admin/stateful-form";
import { CopyButton } from "@/components/admin/copy-button";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Médiathèque" };

export default async function MediaPage() {
  const items = await db
    .select({ id: schema.media.id, filename: schema.media.filename, size: schema.media.size, createdAt: schema.media.createdAt })
    .from(schema.media)
    .orderBy(desc(schema.media.createdAt));
  return (
    <>
      <AdminHeader title="Médiathèque" description="Logos, captures d'écran et visuels utilisés dans les contenus du site." />
      <StatefulForm action={uploadMedia} submitLabel="Téléverser" successMessage="Images ajoutées à la médiathèque." resetOnSuccess className="card mb-8 p-6" encType="multipart/form-data">
        <label htmlFor="files" className="field-label">Ajouter des images (PNG, JPEG, WebP, GIF, AVIF — 4 Mo max. chacune)</label>
        <input id="files" name="files" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="field file:mr-4 file:rounded-full file:border-0 file:bg-brand-50 file:px-4 file:py-1.5 file:font-semibold file:text-brand-700" />
      </StatefulForm>
      {items.length === 0 ? (
        <p className="text-muted">Aucune image pour le moment.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((m) => (
            <div key={m.id} className="card overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${m.id}`} alt={m.filename} className="aspect-video w-full bg-surface object-contain" loading="lazy" />
              <div className="p-3">
                <p className="truncate text-sm font-medium" title={m.filename}>{m.filename}</p>
                <p className="text-xs text-muted">{Math.round(m.size / 1024)} Ko</p>
                <div className="mt-2 flex items-center justify-between">
                  <CopyButton value={`/media/${m.id}`} />
                  <form action={deleteMedia.bind(null, m.id)}>
                    <ConfirmButton message="Supprimer cette image ? Elle disparaîtra des contenus qui l'utilisent." className="rounded-md p-1.5 text-muted hover:bg-danger/5 hover:text-danger">
                      <Trash2 className="h-4 w-4" aria-label="Supprimer" />
                    </ConfirmButton>
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
