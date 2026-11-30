import { and, count, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/auth/permissions";
import { AdminSidebar } from "@/components/admin/sidebar";
import { LiveProvider } from "@/components/admin/live";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const inbox = can(user, "conversations.view");
  const unreadCond = and(
    or(isNull(schema.notifications.userId), eq(schema.notifications.userId, user.id)),
    sql`not (${schema.notifications.readBy} @> ${JSON.stringify([user.id])}::jsonb)`,
    gt(schema.notifications.createdAt, sql`now() - interval '14 days'`),
  );
  const [[{ value: newRequests }], [{ value: awaiting }], [{ value: unreadNotifications }], [{ value: unreadConversations }], latest] = await Promise.all([
    db.select({ value: count() }).from(schema.contactRequests).where(eq(schema.contactRequests.status, "NEW")),
    db.select({ value: count() }).from(schema.conversations).where(eq(schema.conversations.status, "HANDOFF")),
    db.select({ value: count() }).from(schema.notifications).where(unreadCond),
    db.select({ value: count() }).from(schema.conversations).where(and(gt(schema.conversations.unread, 0), sql`${schema.conversations.status} <> 'CLOSED'`)),
    db.select({ id: schema.notifications.id }).from(schema.notifications).where(unreadCond).orderBy(desc(schema.notifications.createdAt)).limit(8),
  ]);
  return (
    <LiveProvider
      enabled={inbox}
      initial={{
        awaiting,
        unreadNotifications,
        unreadConversations,
        latest: latest.map((n) => ({ id: n.id, type: "", title: "", body: "", priority: "NORMAL", conversationId: null, createdAt: "" })),
      }}
    >
      <AdminSidebar user={user} newRequests={newRequests} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:py-10">{children}</main>
      </div>
    </LiveProvider>
  );
}
