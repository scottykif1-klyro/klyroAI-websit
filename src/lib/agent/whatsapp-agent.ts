import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { and, asc, count, desc, eq, gt, isNull, lt, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import type { Message } from "@/db/schema";
import { getConfig } from "@/lib/config";
import { errorMessage, logEvent } from "@/lib/logger";
import { downloadMedia, markReadWithTyping } from "@/lib/whatsapp/client";
import { deliverOutbound, handoffToHuman } from "@/lib/whatsapp/inbox";
import { TRANSFER_LABELS } from "@/lib/whatsapp/labels";
import { buildWhatsAppSystemPrompt } from "./whatsapp-prompt";

const LOCK_SECONDS = 90;
const DEBOUNCE_MS = 1500; // regroupe les messages envoyés en rafale avant de répondre
const MAX_TOOL_ROUNDS = 4;
const HISTORY_LIMIT = 60;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

/* ─────────────── Outils mis à disposition de Claude ─────────────── */

const TRANSFER_CATEGORIES = ["CUSTOMER_REQUEST", "MANAGER_REQUEST", "PURCHASE", "QUOTE", "TECHNICAL_ISSUE", "DISSATISFACTION", "AI_UNABLE", "OTHER"] as const;

const transferSchema = z.object({
  category: z.enum(TRANSFER_CATEGORIES),
  reason: z.string().min(1).max(500),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]),
  summary: z.string().min(1).max(2000),
});

const leadSchema = z.object({
  name: z.string().max(200),
  email: z.string().max(200),
  company: z.string().max(200),
  sector: z.string().max(200),
  service: z.string().max(300),
  budget: z.string().max(200),
  need: z.string().max(2000),
  interest_level: z.enum(["UNKNOWN", "LOW", "MEDIUM", "HIGH"]),
  stage: z.enum(["NEW", "QUALIFIED", "QUOTE_REQUESTED", "POTENTIAL", "CUSTOMER", "SUPPORT"]),
});

const TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: "transfer_to_human",
    description:
      "Transfère la conversation à un conseiller humain de KlyroIA et met l'agent IA en pause. À utiliser quand le client demande un humain ou un responsable, veut acheter, demande un devis ou un rendez-vous, signale un problème technique, exprime une insatisfaction, ou quand tu ne peux pas répondre de façon fiable. Après l'appel, informe brièvement le client du transfert.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        category: { type: "string", enum: [...TRANSFER_CATEGORIES], description: "Motif principal du transfert." },
        reason: { type: "string", description: "Motif en une phrase, en français, pour l'équipe." },
        priority: { type: "string", enum: ["LOW", "NORMAL", "HIGH", "URGENT"] },
        summary: { type: "string", description: "Résumé en français de la demande du client et des informations déjà recueillies, pour le conseiller." },
      },
      required: ["category", "reason", "priority", "summary"],
    },
  },
  {
    name: "save_lead_info",
    description:
      "Enregistre ou met à jour la fiche prospect du client dans le CRM de KlyroIA. Ne renseigne que les informations explicitement données par le client ; laisse les autres champs vides (\"\"). interest_level UNKNOWN et stage NEW si rien de nouveau.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        name: { type: "string", description: "Nom du client." },
        email: { type: "string" },
        company: { type: "string", description: "Entreprise ou organisation." },
        sector: { type: "string", description: "Secteur d'activité." },
        service: { type: "string", description: "Service KlyroIA recherché." },
        budget: { type: "string", description: "Budget indiqué par le client, tel quel." },
        need: { type: "string", description: "Besoin exprimé, résumé en français." },
        interest_level: { type: "string", enum: ["UNKNOWN", "LOW", "MEDIUM", "HIGH"] },
        stage: {
          type: "string",
          enum: ["NEW", "QUALIFIED", "QUOTE_REQUESTED", "POTENTIAL", "CUSTOMER", "SUPPORT"],
          description: "NEW nouveau prospect, QUALIFIED besoin et contexte connus, QUOTE_REQUESTED devis demandé, POTENTIAL client potentiel engagé, CUSTOMER client existant, SUPPORT demande de support.",
        },
      },
      required: ["name", "email", "company", "sector", "service", "budget", "need", "interest_level", "stage"],
    },
  },
];

/** Horodatage exact (microsecondes) d'un message, lu en SQL : un Date JavaScript tronquerait à la milliseconde. */
const createdAtOf = (messageId: string) => sql`(select m2.created_at from messages m2 where m2.id = ${messageId})`;

const STAGE_RANK: Record<string, number> = { NEW: 0, SUPPORT: 1, QUALIFIED: 2, POTENTIAL: 3, QUOTE_REQUESTED: 4, CUSTOMER: 5 };

async function saveLead(contactId: string, input: z.infer<typeof leadSchema>) {
  const [lead] = await db.select().from(schema.leads).where(eq(schema.leads.contactId, contactId));
  const patch: Partial<typeof schema.leads.$inferInsert> = {};
  for (const k of ["name", "email", "company", "sector", "service", "budget", "need"] as const) {
    const v = input[k].trim();
    if (v) patch[k] = v;
  }
  if (input.interest_level !== "UNKNOWN") patch.interest = input.interest_level;
  if (!lead || STAGE_RANK[input.stage] > STAGE_RANK[lead.stage]) patch.stage = input.stage;
  if (!lead) await db.insert(schema.leads).values({ contactId, ...patch }).onConflictDoNothing();
  else if (Object.keys(patch).length) await db.update(schema.leads).set(patch).where(eq(schema.leads.id, lead.id));
  if (patch.name) await db.update(schema.waContacts).set({ name: patch.name }).where(and(eq(schema.waContacts.id, contactId), eq(schema.waContacts.name, "")));
  return Object.keys(patch).length ? `Fiche mise à jour : ${Object.keys(patch).join(", ")}.` : "Aucune nouvelle information.";
}

/* ─────────────── Historique → messages Claude ─────────────── */

async function imageBlock(m: Message): Promise<Anthropic.Beta.BetaImageBlockParam | null> {
  if (m.type !== "image" || !m.mediaId) return null;
  try {
    const { data, mimeType } = await downloadMedia(m.mediaId);
    const mime = mimeType.split(";")[0];
    if (!IMAGE_TYPES.has(mime) || data.length > 4_500_000) return null;
    return { type: "image", source: { type: "base64", media_type: mime as "image/jpeg", data: data.toString("base64") } };
  } catch (err) {
    await logEvent("warn", "agent", `Image non récupérée : ${errorMessage(err)}`);
    return null;
  }
}

async function buildMessages(history: Message[], pendingIds: Set<string>, authors: Map<string, string>) {
  const out: Anthropic.Beta.BetaMessageParam[] = [];
  const push = (role: "user" | "assistant", blocks: Anthropic.Beta.BetaContentBlockParam[]) => {
    const last = out[out.length - 1];
    if (last && last.role === role && Array.isArray(last.content)) last.content.push(...blocks);
    else out.push({ role, content: blocks });
  };
  let images = 0;
  for (const m of history) {
    if (m.sender === "SYSTEM") continue;
    if (m.sender === "CUSTOMER") {
      const blocks: Anthropic.Beta.BetaContentBlockParam[] = [];
      if (m.type === "image") {
        const img = pendingIds.has(m.id) && images < 3 ? await imageBlock(m) : null;
        if (img) {
          images++;
          blocks.push(img);
        } else blocks.push({ type: "text", text: "[Le client a envoyé une image]" });
      }
      if (m.type === "audio") blocks.push({ type: "text", text: "[Le client a envoyé un message vocal, que tu ne peux pas écouter : invite-le poliment à écrire sa demande.]" });
      else if (m.body) blocks.push({ type: "text", text: m.body });
      if (blocks.length) push("user", blocks);
    } else if (m.status !== "failed") {
      const text = m.sender === "HUMAN" ? `[Message envoyé par un conseiller humain de KlyroIA${authors.get(m.authorId ?? "") ? ` (${authors.get(m.authorId ?? "")})` : ""}] ${m.body}` : m.body;
      if (text.trim()) push("assistant", [{ type: "text", text }]);
    }
  }
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}

/* ─────────────── Boucle de traitement d'une conversation ─────────────── */

async function acquireLock(conversationId: string) {
  const [row] = await db
    .update(schema.conversations)
    .set({ aiLockUntil: sql`now() + make_interval(secs => ${LOCK_SECONDS})` })
    .where(
      and(
        eq(schema.conversations.id, conversationId),
        eq(schema.conversations.status, "ACTIVE"),
        or(isNull(schema.conversations.aiLockUntil), lt(schema.conversations.aiLockUntil, sql`now()`)),
      ),
    )
    .returning();
  return row ?? null;
}

async function releaseLock(conversationId: string) {
  await db.update(schema.conversations).set({ aiLockUntil: null }).where(eq(schema.conversations.id, conversationId));
}

/** Messages du client pas encore traités par l'IA (comparaison faite en SQL, à la microseconde). */
async function pendingInbound(conversationId: string) {
  return db
    .select()
    .from(schema.messages)
    .where(
      and(
        eq(schema.messages.conversationId, conversationId),
        eq(schema.messages.sender, "CUSTOMER"),
        gt(schema.messages.createdAt, sql`coalesce((select c2.ai_handled_until from conversations c2 where c2.id = ${conversationId}), '-infinity'::timestamptz)`),
      ),
    )
    .orderBy(asc(schema.messages.createdAt));
}


/**
 * Point d'entrée : génère et envoie la réponse de l'IA aux messages non traités d'une conversation.
 * - Verrou en base : un seul traitement à la fois par conversation (les autres messages sont regroupés).
 * - L'IA ne répond que si la conversation est ACTIVE ; le statut est revérifié juste avant l'envoi,
 *   pour qu'un conseiller qui reprend la main ne soit jamais contredit par l'IA.
 */
export async function processConversation(conversationId: string, depth = 0): Promise<void> {
  const conv = await acquireLock(conversationId);
  if (!conv) return;
  try {
    for (let round = 0; round < 3; round++) {
      if (round === 0) await new Promise((r) => setTimeout(r, DEBOUNCE_MS));
      const [current] = await db.select().from(schema.conversations).where(eq(schema.conversations.id, conversationId));
      if (!current || current.status !== "ACTIVE") break;
      const pending = await pendingInbound(conversationId);
      if (!pending.length) break;
      const lastPending = pending[pending.length - 1];
      const handled = await respond(current.id, current.contactId, pending, lastPending);
      if (handled) {
        await db.update(schema.conversations).set({ aiHandledUntil: createdAtOf(lastPending.id) }).where(eq(schema.conversations.id, conversationId));
      }
      // Renouvelle le verrou avant un éventuel tour supplémentaire (messages arrivés pendant la génération).
      await db.update(schema.conversations).set({ aiLockUntil: sql`now() + make_interval(secs => ${LOCK_SECONDS})` }).where(eq(schema.conversations.id, conversationId));
    }
  } catch (err) {
    await logEvent("error", "agent", `Traitement de la conversation impossible : ${errorMessage(err)}`, { conversationId });
  } finally {
    await releaseLock(conversationId);
  }
  // Les messages arrivés pendant le traitement (dont le déclencheur n'a pas obtenu le verrou) sont traités ensuite.
  // (y compris dans l'instant entre la dernière vérification et la libération du verrou).
  if (depth >= 2) return;
  const [after] = await db.select().from(schema.conversations).where(eq(schema.conversations.id, conversationId));
  if (after?.status === "ACTIVE" && (await pendingInbound(conversationId)).length) await processConversation(conversationId, depth + 1);
}

/** Renvoie true si les messages en attente ont été traités (réponse envoyée, transfert ou abandon volontaire). */
async function respond(conversationId: string, contactId: string, pending: Message[], lastPending: Message): Promise<boolean> {
  const started = Date.now();
  const config = await getConfig();
  const [contact] = await db.select().from(schema.waContacts).where(eq(schema.waContacts.id, contactId));
  if (!contact) return true;

  const fail = async (category: string, reason: string, notifyCustomer: boolean) => {
    const done = await handoffToHuman(conversationId, { category, reason, priority: "HIGH", summary: `Dernier message du client : ${lastPending.body || `[${lastPending.type}]`}` });
    if (done && notifyCustomer) await deliverOutbound({ conversationId, to: contact.waId, text: config["agent.handoffMessage"], sender: "AI" }).catch(() => {});
    return true;
  };

  if (config["agent.enabled"] !== "true") return fail("AI_DISABLED", TRANSFER_LABELS.AI_DISABLED, false);
  if (!config["anthropic.apiKey"]) {
    await logEvent("error", "agent", "Clé API Anthropic absente : conversation transférée à l'équipe.");
    return fail("AI_FAILURE", "Clé API Anthropic non configurée", true);
  }
  const [{ value: recentAi }] = await db
    .select({ value: count() })
    .from(schema.messages)
    .where(and(eq(schema.messages.conversationId, conversationId), eq(schema.messages.sender, "AI"), gt(schema.messages.createdAt, sql`now() - interval '1 hour'`)));
  if (recentAi >= Number(config["agent.maxRepliesPerHour"] || 40)) return fail("VOLUME", TRANSFER_LABELS.VOLUME, true);

  // Accusé de lecture + indicateur « en train d'écrire… » (non bloquant).
  if (lastPending.waMessageId) markReadWithTyping(lastPending.waMessageId).catch((e) => logEvent("warn", "whatsapp", `Accusé de lecture non envoyé : ${errorMessage(e)}`));

  const history = (
    await db.select().from(schema.messages).where(eq(schema.messages.conversationId, conversationId)).orderBy(desc(schema.messages.createdAt)).limit(HISTORY_LIMIT)
  ).reverse();
  const authorIds = [...new Set(history.map((m) => m.authorId).filter(Boolean))] as string[];
  const authors = new Map<string, string>();
  for (const id of authorIds) {
    const [u] = await db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, id));
    if (u) authors.set(id, u.name.split(" ")[0]);
  }
  const messages = await buildMessages(history, new Set(pending.map((m) => m.id)), authors);
  if (!messages.length || messages[messages.length - 1].role !== "user") return true;

  const [lead] = await db.select().from(schema.leads).where(eq(schema.leads.contactId, contactId));
  const [{ value: previousConversations }] = await db
    .select({ value: count() })
    .from(schema.conversations)
    .where(and(eq(schema.conversations.contactId, contactId), eq(schema.conversations.status, "CLOSED")));
  const now = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Kinshasa" }).format(new Date());
  const leadFacts = lead
    ? Object.entries({ Nom: lead.name, "E-mail": lead.email, Entreprise: lead.company, Secteur: lead.sector, "Service recherché": lead.service, Budget: lead.budget, Besoin: lead.need, "Statut commercial": lead.stage })
        .filter(([, v]) => v)
        .map(([k, v]) => `${k} : ${v}`)
        .join(" ; ")
    : "";
  const context = `## Contexte de cette conversation
- Date et heure à Kinshasa : ${now}
- Numéro WhatsApp du client : +${contact.waId}${contact.profileName ? ` ; nom de profil WhatsApp : ${contact.profileName}` : ""}
- ${previousConversations ? `Client déjà connu (${previousConversations} conversation(s) précédente(s) terminée(s)).` : "Premier échange avec ce numéro."}
- Fiche CRM actuelle : ${leadFacts || "vide"}`;

  const system = await buildWhatsAppSystemPrompt(config["agent.name"], config["agent.instructions"]);
  const client = new Anthropic({ apiKey: config["anthropic.apiKey"], maxRetries: 2, timeout: 45_000 });
  const texts: string[] = [];
  let transferred = false;

  try {
    for (let i = 0; i < MAX_TOOL_ROUNDS; i++) {
      const response = await client.beta.messages.create({
        model: config["agent.model"] || "claude-opus-5-5",
        max_tokens: 8000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: (["low", "medium", "high"].includes(config["agent.effort"]) ? config["agent.effort"] : "low") as "low" },
        system: [
          { type: "text", text: system, cache_control: { type: "ephemeral" } },
          { type: "text", text: context },
        ],
        tools: TOOLS,
        messages,
      });

      if (response.stop_reason === "refusal") {
        await logEvent("warn", "agent", "Réponse refusée par le modèle : transfert à l'équipe.", { conversationId, category: response.stop_details?.category });
        return fail("AI_UNABLE", "Le modèle n'a pas pu répondre à cette demande", true);
      }
      for (const b of response.content) if (b.type === "text" && b.text.trim()) texts.push(b.text.trim());
      const toolUses = response.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
      if (response.stop_reason !== "tool_use" || !toolUses.length) break;

      messages.push({ role: "assistant", content: response.content });
      const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
      for (const tu of toolUses) {
        try {
          if (tu.name === "transfer_to_human") {
            const input = transferSchema.parse(tu.input);
            transferred = (await handoffToHuman(conversationId, input)) || transferred;
            results.push({ type: "tool_result", tool_use_id: tu.id, content: "Transfert enregistré : l'équipe est notifiée. Informe le client en une ou deux phrases, puis arrête-toi." });
          } else if (tu.name === "save_lead_info") {
            results.push({ type: "tool_result", tool_use_id: tu.id, content: await saveLead(contactId, leadSchema.parse(tu.input)) });
          } else {
            results.push({ type: "tool_result", tool_use_id: tu.id, content: "Outil inconnu.", is_error: true });
          }
        } catch (err) {
          results.push({ type: "tool_result", tool_use_id: tu.id, content: `Erreur : ${errorMessage(err)}`, is_error: true });
        }
      }
      messages.push({ role: "user", content: results });
    }
  } catch (err) {
    const detail =
      err instanceof Anthropic.AuthenticationError
        ? "clé API Anthropic invalide"
        : err instanceof Anthropic.RateLimitError
          ? "limite de débit de l'API Anthropic atteinte"
          : err instanceof Anthropic.APIError
            ? `erreur API Anthropic ${err.status} : ${err.message}`
            : errorMessage(err);
    await logEvent("error", "agent", `Génération impossible (${detail}) : conversation transférée.`, { conversationId });
    return fail("AI_FAILURE", `Erreur de l'agent IA : ${detail}`, true);
  }

  let reply = texts.join("\n\n").trim();
  if (!reply && transferred) reply = config["agent.handoffMessage"];
  if (!reply) {
    await logEvent("warn", "agent", "Réponse vide du modèle : transfert à l'équipe.", { conversationId });
    return fail("AI_UNABLE", "L'agent IA n'a produit aucune réponse", true);
  }

  // Dernière vérification avant l'envoi : un conseiller a-t-il repris la main, un nouveau message est-il arrivé ?
  const [fresh] = await db.select().from(schema.conversations).where(eq(schema.conversations.id, conversationId));
  if (!fresh) return true;
  if (!transferred && fresh.status !== "ACTIVE") return true; // un humain a pris la main : on ne répond pas
  if (!transferred) {
    const newer = await db
      .select({ id: schema.messages.id })
      .from(schema.messages)
      .where(and(eq(schema.messages.conversationId, conversationId), eq(schema.messages.sender, "CUSTOMER"), gt(schema.messages.createdAt, createdAtOf(lastPending.id))))
      .limit(1);
    if (newer.length) return false; // régénère en tenant compte du nouveau message
  }
  try {
    await deliverOutbound({ conversationId, to: contact.waId, text: reply, sender: "AI", latencyMs: Math.max(Date.now() - new Date(lastPending.createdAt).getTime(), Date.now() - started) });
  } catch (err) {
    // Envoi impossible (jeton expiré, numéro non enregistré…) : l'équipe reprend la main.
    if (!transferred) await fail("AI_FAILURE", `Réponse de l'IA non distribuée par WhatsApp : ${errorMessage(err)}`, false);
  }
  return true;
}
