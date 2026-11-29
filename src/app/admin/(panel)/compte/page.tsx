import { requireUser } from "@/lib/auth";
import { changeOwnPassword } from "@/app/admin/actions";
import { AdminHeader } from "@/components/admin/ui";
import { StatefulForm } from "@/components/admin/stateful-form";

export const metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const me = await requireUser();
  return (
    <>
      <AdminHeader title="Mon compte" description={`${me.name} · ${me.email}`} />
      <section className="card max-w-xl p-6 sm:p-8">
        <h2 className="text-lg font-bold">Changer mon mot de passe</h2>
        <StatefulForm action={changeOwnPassword} submitLabel="Mettre à jour" successMessage="Mot de passe mis à jour." resetOnSuccess className="mt-5">
          <div className="space-y-4">
            <div><label htmlFor="cur" className="field-label">Mot de passe actuel</label><input id="cur" name="current" type="password" required className="field" autoComplete="current-password" /></div>
            <div><label htmlFor="pw" className="field-label">Nouveau mot de passe (12 caractères min.)</label><input id="pw" name="password" type="password" minLength={12} required className="field" autoComplete="new-password" /></div>
            <div><label htmlFor="cf" className="field-label">Confirmation</label><input id="cf" name="confirm" type="password" minLength={12} required className="field" autoComplete="new-password" /></div>
          </div>
        </StatefulForm>
      </section>
    </>
  );
}
