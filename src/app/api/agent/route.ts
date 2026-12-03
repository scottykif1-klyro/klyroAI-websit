import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { buildSystemPrompt } from "@/lib/agent/knowledge";
import { AGENT_MODEL, classifyAgentError, errorRequestId, logAgentCall, visitorMessage } from "@/lib/agent/usage";
import { rateLimit } from "@/lib/rate-limit";
import { getClientInfo } from "@/lib/request";
import { DEFAULT_LOCALE, isLocale, localeInfo } from "@/i18n/locales";
import { getTranslator } from "@/lib/i18n";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Claude Haiku 5.5 : modèle rapide et économique pour la conversation.
// Pas de paramètre `fallbacks` : il n'est pas pris en charge par ce modèle.
const MODEL = AGENT_MODEL;

const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(24),
  /** Langue active du site (ex. « en », « ar »). */
  locale: z.string().max(10).optional(),
});

/** Consigne de langue : l'assistant suit la langue choisie sur le site. */
function languageRule(locale: string) {
  const l = localeInfo(locale);
  return [
    `Langue active sur le site du visiteur : ${l.french} (${l.native}, code ${l.hreflang}).`,
    `Tu DOIS répondre en ${l.french} (${l.native}), avec un style naturel et professionnel. C'est obligatoire, y compris pour les langues africaines et les langues moins courantes (lingala, swahili, wolof, haoussa, yoruba, amharique…) : fais de ton mieux dans cette langue et ne réponds jamais en français à la place${l.code === "fr" ? "" : ", même si la base de connaissances ci-dessus est rédigée en français"}.`,
    "Si le dernier message du visiteur est clairement rédigé dans une autre langue, réponds dans la langue de ce message.",
    "Si la langue du site change en cours de conversation, poursuis la conversation dans la nouvelle langue en gardant tout le contexte.",
    "Garde tels quels les noms propres et marques (KlyroIA, WhatsApp…), les adresses e-mail, numéros de téléphone et liens.",
    "Toutes les autres règles ci-dessus restent inchangées, y compris la proposition de contacter un conseiller humain sur WhatsApp.",
  ].join("\n");
}

function textResponse(text: string, status = 200) {
  return new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const { ipHash } = await getClientInfo();
  let parsed;
  try {
    parsed = bodySchema.safeParse(await req.json());
  } catch {
    parsed = null;
  }
  const locale = parsed?.success && isLocale(parsed.data.locale) ? parsed.data.locale : DEFAULT_LOCALE;
  const t = await getTranslator(locale);

  if (!rateLimit(`agent:${ipHash}`, 30, 10 * 60 * 1000).ok) {
    return textResponse(t("Vous avez envoyé beaucoup de messages en peu de temps. Merci de patienter quelques minutes, ou de nous écrire sur WhatsApp."), 429);
  }
  if (!parsed) return textResponse(t("Requête invalide."), 400);
  if (!parsed.success) return textResponse(t("Message invalide (2000 caractères maximum)."), 400);

  // L'historique doit commencer et finir par un message du visiteur.
  const history = parsed.data.messages.slice(-16);
  while (history.length && history[0].role !== "user") history.shift();
  if (!history.length || history[history.length - 1].role !== "user") return textResponse(t("Requête invalide."), 400);

  // La clé reste exclusivement côté serveur (variable d'environnement, jamais transmise au navigateur).
  if (!process.env.ANTHROPIC_API_KEY) {
    await logAgentCall({ status: "error", errorType: "not_configured", turns: history.length });
    return textResponse(t(visitorMessage("not_configured")), 503);
  }

  const client = new Anthropic();
  const system = await buildSystemPrompt();
  const encoder = new TextEncoder();
  const started = Date.now();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      const s = client.messages.stream(
        {
          model: MODEL,
          max_tokens: 2000, // inclut l'éventuelle réflexion du modèle
          output_config: { effort: "low" },
          system: [
            { type: "text", text: system, cache_control: { type: "ephemeral" } },
            // Bloc court après le point de cache : la base de connaissances reste mise en cache pour toutes les langues.
            { type: "text", text: languageRule(locale) },
          ],
          messages: history,
        },
        { signal: req.signal },
      );
      try {
        for await (const event of s) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            sent = true;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") {
          // Haiku 5.5 n'a pas de modèle de secours : le refus est traité ici.
          const notice = t("Je ne peux pas répondre à cette demande. Je reste à votre disposition pour toute question sur KlyroIA et ses services.");
          controller.enqueue(encoder.encode(sent ? `\n\n${notice}` : notice));
        }
        // Journal : modèle confirmé par Anthropic, consommation, durée. Aucun contenu de message.
        await logAgentCall({
          status: final.stop_reason === "refusal" ? "refusal" : "ok",
          model: final.model,
          requestId: s.request_id ?? "",
          inputTokens: final.usage.input_tokens,
          outputTokens: final.usage.output_tokens,
          cacheReadTokens: final.usage.cache_read_input_tokens ?? 0,
          cacheWriteTokens: final.usage.cache_creation_input_tokens ?? 0,
          durationMs: Date.now() - started,
          stopReason: final.stop_reason ?? "",
          turns: history.length,
        });
      } catch (err) {
        if (err instanceof Anthropic.APIUserAbortError) {
          await logAgentCall({ status: "aborted", requestId: s.request_id ?? "", durationMs: Date.now() - started, turns: history.length });
        } else {
          const { type, status } = classifyAgentError(err);
          await logAgentCall({
            status: "error",
            requestId: errorRequestId(err) || (s.request_id ?? ""),
            errorType: type,
            errorStatus: status,
            durationMs: Date.now() - started,
            turns: history.length,
          });
          if (!sent) controller.enqueue(encoder.encode(t(visitorMessage(type))));
          else controller.enqueue(encoder.encode(`\n\n${t(visitorMessage(type))}`));
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
