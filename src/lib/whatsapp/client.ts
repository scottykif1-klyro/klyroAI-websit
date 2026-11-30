import "server-only";
import { getConfig, type AppConfig } from "@/lib/config";

/**
 * Client officiel WhatsApp Business Cloud API (Meta Graph API).
 * Gestion des erreurs : nouvelles tentatives avec attente progressive sur les erreurs temporaires
 * (limites de débit, erreurs serveur, coupures réseau).
 */
export class WhatsAppError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: number,
    readonly subcode?: number,
    readonly fbtraceId?: string,
  ) {
    super(message);
    this.name = "WhatsAppError";
  }
  /** Fenêtre de 24 h expirée : un message libre n'est plus autorisé (modèle de message requis). */
  get isOutsideWindow() {
    return this.code === 131047;
  }
  get isAuthError() {
    return this.code === 190 || this.status === 401;
  }
}

// Codes Meta temporaires : 1, 2 (service), 4, 80007, 130429 (débit), 131000 (erreur inconnue), 133004 (serveur indisponible)
const TRANSIENT_CODES = new Set([1, 2, 4, 80007, 130429, 131000, 133004]);
const WA_TEXT_LIMIT = 4096;

// Surcharge réservée aux tests automatisés (serveur Meta simulé). Ne pas définir en production.
const GRAPH_BASE = (process.env.WHATSAPP_GRAPH_BASE_URL || "https://graph.facebook.com").replace(/\/$/, "");

function graphUrl(c: AppConfig, path: string) {
  return `${GRAPH_BASE}/${c["whatsapp.apiVersion"] || "v23.0"}/${path}`;
}

async function graph<T>(path: string, init: { method?: string; body?: unknown } = {}, config?: AppConfig): Promise<T> {
  const c = config ?? (await getConfig());
  const token = c["whatsapp.accessToken"];
  if (!token) throw new WhatsAppError("Jeton d'accès WhatsApp non configuré.", 0);
  let lastErr: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
    let res: Response;
    try {
      res = await fetch(graphUrl(c, path), {
        method: init.method ?? "GET",
        headers: { Authorization: `Bearer ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
        body: init.body ? JSON.stringify(init.body) : undefined,
        signal: AbortSignal.timeout(15_000),
        cache: "no-store",
      });
    } catch (err) {
      lastErr = new WhatsAppError(`Meta injoignable : ${err instanceof Error ? err.message : err}`, 0);
      continue;
    }
    const json = (await res.json().catch(() => ({}))) as { error?: { message?: string; code?: number; error_subcode?: number; fbtrace_id?: string; error_data?: { details?: string } } };
    if (res.ok && !json.error) return json as T;
    const e = json.error ?? {};
    const detail = e.error_data?.details ? ` (${e.error_data.details})` : "";
    lastErr = new WhatsAppError(`${e.message || `HTTP ${res.status}`}${detail}`, res.status, e.code, e.error_subcode, e.fbtrace_id);
    if (!(res.status >= 500 || res.status === 429 || (e.code !== undefined && TRANSIENT_CODES.has(e.code)))) break;
  }
  throw lastErr;
}

/** Découpe un texte trop long en plusieurs messages (limite WhatsApp : 4096 caractères). */
export function splitForWhatsApp(text: string, limit = WA_TEXT_LIMIT - 96) {
  const parts: string[] = [];
  let rest = text.trim();
  while (rest.length > limit) {
    let cut = rest.lastIndexOf("\n\n", limit);
    if (cut < limit / 2) cut = rest.lastIndexOf("\n", limit);
    if (cut < limit / 2) cut = rest.lastIndexOf(". ", limit) + 1;
    if (cut < limit / 2) cut = limit;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

export async function sendText(to: string, body: string, replyToWaId?: string) {
  const c = await getConfig();
  const res = await graph<{ messages?: { id: string }[] }>(
    `${c["whatsapp.phoneNumberId"]}/messages`,
    {
      method: "POST",
      body: {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: { preview_url: true, body },
        ...(replyToWaId ? { context: { message_id: replyToWaId } } : {}),
      },
    },
    c,
  );
  const id = res.messages?.[0]?.id;
  if (!id) throw new WhatsAppError("Réponse Meta sans identifiant de message.", 200);
  return id;
}

/** Marque le message comme lu (coches bleues) et affiche « en train d'écrire… » au client. */
export async function markReadWithTyping(waMessageId: string, typing = true) {
  const c = await getConfig();
  await graph(
    `${c["whatsapp.phoneNumberId"]}/messages`,
    {
      method: "POST",
      body: { messaging_product: "whatsapp", status: "read", message_id: waMessageId, ...(typing ? { typing_indicator: { type: "text" } } : {}) },
    },
    c,
  );
}

/** Télécharge un média reçu (image, audio, document) — l'URL Meta expire après quelques minutes. */
export async function downloadMedia(mediaId: string) {
  const c = await getConfig();
  const meta = await graph<{ url: string; mime_type: string; file_size?: number }>(mediaId, {}, c);
  const res = await fetch(meta.url, { headers: { Authorization: `Bearer ${c["whatsapp.accessToken"]}` }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new WhatsAppError(`Téléchargement du média impossible (HTTP ${res.status}).`, res.status);
  return { data: Buffer.from(await res.arrayBuffer()), mimeType: meta.mime_type };
}

export type PhoneNumberInfo = {
  id: string;
  display_phone_number?: string;
  verified_name?: string;
  quality_rating?: string;
  code_verification_status?: string;
  name_status?: string;
  platform_type?: string;
  throughput?: { level?: string };
};

export async function getPhoneNumberInfo(config?: AppConfig) {
  const c = config ?? (await getConfig());
  return graph<PhoneNumberInfo>(
    `${c["whatsapp.phoneNumberId"]}?fields=display_phone_number,verified_name,quality_rating,code_verification_status,name_status,platform_type,throughput`,
    {},
    c,
  );
}

/** Abonne l'application aux webhooks du compte WhatsApp Business (WABA). */
export async function subscribeAppToWaba() {
  const c = await getConfig();
  if (!c["whatsapp.wabaId"]) throw new WhatsAppError("WhatsApp Business Account ID non configuré.", 0);
  return graph<{ success: boolean }>(`${c["whatsapp.wabaId"]}/subscribed_apps`, { method: "POST" }, c);
}

export async function getSubscribedApps() {
  const c = await getConfig();
  if (!c["whatsapp.wabaId"]) throw new WhatsAppError("WhatsApp Business Account ID non configuré.", 0);
  return graph<{ data: { whatsapp_business_api_data?: { name?: string; id?: string } }[] }>(`${c["whatsapp.wabaId"]}/subscribed_apps`, {}, c);
}

/** Enregistre le numéro auprès de la Cloud API (code PIN de vérification en deux étapes, 6 chiffres). */
export async function registerPhoneNumber(pin: string) {
  const c = await getConfig();
  return graph<{ success: boolean }>(`${c["whatsapp.phoneNumberId"]}/register`, { method: "POST", body: { messaging_product: "whatsapp", pin } }, c);
}
