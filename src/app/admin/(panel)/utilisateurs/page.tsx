import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { createUser, resetUserPassword, updateUser } from "@/app/admin/actions";
import { AdminHeader, Badge, Notice } from "@/components/admin/ui";
import { StatefulForm } from "@/components/admin/stateful-form";
import { buttonClass } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Utilisateurs" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  const me = await requireUser("ADMIN");
  const { ok, erreur } = await searchParams;
  const users = await db.select().from(schema.users).orderBy(asc(schema.users.createdAt));
  return (
    <>
      <AdminHeader title="Utilisateurs" description="Administrateurs : accès complet. Éditeurs : contenus, médiathèque et demandes (sans suppression de demandes, paramètres ni utilisateurs)." />
      {ok && <Notice>Utilisateur mis à jour.</Notice>}
      {erreur === "soi-meme" && <Notice tone="danger">Vous ne pouvez pas désactiver votre propre compte ni retirer votre rôle d&apos;administrateur.</Notice>}
      <div className="space-y-4">
        {users.map((u) => (
          <div key={u.id} className="card grid gap-5 p-5 lg:grid-cols-[1fr_auto_auto] lg:items-center">
            <div>
              <p className="font-semibold">{u.name} {u.id === me.id && <Badge tone="brand">Vous</Badge>} {!u.active && <Badge tone="muted">Désactivé</Badge>}</p>
              <p className="text-sm text-muted">{u.email}</p>
              <p className="text-xs text-subtle">Dernière connexion : {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "jamais"}</p>
            </div>
            <form action={updateUser.bind(null, u.id)} className="flex flex-wrap items-center gap-3">
              <select name="role" defaultValue={u.role} className="field w-auto! py-2!" aria-label="Rôle">
                <option value="ADMIN">Administrateur</option>
                <option value="EDITOR">Éditeur</option>
              </select>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={u.active} className="h-4 w-4 accent-brand-500" /> Actif</label>
              <button className={buttonClass("secondary", "sm")}>Mettre à jour</button>
            </form>
            <details className="text-sm">
              <summary className="cursor-pointer font-medium text-brand-300">Nouveau mot de passe</summary>
              <StatefulForm action={resetUserPassword.bind(null, u.id)} submitLabel="Définir" successMessage="Mot de passe modifié." resetOnSuccess className="mt-3">
                <input name="password" type="password" minLength={12} required placeholder="12 caractères minimum" className="field" aria-label="Nouveau mot de passe" autoComplete="new-password" />
              </StatefulForm>
            </details>
          </div>
        ))}
      </div>
      <section className="card mt-10 p-6 sm:p-8">
        <h2 className="text-lg font-bold">Ajouter un membre de l&apos;équipe</h2>
        <StatefulForm action={createUser} submitLabel="Créer le compte" successMessage="Compte créé." resetOnSuccess className="mt-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div><label htmlFor="nu-name" className="field-label">Nom</label><input id="nu-name" name="name" required className="field" /></div>
            <div><label htmlFor="nu-email" className="field-label">E-mail</label><input id="nu-email" name="email" type="email" required className="field" /></div>
            <div>
              <label htmlFor="nu-role" className="field-label">Rôle</label>
              <select id="nu-role" name="role" className="field" defaultValue="EDITOR"><option value="EDITOR">Éditeur</option><option value="ADMIN">Administrateur</option></select>
            </div>
            <div><label htmlFor="nu-pw" className="field-label">Mot de passe initial</label><input id="nu-pw" name="password" type="password" minLength={12} required className="field" autoComplete="new-password" /></div>
          </div>
        </StatefulForm>
      </section>
    </>
  );
}
