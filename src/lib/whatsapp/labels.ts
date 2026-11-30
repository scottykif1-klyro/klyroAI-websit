/** Libellés partagés (serveur et navigateur). */
type Tone = "neutral" | "brand" | "success" | "warning" | "muted" | "danger";

export const CONVERSATION_STATUS: Record<string, { label: string; tone: Tone; hint: string }> = {
  ACTIVE: { label: "IA active", tone: "brand", hint: "L'agent IA répond automatiquement." },
  HANDOFF: { label: "À reprendre", tone: "danger", hint: "Transférée à l'équipe : en attente d'un conseiller. L'IA est en pause." },
  HUMAN: { label: "Conseiller", tone: "warning", hint: "Prise en charge par un conseiller. L'IA est en pause." },
  CLOSED: { label: "Terminée", tone: "muted", hint: "Conversation clôturée." },
};

export const PRIORITY: Record<string, { label: string; tone: Tone }> = {
  LOW: { label: "Basse", tone: "muted" },
  NORMAL: { label: "Normale", tone: "neutral" },
  HIGH: { label: "Haute", tone: "warning" },
  URGENT: { label: "Urgente", tone: "danger" },
};

export const LEAD_STAGE: Record<string, { label: string; tone: Tone }> = {
  NEW: { label: "Nouveau prospect", tone: "brand" },
  QUALIFIED: { label: "Prospect qualifié", tone: "success" },
  QUOTE_REQUESTED: { label: "Devis demandé", tone: "warning" },
  POTENTIAL: { label: "Client potentiel", tone: "success" },
  CUSTOMER: { label: "Client existant", tone: "neutral" },
  SUPPORT: { label: "Demande de support", tone: "danger" },
};

export const INTEREST: Record<string, string> = { UNKNOWN: "Non évalué", LOW: "Faible", MEDIUM: "Moyen", HIGH: "Élevé" };

export const MESSAGE_STATUS: Record<string, string> = {
  pending: "Envoi…",
  sent: "Envoyé",
  delivered: "Distribué",
  read: "Lu",
  failed: "Échec",
  received: "Reçu",
};

export function formatDuration(ms: number | null | undefined) {
  if (ms == null || !Number.isFinite(ms)) return "—";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return h < 48 ? `${h} h ${m % 60 ? `${m % 60} min` : ""}`.trim() : `${Math.round(h / 24)} j`;
}

/** Motifs de transfert vers un humain. */
export const TRANSFER_LABELS: Record<string, string> = {
  CUSTOMER_REQUEST: "Demande explicite d'un humain",
  MANAGER_REQUEST: "Demande d'un responsable",
  PURCHASE: "Souhait d'achat",
  QUOTE: "Demande de devis",
  TECHNICAL_ISSUE: "Problème technique",
  DISSATISFACTION: "Insatisfaction",
  AI_UNABLE: "L'IA ne peut pas répondre",
  AI_FAILURE: "Erreur de l'agent IA",
  AI_DISABLED: "Agent IA désactivé",
  VOLUME: "Volume inhabituel de messages",
  OTHER: "Autre",
};
