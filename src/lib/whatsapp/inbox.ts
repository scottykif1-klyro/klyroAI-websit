import "server-only";
import { and, asc, desc, eq, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { errorMessage, logEvent } from "@/lib/logger";
import { notifyTeam, PRIORITY_LABELS } from "@/lib/notify";
import { sendText, splitForWhatsApp, WhatsAppError } from "./client";
import { describeInbound, type WaInboundMessage, type WaStatus } from "./webhook";

const preview = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, 160);
const STATUS_RANK: Record<string, number> = { pending: 0, sent: 1, delivered: 2, read: 3, failed: 4 };

/** Conversation ouverte du contact, créée si nécessaire (une seule à la fois, garantie par un index unique). */
async function openConversationFor(contactId: string) {
  const find = () =>
    db
      .select()
      .from(schema.conversations)
      .where(and(eq(schema.conversations.contactId, contactId), ne(schema.conversations.status, "CLOSED")))
      .limit(1);
  const [existing] = await find();
  if (existing) return existing;
  const [created] = await db.insert(schema.conversations).values({ contactId }).onConflictDoNothing().returning();
  return created ?? (await find())[0];
}

/**
 * Enregistre un message entrant. Idempotent : Meta peut renvoyer plusieurs fois le même webhook,
 * l'identifiant WhatsApp (wamid) est unique en base, un doublon est ignoré.
 * Renvoie la conversation si le message est nouveau, sinon null.
 */
export async function ingestInbound(m: WaInboundMessage, profileName: string) {
  if (m.type === "reaction") return null; // les réactions (emoji) ne déclenchent rien
  const waId = m.from.replace(/\D/g, "");
  const now = new Date();
  const [contact] = await db
    .insert(schema.waContacts)
    .values({ waId, profileName: profileName.slice(0, 200), lastInboundAt: now })
    .onConflictDoUpdate({
      target: schema.waContacts.waId,
      set: { lastInboundAt: now, ...(profileName ? { profileName: profileName.slice(0, 200) } : {}) },
    })
    .returning();
  if (contact.blocked) return null;

  const conversation = await openConversationFor(contact.id);
  const { body, mediaId, mediaMime } = describeInbound(m);
  const waTimestamp = new Date(Number(m.timestamp) * 1000 || Date.now());
  const [msg] = await db
    .insert(schema.messages)
    .values({
      conversationId: conversation.id,
      direction: "IN",
      sender: "CUSTOMER",
      waMessageId: m.id,
      type: m.type,
      body: body.slice(0, 10000),
      mediaId,
      mediaMime,
      status: "received",
      waTimestamp,
    })
    .onConflictDoNothing()
    .returning();
  if (!msg) return null; // doublon

  await db
    .update(schema.conversations)
    .set({
      lastMessageAt: now,
      lastInboundAt: now,
      lastMessagePreview: preview(body || `[${m.type}]`),
      unread: sql`${schema.conversations.unread} + 1`,
    })
    .where(eq(schema.conversations.id, conversation.id));

  // Fiche CRM créée automatiquement au premier contact.
  const [lead] = await db
    .insert(schema.leads)
    .values({ contactId: contact.id, name: profileName.slice(0, 200) })
    .onConflictDoNothing()
    .returning();
  if (lead) {
    await notifyTeam({
      type: "NEW_LEAD",
      title: `Nouveau contact WhatsApp : ${profileName || `+${waId}`}`,
      body: preview(body),
      conversationId: conversation.id,
      email: { subject: `Nouveau prospect WhatsApp — ${profileName || `+${waId}`}`, lines: [["Nom", profileName || "—"], ["WhatsApp", `+${waId}`], ["Message", body]] },
    });
  }
  return { conversation: { ...conversation }, message: msg, contact };
}

/** Met à jour le statut d'un message sortant (envoyé, distribué, lu, échec). Les statuts ne régressent jamais. */
export async function applyStatus(s: WaStatus) {
  const [msg] = await db.select().from(schema.messages).where(eq(schema.messages.waMessageId, s.id)).limit(1);
  if (!msg) return;
  if ((STATUS_RANK[s.status] ?? -1) <= (STATUS_RANK[msg.status] ?? -1) && s.status !== "failed") return;
  const error = s.errors?.map((e) => `${e.code} ${e.title ?? ""} ${e.error_data?.details ?? e.message ?? ""}`.trim()).join(" ; ") ?? "";
  await db.update(schema.messages).set({ status: s.status, ...(error ? { error } : {}) }).where(eq(schema.messages.id, msg.id));
  if (s.status === "failed") await logEvent("error", "whatsapp", `Échec de distribution du message ${s.id}`, { error, recipient: s.recipient_id });
}

/** Ajoute un événement interne visible dans le fil (transfert, reprise par un conseiller, réactivation de l'IA…). */
export async function addSystemNote(conversationId: string, body: string, authorId?: string | null) {
  await db.insert(schema.messages).values({ conversationId, direction: "OUT", sender: "SYSTEM", body, status: "internal", authorId: authorId ?? null });
}

/** Le client peut-il recevoir un message libre ? (fenêtre de service client de 24 h depuis son dernier message) */
export function isWithinServiceWindow(lastInboundAt: Date | null) {
  return Boolean(lastInboundAt && Date.now() - new Date(lastInboundAt).getTime() < 24 * 60 * 60 * 1000 - 60_000);
}

/** Envoie un message sortant (IA ou conseiller) et l'enregistre, découpé si nécessaire. */
export async function deliverOutbound(opts: {
  conversationId: string;
  to: string;
  text: string;
  sender: "AI" | "HUMAN";
  authorId?: string | null;
  latencyMs?: number | null;
}) {
  const parts = splitForWhatsApp(opts.text);
  const sent: string[] = [];
  for (const part of parts) {
    const [row] = await db
      .insert(schema.messages)
      .values({
        conversationId: opts.conversationId,
        direction: "OUT",
        sender: opts.sender,
        authorId: opts.authorId ?? null,
        body: part,
        status: "pending",
        latencyMs: sent.length === 0 ? (opts.latencyMs ?? null) : null,
      })
      .returning();
    try {
      const waMessageId = await sendText(opts.to, part);
      await db.update(schema.messages).set({ waMessageId, status: "sent" }).where(eq(schema.messages.id, row.id));
      sent.push(waMessageId);
    } catch (err) {
      const msg = errorMessage(err);
      await db.update(schema.messages).set({ status: "failed", error: msg.slice(0, 1000) }).where(eq(schema.messages.id, row.id));
      await logEvent("error", "whatsapp", `Envoi impossible vers +${opts.to} : ${msg}`, {
        conversationId: opts.conversationId,
        code: err instanceof WhatsAppError ? err.code : undefined,
      });
      throw err;
    }
  }
  await db
    .update(schema.conversations)
    .set({ lastMessageAt: new Date(), lastMessagePreview: preview(opts.text) })
    .where(eq(schema.conversations.id, opts.conversationId));
  return sent;
}

/** Texte de l'historique pour les e-mails et les notifications. */
export async function conversationTranscript(conversationId: string, limit = 30) {
  const rows = await db
    .select()
    .from(schema.messages)
    .where(eq(schema.messages.conversationId, conversationId))
    .orderBy(desc(schema.messages.createdAt))
    .limit(limit);
  const label = { CUSTOMER: "Client", AI: "Agent IA", HUMAN: "Conseiller", SYSTEM: "Système" } as const;
  return rows
    .reverse()
    .map((m) => `[${new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Kinshasa" }).format(m.createdAt)}] ${label[m.sender]} : ${m.body}`)
    .join("\n");
}

/**
 * Transfert vers un humain : l'IA est mise en pause (statut HANDOFF), l'équipe est notifiée
 * (tableau de bord + e-mail) avec le résumé, le motif, la priorité et l'historique.
 * Ne fait rien si la conversation est déjà prise en charge par un humain.
 */
export async function handoffToHuman(conversationId: string, input: { category: string; reason: string; priority: "LOW" | "NORMAL" | "HIGH" | "URGENT"; summary: string }) {
  const [conv] = await db
    .update(schema.conversations)
    .set({
      status: "HANDOFF",
      handoffCategory: input.category.slice(0, 60),
      handoffReason: input.reason.slice(0, 1000),
      handoffPriority: input.priority,
      handoffSummary: input.summary.slice(0, 3000),
      handoffAt: new Date(),
    })
    .where(and(eq(schema.conversations.id, conversationId), eq(schema.conversations.status, "ACTIVE")))
    .returning();
  if (!conv) return false;
  await addSystemNote(conversationId, `Conversation transférée à l'équipe — motif : ${input.reason} (priorité ${PRIORITY_LABELS[input.priority].toLowerCase()}). L'agent IA est en pause.`);

  const [contact] = await db.select().from(schema.waContacts).where(eq(schema.waContacts.id, conv.contactId));
  const [last] = await db
    .select()
    .from(schema.messages)
    .where(and(eq(schema.messages.conversationId, conversationId), eq(schema.messages.sender, "CUSTOMER")))
    .orderBy(desc(schema.messages.createdAt))
    .limit(1);
  const name = contact?.name || contact?.profileName || "Client";
  await notifyTeam({
    type: "HANDOFF",
    title: `Intervention demandée : ${name}`,
    body: `${input.reason}\n\nRésumé : ${input.summary}\n\nDernier message : ${last?.body ?? "—"}`,
    priority: input.priority,
    conversationId,
    email: {
      subject: `[${PRIORITY_LABELS[input.priority]}] Conversation WhatsApp à reprendre — ${name}`,
      lines: [
        ["Client", name],
        ["WhatsApp", `+${contact?.waId ?? ""}`],
        ["Motif du transfert", input.reason],
        ["Priorité", PRIORITY_LABELS[input.priority]],
        ["Résumé de la demande", input.summary],
        ["Dernier message", last?.body ?? "—"],
      ],
      history: await conversationTranscript(conversationId),
    },
  });
  return true;
}

export async function getConversationWithContact(conversationId: string) {
  const [row] = await db
    .select({ conversation: schema.conversations, contact: schema.waContacts })
    .from(schema.conversations)
    .innerJoin(schema.waContacts, eq(schema.waContacts.id, schema.conversations.contactId))
    .where(eq(schema.conversations.id, conversationId))
    .limit(1);
  return row ?? null;
}

export async function listMessages(conversationId: string) {
  return db.select().from(schema.messages).where(eq(schema.messages.conversationId, conversationId)).orderBy(asc(schema.messages.createdAt));
}

