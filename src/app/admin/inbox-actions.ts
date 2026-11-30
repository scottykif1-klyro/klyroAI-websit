"use server";

import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/auth/permissions";
import { errorMessage } from "@/lib/logger";
import { notifyTeam } from "@/lib/notify";
import { processConversation } from "@/lib/agent/whatsapp-agent";
import { invalidateAgentPrompt } from "@/lib/agent/whatsapp-prompt";
import { WhatsAppError } from "@/lib/whatsapp/client";
import { addSystemNote, deliverOutbound, getConversationWithContact, isWithinServiceWindow } from "@/lib/whatsapp/inbox";
import type { FormState } from "./actions";

const conversationPath = (id: string) => `/admin/conversations/${id}`;

function revalidateInbox(id?: string) {
  revalidatePath("/admin", "layout");
  if (id) revalidatePath(conversationPath(id));
}

/* ───────────────────────── Prise en charge humaine ───────────────────────── */

/** Un conseiller prend la conversation : l'IA est mise en pause immédiatement. */
export async function takeOverConversation(conversationId: string) {
  const me = await requirePermission("conversations.reply");
  const row = await getConversationWithContact(conversationId);
  if (!row || row.conversation.status === "CLOSED") return;
  const c = row.conversation;
  await db
    .update(schema.conversations)
    .set({ status: "HUMAN", assignedToId: c.assignedToId ?? me.id, humanTakenAt: c.humanTakenAt ?? new Date(), unread: 0 })
    .where(eq(schema.conversations.id, conversationId));
  if (c.status !== "HUMAN") await addSystemNote(conversationId, `${me.name} a pris en charge la conversation. L'agent IA est en pause.`, me.id);
  revalidateInbox(conversationId);
}

const assignSchema = z.object({ userId: z.string().uuid().or(z.literal("")) });

/** Attribution à un collaborateur (administrateurs et superviseurs). */
export async function assignConversation(conversationId: string, formData: FormData) {
  const me = await requirePermission("conversations.assign");
  const parsed = assignSchema.safeParse({ userId: formData.get("userId") ?? "" });
  if (!parsed.success) return;
  const userId = parsed.data.userId || null;
  const row = await getConversationWithContact(conversationId);
  if (!row) return;
  let assignee: { id: string; name: string } | undefined;
  if (userId) {
    [assignee] = await db
      .select({ id: schema.users.id, name: schema.users.name })
      .from(schema.users)
      .where(and(eq(schema.users.id, userId), eq(schema.users.active, true)));
    if (!assignee) return;
  }
  const toHuman = assignee && (row.conversation.status === "ACTIVE" || row.conversation.status === "HANDOFF");
  await db
    .update(schema.conversations)
    .set({
      assignedToId: assignee?.id ?? null,
      ...(toHuman ? { status: "HUMAN" as const, humanTakenAt: row.conversation.humanTakenAt ?? new Date() } : {}),
    })
    .where(eq(schema.conversations.id, conversationId));
  await addSystemNote(
    conversationId,
    assignee ? `${me.name} a attribué la conversation à ${assignee.name}.${toHuman ? " L'agent IA est en pause." : ""}` : `${me.name} a retiré l'attribution.`,
    me.id,
  );
  if (assignee && assignee.id !== me.id) {
    const name = row.contact.name || row.contact.profileName || `+${row.contact.waId}`;
    await notifyTeam({
      type: "ASSIGNED",
      title: `Conversation attribuée : ${name}`,
      body: `${me.name} vous a attribué la conversation avec ${name}.${row.conversation.handoffReason ? `\nMotif : ${row.conversation.handoffReason}` : ""}`,
      priority: row.conversation.handoffPriority,
      conversationId,
      userId: assignee.id,
      email: {
        subject: `Conversation WhatsApp attribuée — ${name}`,
        lines: [["Client", name], ["WhatsApp", `+${row.contact.waId}`], ["Motif", row.conversation.handoffReason || "—"], ["Résumé", row.conversation.handoffSummary || "—"]],
      },
    });
  }
  revalidateInbox(conversationId);
}

const replySchema = z.object({ body: z.string().trim().min(1, "Message vide.").max(4000, "4 000 caractères maximum.") });

/**
 * Réponse d'un conseiller depuis le tableau de bord, envoyée sur WhatsApp.
 * Le statut passe à HUMAN AVANT l'envoi : l'IA ne peut plus répondre en parallèle.
 */
export async function sendHumanReply(conversationId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requirePermission("conversations.reply");
  const parsed = replySchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const row = await getConversationWithContact(conversationId);
  if (!row) return { error: "Conversation introuvable." };
  const { conversation: c, contact } = row;
  if (c.status === "CLOSED") return { error: "Cette conversation est terminée. Le prochain message du client ouvrira une nouvelle conversation." };
  if (!isWithinServiceWindow(contact.lastInboundAt)) {
    return { error: "Plus de 24 h depuis le dernier message du client : WhatsApp n'autorise plus de message libre. Le client doit vous réécrire (ou un modèle de message approuvé par Meta est nécessaire)." };
  }
  await db
    .update(schema.conversations)
    .set({
      status: "HUMAN",
      assignedToId: c.assignedToId ?? me.id,
      humanTakenAt: c.humanTakenAt ?? new Date(),
      firstHumanReplyAt: c.firstHumanReplyAt ?? new Date(),
      unread: 0,
    })
    .where(eq(schema.conversations.id, conversationId));
  if (c.status === "ACTIVE" || c.status === "HANDOFF") {
    await addSystemNote(conversationId, `${me.name} a pris en charge la conversation. L'agent IA est en pause.`, me.id);
  }
  try {
    await deliverOutbound({ conversationId, to: contact.waId, text: parsed.data.body, sender: "HUMAN", authorId: me.id });
  } catch (err) {
    revalidateInbox(conversationId);
    if (err instanceof WhatsAppError && err.isOutsideWindow) return { error: "Fenêtre de 24 h expirée : le client doit vous réécrire avant qu'un message libre puisse être envoyé." };
    if (err instanceof WhatsAppError && err.isAuthError) return { error: "Jeton d'accès WhatsApp invalide ou expiré : un administrateur doit le renouveler dans Configuration." };
    return { error: `Envoi impossible : ${errorMessage(err)}` };
  }
  revalidateInbox(conversationId);
  return { ok: true };
}

/** Fin de l'intervention humaine : l'agent IA reprend la conversation. */
export async function reactivateAi(conversationId: string) {
  const me = await requirePermission("conversations.reply");
  const row = await getConversationWithContact(conversationId);
  if (!row || row.conversation.status === "ACTIVE" || row.conversation.status === "CLOSED") return;
  // Permission : superviseurs et administrateurs, ou le conseiller à qui la conversation est attribuée.
  if (!can(me, "conversations.reactivateAi") && row.conversation.assignedToId !== me.id) return;
  // Les messages reçus pendant l'intervention humaine sont considérés comme traités.
  await db
    .update(schema.conversations)
    .set({ status: "ACTIVE", aiHandledUntil: sql`now()`, aiLockUntil: null, unread: 0 })
    .where(eq(schema.conversations.id, conversationId));
  await addSystemNote(conversationId, `${me.name} a réactivé l'agent IA.`, me.id);
  revalidateInbox(conversationId);
}

export async function closeConversation(conversationId: string) {
  const me = await requirePermission("conversations.reply");
  const [c] = await db
    .update(schema.conversations)
    .set({ status: "CLOSED", closedAt: new Date(), unread: 0, aiLockUntil: null })
    .where(and(eq(schema.conversations.id, conversationId), ne(schema.conversations.status, "CLOSED")))
    .returning();
  if (c) await addSystemNote(conversationId, `${me.name} a clôturé la conversation.`, me.id);
  revalidateInbox(conversationId);
}

export async function markConversationRead(conversationId: string) {
  await requirePermission("conversations.view");
  await db.update(schema.conversations).set({ unread: 0 }).where(eq(schema.conversations.id, conversationId));
}

/** Relance l'agent IA sur les messages restés sans réponse (après une erreur temporaire). */
export async function retryAi(conversationId: string) {
  await requirePermission("conversations.reactivateAi");
  after(() => processConversation(conversationId));
  revalidateInbox(conversationId);
}

export async function toggleBlockContact(contactId: string, conversationId: string) {
  await requirePermission("conversations.assign");
  await db.update(schema.waContacts).set({ blocked: sql`not ${schema.waContacts.blocked}` }).where(eq(schema.waContacts.id, contactId));
  revalidateInbox(conversationId);
}

/* ───────────────────────── Supervision de l'IA ───────────────────────── */

export async function flagMessage(messageId: string, formData: FormData) {
  const me = await requirePermission("conversations.view");
  const note = String(formData.get("note") ?? "").trim().slice(0, 1000);
  const [m] = await db
    .update(schema.messages)
    .set({ flagged: true, flagNote: note, flaggedById: me.id })
    .where(and(eq(schema.messages.id, messageId), eq(schema.messages.sender, "AI")))
    .returning();
  if (m) revalidateInbox(m.conversationId);
  revalidatePath("/admin/supervision");
}

export async function unflagMessage(messageId: string) {
  await requirePermission("supervision.view");
  const [m] = await db.update(schema.messages).set({ flagged: false, flagNote: "", flaggedById: null }).where(eq(schema.messages.id, messageId)).returning();
  if (m) revalidateInbox(m.conversationId);
  revalidatePath("/admin/supervision");
}

export async function rateConversation(conversationId: string, formData: FormData) {
  const me = await requirePermission("conversations.view");
  const rating = Number(formData.get("rating"));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return;
  await db
    .update(schema.conversations)
    .set({ rating, ratingNote: String(formData.get("ratingNote") ?? "").trim().slice(0, 1000), ratedById: me.id })
    .where(eq(schema.conversations.id, conversationId));
  revalidateInbox(conversationId);
}

/* ───────────────────────── CRM ───────────────────────── */

const leadSchema = z.object({
  name: z.string().trim().max(200),
  email: z.string().trim().max(200).refine((v) => !v || z.string().email().safeParse(v).success, "E-mail invalide."),
  company: z.string().trim().max(200),
  sector: z.string().trim().max(200),
  service: z.string().trim().max(300),
  budget: z.string().trim().max(200),
  need: z.string().trim().max(4000),
  notes: z.string().trim().max(10000),
  interest: z.enum(["UNKNOWN", "LOW", "MEDIUM", "HIGH"]),
  stage: z.enum(["NEW", "QUALIFIED", "QUOTE_REQUESTED", "POTENTIAL", "CUSTOMER", "SUPPORT"]),
  ownerId: z.string().uuid().or(z.literal("")),
});

export async function saveLead(leadId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requirePermission("crm.manage");
  const parsed = leadSchema.safeParse(Object.fromEntries(["name", "email", "company", "sector", "service", "budget", "need", "notes", "interest", "stage", "ownerId"].map((k) => [k, String(formData.get(k) ?? "")])));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { ownerId, ...rest } = parsed.data;
  const [lead] = await db.update(schema.leads).set({ ...rest, ownerId: ownerId || null }).where(eq(schema.leads.id, leadId)).returning();
  if (lead && rest.name) await db.update(schema.waContacts).set({ name: rest.name }).where(eq(schema.waContacts.id, lead.contactId));
  revalidatePath("/admin/crm");
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/* ───────────────────────── Notifications ───────────────────────── */

export async function markNotificationsRead(ids?: string[]) {
  const me = await requirePermission("conversations.view");
  const base = sql`not (${schema.notifications.readBy} @> ${JSON.stringify([me.id])}::jsonb)`;
  await db
    .update(schema.notifications)
    .set({ readBy: sql`${schema.notifications.readBy} || ${JSON.stringify([me.id])}::jsonb` })
    .where(ids?.length ? and(base, inArray(schema.notifications.id, ids)) : base);
  revalidatePath("/admin", "layout");
}

/* ───────────────────────── Base de connaissances ───────────────────────── */

const knowledgeSchema = z.object({
  title: z.string().trim().min(2, "Titre requis.").max(200),
  category: z.enum(["COMPANY", "SERVICE", "OFFER", "PRICING", "FAQ", "PROCESS", "POLICY", "DOCUMENT", "GENERAL"]),
  content: z.string().trim().min(2, "Contenu requis.").max(200_000, "200 000 caractères maximum par fiche."),
  position: z.coerce.number().int().min(-1000).max(1000).default(0),
});

export async function saveKnowledge(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requirePermission("knowledge.manage");
  const parsed = knowledgeSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    content: formData.get("content"),
    position: formData.get("position") || 0,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const active = formData.get("active") === "on";
  if (id) await db.update(schema.knowledgeEntries).set({ ...parsed.data, active, updatedById: me.id }).where(eq(schema.knowledgeEntries.id, id));
  else await db.insert(schema.knowledgeEntries).values({ ...parsed.data, active, source: "Saisie manuelle", updatedById: me.id });
  invalidateAgentPrompt();
  revalidatePath("/admin/connaissances");
  return { ok: true };
}

export async function toggleKnowledge(id: string, active: boolean) {
  await requirePermission("knowledge.manage");
  await db.update(schema.knowledgeEntries).set({ active }).where(eq(schema.knowledgeEntries.id, id));
  invalidateAgentPrompt();
  revalidatePath("/admin/connaissances");
}

export async function deleteKnowledge(id: string) {
  await requirePermission("knowledge.manage");
  await db.delete(schema.knowledgeEntries).where(eq(schema.knowledgeEntries.id, id));
  invalidateAgentPrompt();
  revalidatePath("/admin/connaissances");
}
