"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2, PlugZap } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import type { AgentTestState } from "@/app/admin/actions";

export function AgentTest({ action }: { action: (prev: AgentTestState) => Promise<AgentTestState> }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="card p-6">
      <h2 className="font-bold">Tester la connexion à Anthropic</h2>
      <p className="mt-1 text-sm text-muted">Envoie une vraie requête à Claude Haiku 5.5 avec votre clé (coût : une fraction de centime).</p>
      <button type="submit" disabled={pending} className={buttonClass("primary", "md", "mt-5")}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <PlugZap className="h-4 w-4" aria-hidden />} Lancer le test
      </button>
      {state.error && (
        <p role="alert" className="mt-5 flex gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3.5 text-sm text-danger">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden /> {state.error}
        </p>
      )}
      {state.ok && (
        <div role="status" className="mt-5 rounded-xl border border-success/30 bg-success/5 p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold text-success"><CheckCircle2 className="h-5 w-5" aria-hidden /> Connexion réussie</p>
          <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-ink-soft sm:grid-cols-2">
            <div><dt className="inline text-muted">Modèle confirmé par Anthropic : </dt><dd className="inline font-mono font-semibold">{state.model}</dd></div>
            <div><dt className="inline text-muted">Durée : </dt><dd className="inline">{state.durationMs} ms</dd></div>
            <div><dt className="inline text-muted">Jetons : </dt><dd className="inline">{state.inputTokens} en entrée, {state.outputTokens} en sortie</dd></div>
            <div className="truncate"><dt className="inline text-muted">Identifiant de requête : </dt><dd className="inline font-mono text-xs">{state.requestId}</dd></div>
          </dl>
          {state.reply && <p className="mt-3 rounded-lg bg-white p-3 text-ink">« {state.reply} »</p>}
        </div>
      )}
    </form>
  );
}
