import { StatefulForm } from "@/components/admin/stateful-form";
import type { FormState } from "@/app/admin/actions";
import type { KnowledgeEntry } from "@/db/schema";
import { KNOWLEDGE_CATEGORIES } from "@/lib/agent/knowledge-categories";

export function KnowledgeForm({ action, entry, submitLabel }: { action: (p: FormState, f: FormData) => Promise<FormState>; entry?: KnowledgeEntry; submitLabel: string }) {
  return (
    <StatefulForm action={action} submitLabel={submitLabel} successMessage="Fiche enregistrée : l'agent IA l'utilise dès maintenant." resetOnSuccess={!entry}>
      <div className="grid gap-4 md:grid-cols-[1fr_240px_120px]">
        <div>
          <label htmlFor="kb-title" className="field-label">Titre</label>
          <input id="kb-title" name="title" required maxLength={200} defaultValue={entry?.title} placeholder="Ex. : Offre « Agent IA WhatsApp » — tarifs 2026" className="field" />
        </div>
        <div>
          <label htmlFor="kb-cat" className="field-label">Catégorie</label>
          <select id="kb-cat" name="category" defaultValue={entry?.category ?? "GENERAL"} className="field">
            {Object.entries(KNOWLEDGE_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="kb-pos" className="field-label">Ordre</label>
          <input id="kb-pos" name="position" type="number" defaultValue={entry?.position ?? 0} className="field" />
        </div>
      </div>
      <div className="mt-4">
        <label htmlFor="kb-content" className="field-label">Contenu (informations exactes et validées)</label>
        <textarea id="kb-content" name="content" required rows={entry ? 18 : 8} defaultValue={entry?.content} maxLength={200000} className="field font-mono text-sm" placeholder={"Ex. :\nQ : Combien coûte un site vitrine ?\nR : À partir de … (préciser ce qui est inclus et les conditions)."} />
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={entry?.active ?? true} className="h-4 w-4 accent-brand-500" /> Utilisée par l&apos;agent IA
      </label>
    </StatefulForm>
  );
}
