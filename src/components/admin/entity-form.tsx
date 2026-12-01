"use client";

import { useActionState, useState } from "react";
import { AlertCircle, ImagePlus, Loader2, Save } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import type { FormState } from "@/app/admin/actions";
import type { Field } from "@/lib/admin/entities";

type MediaItem = { id: string; filename: string };

function MediaPicker({ media, onPick }: { media: MediaItem[]; onPick: (url: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      <button type="button" onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300">
        <ImagePlus className="h-3.5 w-3.5" aria-hidden /> {open ? "Fermer la médiathèque" : "Choisir dans la médiathèque"}
      </button>
      {open && (
        <div className="mt-2 grid max-h-64 grid-cols-4 gap-2 overflow-y-auto rounded-xl border border-line p-2 sm:grid-cols-6">
          {media.length === 0 && <p className="col-span-full p-2 text-xs text-muted">Aucune image. Téléversez-en depuis la Médiathèque.</p>}
          {media.map((m) => (
            <button key={m.id} type="button" title={m.filename} onClick={() => { onPick(`/media/${m.id}`); setOpen(false); }} className="aspect-square overflow-hidden rounded-lg border border-line hover:ring-2 hover:ring-brand-500">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${m.id}`} alt={m.filename} className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function EntityForm({
  action,
  fields,
  values,
  icons,
  media,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  fields: Field[];
  values: Record<string, string | boolean>;
  icons: string[];
  media: MediaItem[];
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [vals, setVals] = useState(values);
  const set = (name: string, v: string | boolean) => setVals((s) => ({ ...s, [name]: v }));
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="card p-6 sm:p-8">
      {state.error && (
        <p role="alert" className="mb-6 flex gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3.5 text-sm text-danger">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden /> {state.error}
        </p>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        {fields.map((f) => {
          const id = `fld-${f.name}`;
          const err = fe[f.name];
          const common = { id, name: f.name, "aria-invalid": err ? true : undefined, "aria-describedby": err || f.help ? `${id}-d` : undefined };
          const v = vals[f.name];
          let control: React.ReactNode;
          switch (f.type) {
            case "boolean":
              control = (
                <label className="flex items-center gap-3 rounded-xl border border-line p-4">
                  <input type="checkbox" {...common} checked={Boolean(v)} onChange={(e) => set(f.name, e.target.checked)} className="h-5 w-5 accent-brand-500" />
                  <span className="font-medium">{f.label}</span>
                </label>
              );
              break;
            case "textarea":
            case "list":
            case "images":
              control = <textarea {...common} rows={f.type === "textarea" ? 4 : 6} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} className="field" maxLength={f.max} required={f.required} />;
              break;
            case "markdown":
              control = <textarea {...common} rows={18} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} className="field font-mono text-sm" required={f.required} />;
              break;
            case "number":
              control = <input {...common} type="number" step={1} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} className="field" />;
              break;
            case "icon":
              control = (
                <div className="flex flex-wrap gap-1.5">
                  <input type="hidden" name={f.name} value={String(v || "spark")} />
                  {icons.map((ic) => (
                    <button key={ic} type="button" aria-label={ic} aria-pressed={v === ic} onClick={() => set(f.name, ic)} className={cn("flex h-10 w-10 items-center justify-center rounded-lg border", v === ic ? "border-brand-500 bg-brand-500 text-white" : "border-line text-ink-soft hover:border-brand-400/60")}>
                      <Icon name={ic} className="h-5 w-5" />
                    </button>
                  ))}
                </div>
              );
              break;
            case "select":
              control = (
                <select {...common} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} className="field">
                  <option value="">—</option>
                  {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              );
              break;
            default:
              control = (
                <input
                  {...common}
                  type={f.type === "url" ? "url" : "text"}
                  value={String(v ?? "")}
                  onChange={(e) => set(f.name, e.target.value)}
                  className="field"
                  maxLength={f.max}
                  required={f.required}
                  placeholder={f.type === "slug" ? "genere-automatiquement" : f.type === "image" ? "/media/… ou https://…" : undefined}
                />
              );
          }
          return (
            <div key={f.name} className={cn((f.full || f.type === "markdown" || f.type === "icon") && "md:col-span-2")}>
              {f.type !== "boolean" && (
                <label htmlFor={id} className="field-label">
                  {f.label} {f.required && <span className="text-danger">*</span>}
                </label>
              )}
              {control}
              {(f.type === "image" || f.type === "images") && (
                <>
                  {f.type === "image" && v && /^(\/|https:)/.test(String(v)) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={String(v)} alt="" className="mt-2 h-20 rounded-lg border border-line object-contain" />
                  )}
                  <MediaPicker media={media} onPick={(url) => set(f.name, f.type === "images" ? [String(v ?? "").trim(), url].filter(Boolean).join("\n") : url)} />
                </>
              )}
              {(err || f.help) && <p id={`${id}-d`} className={cn("mt-1.5 text-xs", err ? "text-danger" : "text-muted")}>{err || f.help}</p>}
            </div>
          );
        })}
      </div>
      <div className="mt-8 flex justify-end border-t border-line pt-6">
        <button type="submit" disabled={pending} className={buttonClass("primary", "md")}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />} Enregistrer
        </button>
      </div>
    </form>
  );
}
