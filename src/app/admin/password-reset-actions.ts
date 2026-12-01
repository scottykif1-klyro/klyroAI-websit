"use server";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, count, desc, eq, gt, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { isMailConfigured, sendPasswordResetCode } from "@/lib/mail";
import { rateLimit } from "@/lib/rate-limit";
import { getClientInfo } from "@/lib/request";

/** Durée de validité d'un code, nombre d'essais autorisés. */
const CODE_MINUTES = 15;
const MAX_ATTEMPTS = 5;

export type ResetState = {
  step: "email" | "code" | "done";
  email?: string;
  error?: string;
  info?: string;
};

function hashCode(resetId: string, code: string) {
  const secret = process.env.AUTH_SECRET || "";
  return createHmac("sha256", secret).update(`${resetId}:${code}`).digest("hex");
}

const NEUTRAL = "Si cette adresse correspond à un compte de l'espace d'administration, un code de confirmation à 6 chiffres vient d'y être envoyé. Il est valable 15 minutes.";

/** Étape 1 : envoi d'un code à 6 chiffres à l'adresse du compte. */
export async function requestPasswordReset(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 160);
  if (!/^\S+@\S+\.\S+$/.test(email)) return { step: "email", email, error: "Saisissez une adresse e-mail valide." };

  const { ipHash } = await getClientInfo();
  if (!rateLimit(`reset-req:${ipHash}`, 5, 15 * 60 * 1000).ok || !rateLimit(`reset-req:${email}`, 3, 15 * 60 * 1000).ok) {
    return { step: "email", email, error: "Trop de demandes. Réessayez dans 15 minutes." };
  }
  if (!isMailConfigured()) {
    return { step: "email", email, error: "L'envoi d'e-mails n'est pas configuré sur le serveur : la réinitialisation est impossible pour le moment." };
  }

  try {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
    if (user && user.active) {
      // Au plus 5 codes par heure et par compte (vaut pour toutes les instances du serveur).
      const [{ n }] = await db
        .select({ n: count() })
        .from(schema.passwordResets)
        .where(and(eq(schema.passwordResets.userId, user.id), gt(schema.passwordResets.createdAt, new Date(Date.now() - 60 * 60 * 1000))));
      if (Number(n) >= 5) return { step: "email", email, error: "Trop de demandes pour ce compte. Réessayez dans une heure." };

      // Un nouveau code annule les précédents.
      await db
        .update(schema.passwordResets)
        .set({ usedAt: new Date() })
        .where(and(eq(schema.passwordResets.userId, user.id), isNull(schema.passwordResets.usedAt)));

      const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
      const [reset] = await db
        .insert(schema.passwordResets)
        .values({ userId: user.id, codeHash: "pending", expiresAt: new Date(Date.now() + CODE_MINUTES * 60 * 1000), ipHash })
        .returning({ id: schema.passwordResets.id });
      await db.update(schema.passwordResets).set({ codeHash: hashCode(reset.id, code) }).where(eq(schema.passwordResets.id, reset.id));
      await sendPasswordResetCode({ name: user.name, email: user.email }, code, CODE_MINUTES);
    } else {
      // Même durée de traitement approximative : on ne révèle pas si le compte existe.
      await bcrypt.hash("klyroia-reset-delay", 10);
    }
  } catch (err) {
    console.error("[reset] envoi du code impossible", err);
    return { step: "email", email, error: "Le code n'a pas pu être envoyé. Réessayez dans un instant." };
  }
  return { step: "code", email, info: NEUTRAL };
}

/** Étape 2 : vérification du code et choix du nouveau mot de passe. */
export async function confirmPasswordReset(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 160);
  const code = String(formData.get("code") ?? "").replace(/\D/g, "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const back = (error: string): ResetState => ({ step: "code", email, error });

  const { ipHash } = await getClientInfo();
  if (!rateLimit(`reset-code:${ipHash}`, 10, 15 * 60 * 1000).ok) return back("Trop de tentatives. Réessayez dans 15 minutes.");
  if (code.length !== 6) return back("Le code de confirmation comporte 6 chiffres.");
  if (password.length < 12) return back("Le nouveau mot de passe doit contenir au moins 12 caractères.");
  if (password.length > 200) return back("Le mot de passe est trop long.");
  if (password !== confirm) return back("Les deux mots de passe ne sont pas identiques.");

  const invalid = "Code incorrect ou expiré. Vérifiez le code reçu ou demandez-en un nouveau.";
  try {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
    if (!user || !user.active) return back(invalid);
    const [reset] = await db
      .select()
      .from(schema.passwordResets)
      .where(and(eq(schema.passwordResets.userId, user.id), isNull(schema.passwordResets.usedAt)))
      .orderBy(desc(schema.passwordResets.createdAt))
      .limit(1);
    if (!reset || reset.expiresAt.getTime() < Date.now() || reset.attempts >= MAX_ATTEMPTS) return back(invalid);

    const expected = Buffer.from(reset.codeHash, "hex");
    const given = Buffer.from(hashCode(reset.id, code), "hex");
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
      const attempts = reset.attempts + 1;
      await db
        .update(schema.passwordResets)
        .set({ attempts, ...(attempts >= MAX_ATTEMPTS ? { usedAt: new Date() } : {}) })
        .where(eq(schema.passwordResets.id, reset.id));
      return back(attempts >= MAX_ATTEMPTS ? "Trop d'essais : ce code est désactivé. Demandez un nouveau code." : invalid);
    }

    const now = new Date();
    await db.update(schema.passwordResets).set({ usedAt: now }).where(eq(schema.passwordResets.id, reset.id));
    await db
      .update(schema.users)
      .set({ passwordHash: await bcrypt.hash(password, 12), passwordChangedAt: now })
      .where(eq(schema.users.id, user.id));
  } catch (err) {
    console.error("[reset] réinitialisation impossible", err);
    return back("Une erreur technique est survenue. Réessayez dans un instant.");
  }
  return { step: "done", email };
}
