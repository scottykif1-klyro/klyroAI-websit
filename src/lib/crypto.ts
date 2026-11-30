import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Chiffrement des identifiants stockés en base (AES-256-GCM).
 * Clé dérivée de CONFIG_ENCRYPTION_KEY (recommandé) ou, à défaut, de AUTH_SECRET.
 * Attention : changer cette clé rend illisibles les identifiants déjà enregistrés (il suffit de les ressaisir).
 */
function key() {
  const material = process.env.CONFIG_ENCRYPTION_KEY || process.env.AUTH_SECRET;
  if (!material || material.length < 32) throw new Error("CONFIG_ENCRYPTION_KEY (ou AUTH_SECRET) doit contenir au moins 32 caractères.");
  return createHash("sha256").update(`klyroia-config:${material}`).digest();
}

export function encrypt(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return `v1:${iv.toString("base64")}:${cipher.getAuthTag().toString("base64")}:${data.toString("base64")}`;
}

export function decrypt(payload: string) {
  const [v, iv, tag, data] = payload.split(":");
  if (v !== "v1" || !iv || !tag || data === undefined) throw new Error("Format chiffré inconnu.");
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64")), decipher.final()]).toString("utf8");
}

export function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function randomToken(bytes = 24) {
  return randomBytes(bytes).toString("base64url");
}

/** Masque un secret pour l'affichage : « ••••••••a1B2 ». */
export function mask(value: string) {
  if (!value) return "";
  return `••••••••${value.slice(-4)}`;
}
