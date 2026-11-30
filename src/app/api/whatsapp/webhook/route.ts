import { after } from "next/server";
import { getConfig } from "@/lib/config";
import { safeEqual } from "@/lib/crypto";
import { errorMessage, logEvent } from "@/lib/logger";
import { processConversation } from "@/lib/agent/whatsapp-agent";
import { applyStatus, ingestInbound } from "@/lib/whatsapp/inbox";
import { verifySignature, type WaWebhookPayload } from "@/lib/whatsapp/webhook";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Vérification du webhook par Meta (une seule fois, lors de la configuration dans le tableau de bord Meta) :
 * Meta appelle GET ?hub.mode=subscribe&hub.verify_token=…&hub.challenge=… et attend le challenge en retour.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token") ?? "";
  const challenge = url.searchParams.get("hub.challenge") ?? "";
  const expected = (await getConfig())["whatsapp.verifyToken"];
  if (mode === "subscribe" && expected && safeEqual(token, expected)) {
    await logEvent("info", "webhook", "Webhook vérifié par Meta.");
    return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  await logEvent("warn", "webhook", "Échec de vérification du webhook (jeton de vérification incorrect).");
  return new Response("Forbidden", { status: 403 });
}

/**
 * Réception des événements WhatsApp (messages entrants, statuts des messages envoyés).
 * 1. Vérifie la signature Meta (App Secret) : toute requête non signée est rejetée.
 * 2. Enregistre les messages (sans doublon) et les statuts, puis répond 200 immédiatement
 *    (Meta renvoie l'événement si la réponse tarde).
 * 3. Génère la réponse de l'IA après la réponse HTTP (`after`).
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const config = await getConfig();
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"), config["whatsapp.appSecret"])) {
    await logEvent("warn", "webhook", "Requête rejetée : signature Meta absente ou invalide.", {
      hasSignature: Boolean(req.headers.get("x-hub-signature-256")),
      appSecretConfigured: Boolean(config["whatsapp.appSecret"]),
    });
    return new Response("Invalid signature", { status: 401 });
  }

  let payload: WaWebhookPayload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  if (payload.object !== "whatsapp_business_account") return new Response("ignored", { status: 200 });

  const toProcess = new Set<string>();
  try {
    for (const entry of payload.entry ?? []) {
      for (const change of entry.changes ?? []) {
        if (change.field !== "messages") continue;
        const v = change.value;
        // Isolation : seuls les événements du numéro KlyroIA configuré sont traités.
        if (config["whatsapp.phoneNumberId"] && v.metadata?.phone_number_id !== config["whatsapp.phoneNumberId"]) {
          await logEvent("warn", "webhook", "Événement ignoré : numéro de téléphone non configuré.", { phoneNumberId: v.metadata?.phone_number_id });
          continue;
        }
        for (const e of v.errors ?? []) await logEvent("error", "webhook", `Erreur signalée par Meta : ${e.code} ${e.title ?? ""} ${e.message ?? ""}`);
        for (const m of v.messages ?? []) {
          const profileName = v.contacts?.find((c) => c.wa_id === m.from)?.profile?.name ?? "";
          const result = await ingestInbound(m, profileName);
          if (result && result.conversation.status === "ACTIVE") toProcess.add(result.conversation.id);
        }
        for (const s of v.statuses ?? []) await applyStatus(s);
      }
    }
  } catch (err) {
    // Erreur de base de données : on renvoie 500 pour que Meta renvoie l'événement plus tard (les doublons sont ignorés).
    await logEvent("error", "webhook", `Traitement du webhook impossible : ${errorMessage(err)}`);
    return new Response("Error", { status: 500 });
  }

  if (toProcess.size) {
    after(async () => {
      await Promise.all([...toProcess].map((id) => processConversation(id)));
    });
  }
  return new Response("OK", { status: 200 });
}
