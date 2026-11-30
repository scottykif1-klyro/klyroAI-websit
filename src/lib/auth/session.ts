import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "klyroia_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 heures

export type SessionPayload = { sub: string; email: string; name: string; role: "ADMIN" | "EDITOR" | "AGENT" };

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET doit contenir au moins 32 caractères.");
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT({ email: payload.email, name: payload.name, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .setIssuer("klyroia")
    .sign(secretKey());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { issuer: "klyroia", algorithms: ["HS256"] });
    if (!payload.sub || !["ADMIN", "EDITOR", "AGENT"].includes(String(payload.role))) return null;
    return { sub: payload.sub, email: String(payload.email), name: String(payload.name), role: payload.role as SessionPayload["role"] };
  } catch {
    return null;
  }
}
