import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { can, type Permission } from "@/lib/auth/permissions";

/** Pour les routes API de l'administration (non couvertes par proxy.ts) : session + permission. */
export async function apiUser(permission: Permission) {
  const user = await getCurrentUser();
  if (!user) return { user: null, response: Response.json({ error: "Non authentifié." }, { status: 401 }) } as const;
  if (!can(user, permission)) return { user: null, response: Response.json({ error: "Accès refusé." }, { status: 403 }) } as const;
  return { user, response: null } as const;
}
