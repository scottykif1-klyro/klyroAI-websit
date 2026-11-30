import Link from "next/link";
import { desc, eq, isNull, or } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { markNotificationsRead } from "@/app/admin/inbox-actions";
import { AdminHeader, Badge } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { PRIORITY } from "@/lib/whatsapp/labels";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Notifications" };

const TYPES: Record<string, string> = { HANDOFF: "Transfert", ASSIGNED: "Attribution", NEW_LEAD: "Nouveau contact", ERROR: "Erreur" };

export default async function NotificationsPage() {
  const me = await requirePermission("conversations.view");
  const rows = await db
    .select()
    .from(schema.notifications)
    .where(or(isNull(schema.notifications.userId), eq(schema.notifications.userId, me.id)))
    .orderBy(desc(schema.notifications.createdAt))
    .limit(100);
  return (
    <>
      <AdminHeader
        title="Notifications"
        description="Transferts vers l'équipe, attributions et nouveaux contacts. Les alertes s'affichent aussi en direct sur toutes les pages."
        actions={
          <form action={async () => { "use server"; await markNotificationsRead(); }}>
            <button className={buttonClass("secondary", "sm")}>Tout marquer comme lu</button>
          </form>
        }
      />
      <div className="card divide-y divide-line">
        {rows.length === 0 && <p className="p-8 text-center text-sm text-muted">Aucune notification.</p>}
        {rows.map((n) => {
          const unread = !n.readBy.includes(me.id);
          return (
            <div key={n.id} className={cn("flex flex-col gap-2 p-5 sm:flex-row sm:items-start sm:gap-4", unread && "bg-brand-50/50")}>
              <div className="flex shrink-0 gap-2">
                <Badge tone={n.type === "HANDOFF" ? "danger" : n.type === "NEW_LEAD" ? "success" : "brand"}>{TYPES[n.type] ?? n.type}</Badge>
                {n.type === "HANDOFF" && <Badge tone={PRIORITY[n.priority].tone}>{PRIORITY[n.priority].label}</Badge>}
              </div>
              <div className="min-w-0 flex-1">
                <p className={cn("font-semibold", unread && "text-brand-700")}>{n.title}</p>
                <p className="mt-1 text-sm whitespace-pre-line text-muted">{n.body}</p>
                <p className="mt-2 text-xs text-subtle">
                  {formatDateTime(n.createdAt)}
                  {n.emailSent && " · envoyée par e-mail"}
                </p>
              </div>
              <div className="flex shrink-0 gap-3 text-sm">
                {n.conversationId && <Link href={`/admin/conversations/${n.conversationId}`} className="font-semibold text-brand-600">Ouvrir</Link>}
                {unread && (
                  <form action={async () => { "use server"; await markNotificationsRead([n.id]); }}>
                    <button className="text-muted underline">Lu</button>
                  </form>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
