import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { buildSystemPrompt } from "@/lib/agent/knowledge";
import { rateLimit } from "@/lib/rate-limit";
import { getClientInfo } from "@/lib/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Claude Haiku 5.5 : modèle rapide et économique pour la conversation.
// Pas de paramètre `fallbacks` : il n'est pas pris en charge par ce modèle.
const MODEL = "claude-haiku-5-5";

const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(24),
});

const UNAVAILABLE =
  "L'assistant est momentanément indisponible. Notre équipe vous répond directement sur WhatsApp au +243 812 622 804 ou par e-mail à support@klyroia.com.";

function textResponse(text: string, status = 200) {
  return new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const { ipHash } = await getClientInfo();
  if (!rateLimit(`agent:${ipHash}`, 30, 10 * 60 * 1000).ok) {
    return textResponse("Vous avez envoyé beaucoup de messages en peu de temps. Merci de patienter quelques minutes, ou de nous écrire sur WhatsApp.", 429);
  }

  let parsed;
  try {
    parsed = bodySchema.safeParse(await req.json());
  } catch {
    return textResponse("Requête invalide.", 400);
  }
  if (!parsed.success) return textResponse("Message invalide (2000 caractères maximum).", 400);

  // L'historique doit commencer et finir par un message du visiteur.
  const history = parsed.data.messages.slice(-16);
  while (history.length && history[0].role !== "user") history.shift();
  if (!history.length || history[history.length - 1].role !== "user") return textResponse("Requête invalide.", 400);

  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn("[agent] ANTHROPIC_API_KEY non défini");
    return textResponse(UNAVAILABLE, 503);
  }

  const client = new Anthropic();
  const system = await buildSystemPrompt();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      try {
        const s = client.messages.stream(
          {
            model: MODEL,
            max_tokens: 2000, // inclut l'éventuelle réflexion du modèle
            output_config: { effort: "low" },
            system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
            messages: history,
          },
          { signal: req.signal },
        );
        for await (const event of s) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            sent = true;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") {
          // Haiku 5.5 n'a pas de modèle de secours : le refus est traité ici.
          const notice = "Je ne peux pas répondre à cette demande. Je reste à votre disposition pour toute question sur KlyroIA et ses services.";
          controller.enqueue(encoder.encode(sent ? `\n\n${notice}` : notice));
        }
      } catch (err) {
        if (err instanceof Anthropic.APIUserAbortError) {
          // Le visiteur a interrompu la réponse.
        } else {
          if (err instanceof Anthropic.RateLimitError) console.error("[agent] limite de débit de l'API atteinte");
          else if (err instanceof Anthropic.AuthenticationError) console.error("[agent] clé API invalide");
          else if (err instanceof Anthropic.APIError) console.error(`[agent] erreur API ${err.status}`, err.message);
          else console.error("[agent] erreur", err);
          if (!sent) controller.enqueue(encoder.encode(UNAVAILABLE));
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
