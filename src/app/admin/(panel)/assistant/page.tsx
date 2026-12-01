import { and, count, desc, eq, gte, sql, sum } from "drizzle-orm";
import { AlertTriangle, Bot, Coins, Cpu, Timer } from "lucide-react";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { AGENT_MODEL, ERROR_LABELS, estimateCostUsd } from "@/lib/agent/usage";
import { testAgentConnection } from "@/app/admin/actions";
import { AdminHeader, Badge } from "@/components/admin/ui";
import { AgentTest } from "@/components/admin/agent-test";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Assistant IA" };

const L = schema.agentLogs;

async function totals(since: Date) {
  const [r] = await db
    .select({
      calls: count(),
      ok: sum(sql<number>`case when ${L.status} = 'ok' then 1 else 0 end`),
      errors: sum(sql<number>`case when ${L.status} = 'error' then 1 else 0 end`),
      input: sum(L.inputTokens),
      output: sum(L.outputTokens),
      cacheRead: sum(L.cacheReadTokens),
      cacheWrite: sum(L.cacheWriteTokens),
      avgMs: sql<number>`coalesce(avg(${L.durationMs}) filter (where ${L.status} = 'ok'), 0)`,
    })
    .from(L)
    .where(gte(L.createdAt, since));
  const n = (v: unknown) => Number(v ?? 0);
  const usage = { inputTokens: n(r.input), outputTokens: n(r.output), cacheReadTokens: n(r.cacheRead), cacheWriteTokens: n(r.cacheWrite) };
  return { calls: n(r.calls), ok: n(r.ok), errors: n(r.errors), avgMs: Math.round(n(r.avgMs)), ...usage, cost: estimateCostUsd(usage) };
}

export default async function AssistantPage() {
  await requireUser("ADMIN");
  const day = new Date(Date.now() - 24 * 3600 * 1000);
  const month = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  const [t24, t30, rows, [lastError]] = await Promise.all([
    totals(day),
    totals(month),
    db.select().from(L).orderBy(desc(L.createdAt)).limit(50),
    db.select().from(L).where(and(eq(L.status, "error"), gte(L.createdAt, day))).orderBy(desc(L.createdAt)).limit(1),
  ]);
  const configured = Boolean(process.env.ANTHROPIC_API_KEY);
  const usd = (v: number) => `${v < 0.01 && v > 0 ? "< 0,01" : v.toFixed(2).replace(".", ",")} $`;

  return (
    <>
      <AdminHeader title="Assistant IA" description={`Modèle ${AGENT_MODEL} · consommation et erreurs (aucun contenu de conversation n'est enregistré).`} />

      {!configured && (
        <p className="mb-6 flex gap-2 rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden /> ANTHROPIC_API_KEY n&apos;est pas configurée : l&apos;assistant renvoie les visiteurs vers WhatsApp.
        </p>
      )}
      {lastError && (
        <p className="mb-6 flex gap-2 rounded-xl border border-warning/30 bg-warning/5 p-4 text-sm text-[#b54708]">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
          Dernière erreur ({formatDateTime(lastError.createdAt)}) : {ERROR_LABELS[lastError.errorType] ?? lastError.errorType}
          {lastError.errorType === "credit_insufficient" && " — rechargez vos crédits dans console.anthropic.com → Billing."}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Bot, label: "Réponses (24 h / 30 j)", value: `${t24.ok} / ${t30.ok}` },
          { icon: AlertTriangle, label: "Erreurs (24 h / 30 j)", value: `${t24.errors} / ${t30.errors}` },
          { icon: Coins, label: "Coût estimé (24 h / 30 j)", value: `${usd(t24.cost)} / ${usd(t30.cost)}` },
          { icon: Timer, label: "Durée moyenne (30 j)", value: `${(t30.avgMs / 1000).toFixed(1).replace(".", ",")} s` },
        ].map((k) => (
          <div key={k.label} className="card p-5">
            <k.icon className="h-5 w-5 text-brand-500" aria-hidden />
            <p className="mt-3 font-display text-2xl font-bold">{k.value}</p>
            <p className="text-sm text-muted">{k.label}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-muted">
        <Cpu className="h-3.5 w-3.5" aria-hidden /> 30 jours : {t30.inputTokens.toLocaleString("fr-FR")} jetons en entrée, {t30.cacheReadTokens.toLocaleString("fr-FR")} lus depuis le cache,{" "}
        {t30.outputTokens.toLocaleString("fr-FR")} en sortie. Estimation selon le tarif public de Haiku 5.5 ; le montant exact figure dans console.anthropic.com.
      </p>

      <div className="mt-8"><AgentTest action={testAgentConnection} /></div>

      <section className="card mt-8 overflow-x-auto">
        <h2 className="border-b border-line p-5 font-bold">Derniers appels</h2>
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-surface text-xs tracking-wide text-muted uppercase">
            <tr><th className="p-3">Date</th><th className="p-3">Statut</th><th className="p-3">Modèle (réponse Anthropic)</th><th className="p-3">Jetons entrée / cache / sortie</th><th className="p-3">Durée</th><th className="p-3">Source</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-muted">Aucun appel pour le moment.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="p-3 whitespace-nowrap text-muted">{formatDateTime(r.createdAt)}</td>
                <td className="p-3">
                  {r.status === "ok" ? <Badge tone="success">Réponse</Badge> : r.status === "error" ? <Badge tone="warning">{ERROR_LABELS[r.errorType] ?? "Erreur"}</Badge> : <Badge tone="muted">{r.status === "refusal" ? "Refus" : "Interrompu"}</Badge>}
                </td>
                <td className="p-3 font-mono text-xs">{r.model || "—"}</td>
                <td className="p-3">{r.inputTokens} / {r.cacheReadTokens} / {r.outputTokens}</td>
                <td className="p-3">{r.durationMs ? `${(r.durationMs / 1000).toFixed(1).replace(".", ",")} s` : "—"}</td>
                <td className="p-3 text-muted">{r.source === "test-admin" ? "Test" : "Site"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
