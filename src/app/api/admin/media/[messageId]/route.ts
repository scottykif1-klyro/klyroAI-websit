import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth/api";
import { errorMessage } from "@/lib/logger";
import { downloadMedia } from "@/lib/whatsapp/client";

export const dynamic = "force-dynamic";

/** Affiche un média reçu sur WhatsApp (image, audio, document) aux membres connectés de l'équipe. */
export async function GET(_req: Request, ctx: { params: Promise<{ messageId: string }> }) {
  const { user, response } = await apiUser("conversations.view");
  if (!user) return response;
  const { messageId } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(messageId)) return new Response("Bad request", { status: 400 });
  const [m] = await db.select().from(schema.messages).where(eq(schema.messages.id, messageId));
  if (!m?.mediaId) return new Response("Not found", { status: 404 });
  try {
    const { data, mimeType } = await downloadMedia(m.mediaId);
    const safe = /^(image|audio|video)\/[\w.+-]+$|^application\/pdf$/.test(mimeType.split(";")[0]) ? mimeType : "application/octet-stream";
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": safe,
        "Cache-Control": "private, max-age=3600",
        "Content-Disposition": safe === "application/octet-stream" ? "attachment" : "inline",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'",
      },
    });
  } catch (err) {
    return new Response(`Média indisponible (les médias WhatsApp expirent après 30 jours) : ${errorMessage(err)}`, { status: 502 });
  }
}
