"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import type { FormState } from "@/app/admin/actions";

const MAX_TOTAL = 4 * 1024 * 1024;

/** Téléversement d'images : contrôle de taille côté navigateur avant l'envoi (limite Vercel de 4,5 Mo par requête). */
export function MediaUploadForm({ action }: { action: (prev: FormState, fd: FormData) => Promise<FormState> }) {
  const [state, formAction, pending] = useActionState(action, {});
  const [localError, setLocalError] = useState("");
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);

  const error = localError || state.error;
  return (
    <form
      ref={ref}
      action={formAction}
      className="card mb-8 p-6"
      onSubmit={(e) => {
        const input = e.currentTarget.elements.namedItem("files") as HTMLInputElement | null;
        const total = Array.from(input?.files ?? []).reduce((n, f) => n + f.size, 0);
        if (total > MAX_TOTAL) {
          e.preventDefault();
          setLocalError(`Les images sélectionnées pèsent ${(total / 1024 / 1024).toFixed(1)} Mo : la limite est de 4 Mo par envoi. Envoyez-les en plusieurs fois ou réduisez leur taille.`);
          return;
        }
        setLocalError("");
      }}
    >
      {error && (
        <p role="alert" className="mb-5 flex gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3.5 text-sm text-danger">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden /> {error}
        </p>
      )}
      {state.ok && !localError && (
        <p role="status" className="mb-5 flex gap-2 rounded-xl border border-success/30 bg-success/5 p-3.5 text-sm text-success">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden /> Images ajoutées à la médiathèque.
        </p>
      )}
      <label htmlFor="files" className="field-label">Ajouter des images (PNG, JPEG, WebP, GIF, AVIF — 4 Mo maximum par envoi)</label>
      <input id="files" name="files" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="field file:mr-4 file:rounded-full file:border-0 file:bg-brand-500/15 file:px-4 file:py-1.5 file:font-semibold file:text-brand-700" />
      <button type="submit" disabled={pending} className={buttonClass("primary", "md", "mt-6")}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Téléverser
      </button>
    </form>
  );
}
