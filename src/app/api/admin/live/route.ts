import { and, count, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth/api";

export const dynamic = "force-dynamic";

/**
 * Notifications « temps réel » de l'équipe (interrogé toutes les quelques secondes par le tableau de bord).
 * Choix technique : Vercel (fonctions serverless) ne maintient pas de connexions WebSocket ;
 * une interrogation courte et légère fonctionne partout, sans service tiers.
 */
export async function GET() {
  const { user, response } = await apiUser("conversations.view");
  if (!user) return response;
  const mine = or(isNull(schema.notifications.userId), eq(schema.notifications.userId, user.id));
  const unreadCond = and(mine, sql`not (${schema.notifications.readBy} @> ${JSON.stringify([user.id])}::jsonb)`, gt(schema.notifications.createdAt, sql`now() - interval '14 days'`));
  const [[{ value: unreadNotifications }], latest, [{ value: awaiting }], [{ value: unreadConversations }]] = await Promise.all([
    db.select({ value: count() }).from(schema.notifications).where(unreadCond),
    db
      .select({
        id: schema.notifications.id,
        type: schema.notifications.type,
        title: schema.notifications.title,
        body: schema.notifications.body,
        priority: schema.notifications.priority,
        conversationId: schema.notifications.conversationId,
        createdAt: schema.notifications.createdAt,
      })
      .from(schema.notifications)
      .where(unreadCond)
      .orderBy(desc(schema.notifications.createdAt))
      .limit(8),
    db.select({ value: count() }).from(schema.conversations).where(eq(schema.conversations.status, "HANDOFF")),
    db.select({ value: count() }).from(schema.conversations).where(and(gt(schema.conversations.unread, 0), sql`${schema.conversations.status} <> 'CLOSED'`)),
  ]);
  return Response.json(
    { unreadNotifications, latest, awaiting, unreadConversations, serverTime: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
