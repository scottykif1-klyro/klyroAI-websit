"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import type { FormState } from "@/app/admin/actions";

export function StatefulForm({
  action,
  children,
  submitLabel = "Enregistrer",
  successMessage = "Modifications enregistrées.",
  resetOnSuccess = false,
  className,
  encType,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  children: ReactNode;
  submitLabel?: string;
  successMessage?: string;
  resetOnSuccess?: boolean;
  className?: string;
  encType?: "multipart/form-data";
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={className} encType={encType}>
      {state.error && (
        <p role="alert" className="mb-5 flex gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3.5 text-sm text-danger">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden /> {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="mb-5 flex gap-2 rounded-xl border border-success/30 bg-success/5 p-3.5 text-sm text-success">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden /> {successMessage}
        </p>
      )}
      {children}
      <button type="submit" disabled={pending} className={buttonClass("primary", "md", "mt-6")}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {submitLabel}
      </button>
    </form>
  );
}
