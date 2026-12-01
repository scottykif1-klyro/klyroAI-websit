import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSession, verifySession, type SessionPayload } from "./session";

export async function createSession(user: SessionPayload) {
  const token = await signSession(user);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Renvoie l'utilisateur connecté (vérifié en base : compte actif et rôle à jour). */
export async function getCurrentUser() {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, session.sub)).limit(1);
  if (!user || !user.active) return null;
  // Après une réinitialisation du mot de passe, les sessions ouvertes auparavant ne sont plus valables.
  if (user.passwordChangedAt && (session.iat ?? 0) * 1000 < user.passwordChangedAt.getTime() - 1000) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export async function requireUser(role?: "ADMIN") {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (role === "ADMIN" && user.role !== "ADMIN") redirect("/admin?erreur=permission");
  return user;
}
