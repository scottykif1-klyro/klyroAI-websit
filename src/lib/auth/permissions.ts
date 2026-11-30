/**
 * Rôles et permissions de l'espace d'administration.
 * - ADMIN : accès complet (paramètres, intégrations, équipe).
 * - EDITOR (Superviseur) : contenus du site, conversations, supervision IA, CRM, base de connaissances.
 * - AGENT (Conseiller) : conversations, CRM et consultation de la base de connaissances.
 */
export type Role = "ADMIN" | "EDITOR" | "AGENT";

export const PERMISSIONS = {
  "content.manage": ["ADMIN", "EDITOR"],
  "requests.view": ["ADMIN", "EDITOR", "AGENT"],
  "conversations.view": ["ADMIN", "EDITOR", "AGENT"],
  "conversations.reply": ["ADMIN", "EDITOR", "AGENT"],
  "conversations.assign": ["ADMIN", "EDITOR"],
  "conversations.reactivateAi": ["ADMIN", "EDITOR"],
  "supervision.view": ["ADMIN", "EDITOR"],
  "crm.manage": ["ADMIN", "EDITOR", "AGENT"],
  "knowledge.view": ["ADMIN", "EDITOR", "AGENT"],
  "knowledge.manage": ["ADMIN", "EDITOR"],
  "team.view": ["ADMIN", "EDITOR"],
  "team.manage": ["ADMIN"],
  "settings.manage": ["ADMIN"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(user: { role: string } | null | undefined, permission: Permission) {
  return Boolean(user && (PERMISSIONS[permission] as readonly string[]).includes(user.role));
}

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrateur",
  EDITOR: "Superviseur",
  AGENT: "Conseiller",
};
