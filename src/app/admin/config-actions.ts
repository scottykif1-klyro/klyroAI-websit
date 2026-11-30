"use server";

import Anthropic from "@anthropic-ai/sdk";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { CONFIG_FIELDS, getConfig, saveConfig, type ConfigKey } from "@/lib/config";
import { randomToken } from "@/lib/crypto";
import { errorMessage, logEvent } from "@/lib/logger";
import { invalidateAgentPrompt, KNOWLEDGE_CATEGORIES } from "@/lib/agent/whatsapp-prompt";
import { getPhoneNumberInfo, getSubscribedApps, registerPhoneNumber, subscribeAppToWaba } from "@/lib/whatsapp/client";
import type { FormState } from "./actions";

export type TestState = FormState & { details?: [string, string][] };

const SECTIONS: Record<string, ConfigKey[]> = {
  whatsapp: ["whatsapp.phoneNumberId", "whatsapp.wabaId", "whatsapp.accessToken", "whatsapp.appSecret", "whatsapp.verifyToken", "whatsapp.apiVersion"],
  anthropic: ["anthropic.apiKey", "agent.model", "agent.effort"],
  agent: ["agent.enabled", "agent.name", "agent.instructions", "agent.handoffMessage", "agent.maxRepliesPerHour"],
  notifications: ["notify.emails", "notify.emailOnHandoff", "notify.emailOnNewLead"],
};
const CHECKBOXES = new Set<ConfigKey>(["agent.enabled", "notify.emailOnHandoff", "notify.emailOnNewLead"]);

/**
 * Enregistre une section de configuration. Un champ secret laissé vide conserve la valeur actuelle
 * (les secrets ne sont jamais renvoyés au navigateur) ; cocher « effacer » le supprime.
 */
export async function saveConfigSection(section: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requirePermission("settings.manage");
  const keys = SECTIONS[section];
  if (!keys) return { error: "Section inconnue." };
  const entries: Partial<Record<ConfigKey, string>> = {};
  for (const key of keys) {
    if (CHECKBOXES.has(key)) {
      entries[key] = formData.get(key) === "on" ? "true" : "false";
      continue;
    }
    const value = String(formData.get(key) ?? "").trim();
    if (CONFIG_FIELDS[key].secret) {
      if (formData.get(`${key}__clear`) === "on") entries[key] = "";
      else if (value) entries[key] = value;
      continue;
    }
    entries[key] = value.slice(0, 20000);
  }
  // Validations
  const digits = (k: ConfigKey) => entries[k] && !/^\d{5,30}$/.test(entries[k]!);
  if (digits("whatsapp.phoneNumberId")) return { error: "Phone Number ID : identifiant numérique attendu (ce n'est pas le numéro de téléphone)." };
  if (digits("whatsapp.wabaId")) return { error: "WhatsApp Business Account ID : identifiant numérique attendu." };
  if (entries["whatsapp.apiVersion"] && !/^v\d{2}\.\d$/.test(entries["whatsapp.apiVersion"])) return { error: "Version de l'API Graph invalide (ex. v23.0)." };
  if (entries["whatsapp.verifyToken"] && entries["whatsapp.verifyToken"].length < 16) return { error: "Jeton de vérification : 16 caractères minimum." };
  if (entries["anthropic.apiKey"] && !entries["anthropic.apiKey"].startsWith("sk-ant-")) return { error: "Clé API Anthropic invalide (elle commence par « sk-ant- »)." };
  if (entries["agent.model"] && !/^claude-[a-z0-9-]+$/.test(entries["agent.model"])) return { error: "Identifiant de modèle invalide." };
  if (entries["agent.effort"] && !["low", "medium", "high"].includes(entries["agent.effort"])) return { error: "Niveau d'effort invalide." };
  if (entries["agent.maxRepliesPerHour"] && !/^\d{1,3}$/.test(entries["agent.maxRepliesPerHour"])) return { error: "Nombre de réponses par heure invalide." };
  if (entries["notify.emails"]) {
    const bad = entries["notify.emails"].split(/[,;\s]+/).filter(Boolean).find((e) => !z.string().email().safeParse(e).success);
    if (bad) return { error: `Adresse e-mail invalide : ${bad}` };
  }
  try {
    await saveConfig(entries, me.id);
  } catch (err) {
    return { error: `Enregistrement impossible : ${errorMessage(err)}` };
  }
  await logEvent("info", "config", `${me.name} a modifié la configuration « ${section} ».`);
  invalidateAgentPrompt();
  revalidatePath("/admin/configuration");
  return { ok: true };
}

/** Génère un jeton de vérification du webhook aléatoire et l'enregistre. */
export async function generateVerifyToken() {
  const me = await requirePermission("settings.manage");
  await saveConfig({ "whatsapp.verifyToken": randomToken(24) }, me.id);
  revalidatePath("/admin/configuration");
}

export async function testWhatsApp(_prev?: TestState, _fd?: FormData): Promise<TestState> {
  await requirePermission("settings.manage");
  try {
    const info = await getPhoneNumberInfo();
    const details: [string, string][] = [
      ["Numéro", info.display_phone_number ?? "—"],
      ["Nom vérifié", info.verified_name ?? "—"],
      ["Statut du nom", info.name_status ?? "—"],
      ["Qualité", info.quality_rating ?? "—"],
      ["Vérification", info.code_verification_status ?? "—"],
      ["Plateforme", info.platform_type ?? "—"],
      ["Débit", info.throughput?.level ?? "—"],
    ];
    try {
      const apps = await getSubscribedApps();
      details.push(["Application abonnée aux webhooks", apps.data.length ? apps.data.map((a) => a.whatsapp_business_api_data?.name ?? "oui").join(", ") : "NON — cliquez sur « Abonner l'application »"]);
    } catch (err) {
      details.push(["Abonnement webhooks", `Vérification impossible : ${errorMessage(err)}`]);
    }
    await logEvent("info", "config", "Test de connexion WhatsApp réussi.");
    return { ok: true, details };
  } catch (err) {
    await logEvent("warn", "config", `Test de connexion WhatsApp échoué : ${errorMessage(err)}`);
    return { error: errorMessage(err) };
  }
}

export async function subscribeWebhooks(_prev?: TestState, _fd?: FormData): Promise<TestState> {
  await requirePermission("settings.manage");
  try {
    await subscribeAppToWaba();
    await logEvent("info", "config", "Application abonnée aux webhooks du compte WhatsApp Business.");
    return { ok: true };
  } catch (err) {
    return { error: errorMessage(err) };
  }
}

export async function registerNumber(_prev: TestState, formData: FormData): Promise<TestState> {
  await requirePermission("settings.manage");
  const pin = String(formData.get("pin") ?? "").trim();
  if (!/^\d{6}$/.test(pin)) return { error: "Le code PIN doit contenir 6 chiffres." };
  try {
    await registerPhoneNumber(pin);
    await logEvent("info", "config", "Numéro enregistré auprès de la WhatsApp Cloud API.");
    return { ok: true };
  } catch (err) {
    return { error: errorMessage(err) };
  }
}

export async function testAnthropic(_prev?: TestState, _fd?: FormData): Promise<TestState> {
  await requirePermission("settings.manage");
  const c = await getConfig();
  if (!c["anthropic.apiKey"]) return { error: "Aucune clé API Anthropic configurée." };
  try {
    const client = new Anthropic({ apiKey: c["anthropic.apiKey"], maxRetries: 1, timeout: 30_000 });
    const model = await client.models.retrieve(c["agent.model"] || "claude-opus-5-5");
    return { ok: true, details: [["Modèle", `${model.display_name} (${model.id})`], ["Clé", "valide"]] };
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) return { error: "Clé API invalide." };
    if (err instanceof Anthropic.NotFoundError) return { error: "Modèle introuvable ou non accessible avec cette clé." };
    return { error: errorMessage(err) };
  }
}

/* ───────────────────────── Import de documents dans la base de connaissances ───────────────────────── */

const MAX_IMPORT = 4 * 1024 * 1024;

function htmlToText(html: string) {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Transcription d'un PDF en texte par Claude (lecture native des PDF par l'API). */
async function pdfToText(data: Buffer) {
  const c = await getConfig();
  if (!c["anthropic.apiKey"]) throw new Error("L'import de PDF nécessite la clé API Anthropic.");
  const client = new Anthropic({ apiKey: c["anthropic.apiKey"], timeout: 120_000 });
  const stream = client.messages.stream({
    model: c["agent.model"] || "claude-opus-5-5",
    max_tokens: 64000,
    output_config: { effort: "low" },
    messages: [
      {
        role: "user",
        content: [
          { type: "document", source: { type: "base64", media_type: "application/pdf", data: data.toString("base64") } },
          {
            type: "text",
            text: "Transcris fidèlement et intégralement le contenu textuel de ce document en Markdown simple (titres, listes, tableaux). N'ajoute, ne résume et ne commente rien. Réponds uniquement avec la transcription.",
          },
        ],
      },
    ],
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === "refusal") throw new Error("Le document n'a pas pu être lu.");
  const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
  if (msg.stop_reason === "max_tokens") throw new Error("Document trop long : découpez-le en plusieurs fichiers.");
  return text;
}

export async function importKnowledge(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requirePermission("knowledge.manage");
  const file = formData.get("file");
  const category = String(formData.get("category") ?? "DOCUMENT");
  if (!(file instanceof File) || !file.size) return { error: "Sélectionnez un fichier." };
  if (file.size > MAX_IMPORT) return { error: "Fichier trop volumineux (4 Mo maximum)." };
  if (!(category in KNOWLEDGE_CATEGORIES)) return { error: "Catégorie invalide." };
  const name = file.name.slice(0, 200);
  const ext = name.toLowerCase().split(".").pop() ?? "";
  const buf = Buffer.from(await file.arrayBuffer());
  let content: string;
  try {
    if (ext === "pdf" || buf.subarray(0, 5).toString() === "%PDF-") content = await pdfToText(buf);
    else if (["txt", "md", "markdown", "csv", "json", "tsv"].includes(ext)) content = buf.toString("utf8");
    else if (["html", "htm"].includes(ext)) content = htmlToText(buf.toString("utf8"));
    else return { error: "Format non pris en charge : PDF, TXT, Markdown, CSV, JSON ou HTML. (Pour un fichier Word, exportez-le d'abord en PDF.)" };
  } catch (err) {
    return { error: `Lecture du fichier impossible : ${errorMessage(err)}` };
  }
  content = content.replace(/\u0000/g, "").trim();
  if (content.length < 2) return { error: "Le fichier ne contient pas de texte exploitable." };
  if (content.length > 200_000) return { error: "Le texte extrait dépasse 200 000 caractères : découpez le document." };
  const title = String(formData.get("title") ?? "").trim().slice(0, 200) || name.replace(/\.[^.]+$/, "");
  await db.insert(schema.knowledgeEntries).values({ title, category, content, source: `Fichier : ${name}`, updatedById: me.id });
  await logEvent("info", "knowledge", `${me.name} a importé « ${name} » dans la base de connaissances.`);
  invalidateAgentPrompt();
  revalidatePath("/admin/connaissances");
  return { ok: true };
}
