"use client";

import { useActionState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import type { TestState } from "@/app/admin/config-actions";

/** Bouton qui exécute une action serveur (test de connexion, abonnement…) et affiche le résultat. */
export function ActionTester({
  action,
  label,
  successMessage = "Opération réussie.",
  children,
  variant = "secondary",
}: {
  action: (prev: TestState, fd: FormData) => Promise<TestState>;
  label: string;
  successMessage?: string;
  children?: ReactNode;
  variant?: "primary" | "secondary";
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-3">
      {children}
      <button disabled={pending} className={buttonClass(variant, "sm")}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {label}
      </button>
      {state.error && (
        <p role="alert" className="flex gap-2 rounded-lg bg-danger/5 p-3 text-sm text-danger">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {state.error}
        </p>
      )}
      {state.ok && (
        <div role="status" className="rounded-lg bg-success/5 p-3 text-sm text-success">
          <p className="flex gap-2 font-semibold"><CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> {successMessage}</p>
          {state.details && (
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-ink-soft">
              {state.details.map(([k, v]) => (
                <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          )}
        </div>
      )}
    </form>
  );
}
