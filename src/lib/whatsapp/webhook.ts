import "server-only";
import { createHmac } from "node:crypto";
import { safeEqual } from "@/lib/crypto";

/** Vérifie la signature Meta (en-tête X-Hub-Signature-256 = HMAC-SHA256 du corps brut avec l'App Secret). */
export function verifySignature(rawBody: string, header: string | null, appSecret: string) {
  if (!header || !appSecret) return false;
  const expected = `sha256=${createHmac("sha256", appSecret).update(rawBody, "utf8").digest("hex")}`;
  return safeEqual(expected, header.trim());
}

export type WaInboundMessage = {
  from: string;
  id: string;
  timestamp: string;
  type: string;
  context?: { id?: string; from?: string };
  text?: { body: string };
  image?: { id: string; mime_type?: string; caption?: string };
  video?: { id: string; mime_type?: string; caption?: string };
  audio?: { id: string; mime_type?: string; voice?: boolean };
  document?: { id: string; mime_type?: string; caption?: string; filename?: string };
  sticker?: { id: string; mime_type?: string };
  location?: { latitude: number; longitude: number; name?: string; address?: string };
  contacts?: { name?: { formatted_name?: string }; phones?: { phone?: string }[] }[];
  interactive?: { type: string; button_reply?: { id: string; title: string }; list_reply?: { id: string; title: string; description?: string } };
  button?: { text: string; payload?: string };
  reaction?: { message_id: string; emoji?: string };
  errors?: { code: number; title?: string; message?: string }[];
};

export type WaStatus = {
  id: string;
  status: "sent" | "delivered" | "read" | "failed" | "deleted" | string;
  timestamp: string;
  recipient_id: string;
  errors?: { code: number; title?: string; message?: string; error_data?: { details?: string } }[];
};

export type WaChangeValue = {
  messaging_product?: string;
  metadata?: { display_phone_number?: string; phone_number_id?: string };
  contacts?: { profile?: { name?: string }; wa_id: string }[];
  messages?: WaInboundMessage[];
  statuses?: WaStatus[];
  errors?: { code: number; title?: string; message?: string }[];
};

export type WaWebhookPayload = {
  object?: string;
  entry?: { id: string; changes?: { field: string; value: WaChangeValue }[] }[];
};

/** Représentation texte d'un message entrant (pour l'historique, l'IA et le tableau de bord). */
export function describeInbound(m: WaInboundMessage): { body: string; mediaId: string; mediaMime: string } {
  const none = { mediaId: "", mediaMime: "" };
  switch (m.type) {
    case "text":
      return { body: m.text?.body ?? "", ...none };
    case "interactive":
      return { body: m.interactive?.button_reply?.title ?? m.interactive?.list_reply?.title ?? "[Réponse interactive]", ...none };
    case "button":
      return { body: m.button?.text ?? "[Bouton]", ...none };
    case "image":
      return { body: m.image?.caption ?? "", mediaId: m.image?.id ?? "", mediaMime: m.image?.mime_type ?? "" };
    case "video":
      return { body: m.video?.caption ? `[Vidéo] ${m.video.caption}` : "[Vidéo]", mediaId: m.video?.id ?? "", mediaMime: m.video?.mime_type ?? "" };
    case "audio":
      return { body: "[Message vocal]", mediaId: m.audio?.id ?? "", mediaMime: m.audio?.mime_type ?? "" };
    case "document":
      return {
        body: `[Document : ${m.document?.filename ?? "fichier"}]${m.document?.caption ? ` ${m.document.caption}` : ""}`,
        mediaId: m.document?.id ?? "",
        mediaMime: m.document?.mime_type ?? "",
      };
    case "sticker":
      return { body: "[Autocollant]", mediaId: m.sticker?.id ?? "", mediaMime: m.sticker?.mime_type ?? "" };
    case "location": {
      const l = m.location;
      return { body: `[Localisation] ${[l?.name, l?.address].filter(Boolean).join(", ")} (${l?.latitude}, ${l?.longitude})`, ...none };
    }
    case "contacts":
      return {
        body: `[Contact partagé] ${(m.contacts ?? []).map((c) => `${c.name?.formatted_name ?? ""} ${c.phones?.map((p) => p.phone).join(", ") ?? ""}`.trim()).join(" ; ")}`,
        ...none,
      };
    default:
      return { body: "[Type de message non pris en charge]", ...none };
  }
}
