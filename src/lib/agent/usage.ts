import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { db, schema } from "@/db";

export const AGENT_MODEL = "claude-haiku-5-5";

/** Tarifs Claude Haiku 5.5 (USD par million de jetons, prompts ≤ 100K jetons) — estimation indicative. */
const PRICE = { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 };

export function estimateCostUsd(u: { inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number }) {
  return (
    (u.inputTokens * PRICE.input + u.outputTokens * PRICE.output + u.cacheReadTokens * PRICE.cacheRead + u.cacheWriteTokens * PRICE.cacheWrite) /
    1_000_000
  );
}

export type AgentErrorType =
  | "credit_insufficient"
  | "invalid_key"
  | "permission_denied"
  | "rate_limited"
  | "overloaded"
  | "server_error"
  | "connection"
  | "bad_request"
  | "not_configured"
  | "unknown";

/** Identifiant de requête Anthropic porté par une erreur d'API (utile pour le support). */
export function errorRequestId(err: unknown) {
  return err instanceof Anthropic.APIError ? (err.requestID ?? "") : "";
}

/** Classe une erreur de l'API Anthropic (solde insuffisant, clé invalide, surcharge…). */
export function classifyAgentError(err: unknown): { type: AgentErrorType; status: number | null } {
  if (err instanceof Anthropic.APIConnectionError) return { type: "connection", status: null };
  if (err instanceof Anthropic.APIError) {
    const status = typeof err.status === "number" ? err.status : null;
    const msg = (err.message || "").toLowerCase();
    if (/credit balance|billing|purchase credits|insufficient/.test(msg)) return { type: "credit_insufficient", status };
    if (err instanceof Anthropic.AuthenticationError) return { type: "invalid_key", status };
    if (err instanceof Anthropic.PermissionDeniedError) return { type: "permission_denied", status };
    if (err instanceof Anthropic.RateLimitError) return { type: "rate_limited", status };
    if (status === 529) return { type: "overloaded", status };
    if (status !== null && status >= 500) return { type: "server_error", status };
    if (err instanceof Anthropic.BadRequestError) return { type: "bad_request", status };
    return { type: "unknown", status };
  }
  return { type: "unknown", status: null };
}

export const ERROR_LABELS: Record<string, string> = {
  credit_insufficient: "Solde de crédits Anthropic insuffisant",
  invalid_key: "Clé API invalide ou révoquée",
  permission_denied: "Accès refusé par Anthropic",
  rate_limited: "Limite de requêtes Anthropic atteinte",
  overloaded: "API Anthropic surchargée",
  server_error: "Erreur du serveur Anthropic",
  connection: "Connexion à Anthropic impossible",
  bad_request: "Requête refusée par l'API",
  not_configured: "ANTHROPIC_API_KEY non configurée",
  unknown: "Erreur inconnue",
};

/** Message affiché au visiteur selon le type d'erreur (jamais de détail technique). */
export function visitorMessage(type: AgentErrorType) {
  if (type === "overloaded" || type === "rate_limited") {
    return "L'assistant est très sollicité en ce moment. Réessayez dans un instant, ou écrivez-nous directement sur WhatsApp au +243 812 622 804.";
  }
  return "L'assistant est momentanément indisponible. Notre équipe vous répond directement sur WhatsApp au +243 812 622 804 ou par e-mail à support@klyroia.com.";
}

export type AgentLog = typeof schema.agentLogs.$inferInsert;

/** Journalise un appel (console structurée + base), sans contenu de message ni donnée personnelle. */
export async function logAgentCall(entry: AgentLog) {
  const line = { evt: "agent_call", ...entry, costUsd: Number(estimateCostUsd({
    inputTokens: entry.inputTokens ?? 0, outputTokens: entry.outputTokens ?? 0, cacheReadTokens: entry.cacheReadTokens ?? 0, cacheWriteTokens: entry.cacheWriteTokens ?? 0,
  }).toFixed(6)) };
  if (entry.status === "error") console.error("[agent]", JSON.stringify(line));
  else console.info("[agent]", JSON.stringify(line));
  try {
    await db.insert(schema.agentLogs).values(entry);
  } catch (err) {
    console.error("[agent] journal non enregistré", err instanceof Error ? err.message : err);
  }
}
