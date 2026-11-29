import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { saveSettings } from "@/app/admin/actions";
import { SETTINGS_GROUPS } from "@/content/defaults";
import { AdminHeader } from "@/components/admin/ui";
import { StatefulForm } from "@/components/admin/stateful-form";

export const metadata = { title: "Textes et coordonnées" };

export default async function SettingsPage() {
  await requireUser("ADMIN");
  const s = await getSettings();
  return (
    <>
      <AdminHeader title="Textes et coordonnées" description="Informations publiques et textes principaux du site." />
      <StatefulForm action={saveSettings} submitLabel="Enregistrer les paramètres">
        <div className="space-y-8">
          {SETTINGS_GROUPS.map((g) => (
            <fieldset key={g.title} className="card p-6 sm:p-8">
              <legend className="sr-only">{g.title}</legend>
              <h2 className="text-lg font-bold">{g.title}</h2>
              <p className="mt-1 text-sm text-muted">{g.description}</p>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {g.keys.map((k) => (
                  <div key={k.key} className={k.multiline ? "md:col-span-2" : ""}>
                    <label htmlFor={k.key} className="field-label">{k.label}</label>
                    {k.multiline ? (
                      <textarea id={k.key} name={k.key} defaultValue={s[k.key]} rows={4} className="field" />
                    ) : (
                      <input id={k.key} name={k.key} defaultValue={s[k.key]} className="field" />
                    )}
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </StatefulForm>
    </>
  );
}
