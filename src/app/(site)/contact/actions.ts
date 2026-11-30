"use server";

import { and, count, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { isMailConfigured, sendContactNotification } from "@/lib/mail";
import { rateLimit } from "@/lib/rate-limit";
import { getClientInfo } from "@/lib/request";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "email" | "phone" | "company" | "service" | "message" | "consent", string>>;
  values?: Record<string, string>;
};

const schemaContact = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom complet.").max(120),
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide.").max(160),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine((v) => v === "" || /^[+()\d\s.-]{6,}$/.test(v), "Numéro de téléphone invalide."),
  company: z.string().trim().max(160),
  service: z.string().trim().min(1, "Sélectionnez le type de service recherché.").max(160),
  message: z.string().trim().min(20, "Décrivez votre projet en quelques phrases (20 caractères minimum).").max(5000),
  consent: z.literal("on", { message: "Votre accord est nécessaire pour traiter votre demande." }),
});

const MIN_FILL_MS = 3000;

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = Object.fromEntries(
    ["name", "email", "phone", "company", "service", "message"].map((k) => [k, String(formData.get(k) ?? "")]),
  );

  // 1) Anti-spam : champ piège invisible et délai minimal de saisie
  const honeypot = String(formData.get("website") ?? "");
  const startedAt = Number(formData.get("startedAt") ?? 0);
  if (honeypot || !startedAt || Date.now() - startedAt < MIN_FILL_MS) {
    // Réponse neutre : on ne révèle pas la détection aux robots.
    return { status: "success", message: "Merci, votre demande a bien été envoyée." };
  }

  // 2) Limitation du débit par visiteur
  const client = await getClientInfo();
  const limit = rateLimit(`contact:${client.ipHash}`, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    return { status: "error", values, message: "Trop de demandes envoyées. Merci de réessayer dans quelques minutes ou de nous écrire sur WhatsApp." };
  }

  try {
    const since = new Date(Date.now() - 15 * 60 * 1000);
    const [{ value: recent }] = await db
      .select({ value: count() })
      .from(schema.contactRequests)
      .where(and(eq(schema.contactRequests.ipHash, client.ipHash), gt(schema.contactRequests.createdAt, since)));
    if (recent >= 5) {
      return { status: "error", values, message: "Trop de demandes envoyées. Merci de réessayer dans quelques minutes ou de nous écrire sur WhatsApp." };
    }
  } catch (err) {
    console.error("[contact] vérification de la limite impossible", err);
  }

  // 3) Validation
  const parsed = schemaContact.safeParse({ ...values, consent: formData.get("consent") ?? "" });
  if (!parsed.success) {
    const errors: ContactState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<ContactState["errors"]>;
      if (!errors[key]) errors[key] = issue.message;
    }
    return { status: "error", values, errors, message: "Merci de corriger les champs indiqués." };
  }
  const { consent: _consent, ...data } = parsed.data;
  const links = (data.message.match(/https?:\/\//g) ?? []).length;
  if (links > 5) {
    return { status: "error", values, message: "Votre message contient trop de liens." };
  }

  // 4) Enregistrement en base (la demande n'est jamais perdue)
  let saved;
  try {
    [saved] = await db
      .insert(schema.contactRequests)
      .values({ ...data, ipHash: client.ipHash, userAgent: client.userAgent })
      .returning();
  } catch (err) {
    console.error("[contact] enregistrement impossible", err);
    return { status: "error", values, message: "Une erreur technique est survenue. Merci de réessayer ou de nous contacter par e-mail ou WhatsApp." };
  }

  // 5) Transmission par e-mail à l'adresse officielle
  if (isMailConfigured()) {
    try {
      await sendContactNotification(saved);
      await db.update(schema.contactRequests).set({ emailSent: true }).where(eq(schema.contactRequests.id, saved.id));
    } catch (err) {
      console.error("[contact] e-mail non transmis", err);
      await db
        .update(schema.contactRequests)
        .set({ emailError: String(err instanceof Error ? err.message : err).slice(0, 500) })
        .where(eq(schema.contactRequests.id, saved.id));
    }
  } else {
    console.warn("[contact] SMTP non configuré : demande enregistrée en base uniquement.");
  }

  return { status: "success", message: "Merci ! Votre demande a bien été envoyée. Notre équipe vous répondra dans les meilleurs délais." };
}
