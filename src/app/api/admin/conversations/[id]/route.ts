import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth/api";
import { getConversationWithContact, listMessages } from "@/lib/whatsapp/inbox";

export const dynamic = "force-dynamic";

/** Fil d'une conversation (rafraîchi en continu sur la page de conversation). */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { user, response } = await apiUser("conversations.view");
  if (!user) return response;
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return Response.json({ error: "Identifiant invalide." }, { status: 400 });
  const row = await getConversationWithContact(id);
  if (!row) return Response.json({ error: "Introuvable." }, { status: 404 });
  const [messages, users] = await Promise.all([listMessages(id), db.select({ id: schema.users.id, name: schema.users.name }).from(schema.users)]);
  if (row.conversation.unread) await db.update(schema.conversations).set({ unread: 0 }).where(eq(schema.conversations.id, id));
  const names = Object.fromEntries(users.map((u) => [u.id, u.name]));
  return Response.json(
    {
      conversation: row.conversation,
      contact: row.contact,
      messages: messages.map((m) => ({ ...m, authorName: m.authorId ? (names[m.authorId] ?? null) : null })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
