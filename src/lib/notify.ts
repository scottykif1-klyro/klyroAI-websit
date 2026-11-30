import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getConfig } from "@/lib/config";
import { escapeHtml, isMailConfigured, sendTeamEmail } from "@/lib/mail";
import { errorMessage, logEvent } from "@/lib/logger";
import { SITE_URL } from "@/lib/site";

type Priority = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export const PRIORITY_LABELS: Record<Priority, string> = { LOW: "Basse", NORMAL: "Normale", HIGH: "Haute", URGENT: "Urgente" };

/**
 * Crée une notification pour l'équipe (visible en temps réel dans le tableau de bord)
 * et, selon les paramètres, l'envoie par e-mail.
 */
export async function notifyTeam(input: {
  type: "HANDOFF" | "ASSIGNED" | "NEW_LEAD" | "ERROR";
  title: string;
  body: string;
  priority?: Priority;
  conversationId?: string | null;
  userId?: string | null;
  email?: { subject: string; lines: [string, string][]; history?: string };
}) {
  const [notif] = await db
    .insert(schema.notifications)
    .values({
      type: input.type,
      title: input.title.slice(0, 300),
      body: input.body.slice(0, 4000),
      priority: input.priority ?? "NORMAL",
      conversationId: input.conversationId ?? null,
      userId: input.userId ?? null,
    })
    .returning();

  if (!input.email) return notif;
  const c = await getConfig();
  const wanted =
    (input.type === "HANDOFF" && c["notify.emailOnHandoff"] === "true") ||
    (input.type === "NEW_LEAD" && c["notify.emailOnNewLead"] === "true") ||
    input.type === "ASSIGNED";
  let recipients = c["notify.emails"].split(/[,;\s]+/).filter((e) => /.+@.+\..+/.test(e));
  if (input.userId) {
    const [u] = await db.select({ email: schema.users.email }).from(schema.users).where(eq(schema.users.id, input.userId));
    recipients = u ? [u.email] : [];
  }
  if (!wanted || !recipients.length || !isMailConfigured()) return notif;

  const link = input.conversationId ? `${SITE_URL}/admin/conversations/${input.conversationId}` : `${SITE_URL}/admin`;
  const text = `${input.title}\n\n${input.email.lines.map(([k, v]) => `${k} : ${v}`).join("\n")}\n\n${input.email.history ? `Historique :\n${input.email.history}\n\n` : ""}Ouvrir la conversation : ${link}`;
  const html = `<div style="font-family:Arial,sans-serif;color:#0A1230;max-width:640px">
<h2 style="color:#1F5EFF;margin-bottom:4px">${escapeHtml(input.title)}</h2>
<table cellpadding="6" style="border-collapse:collapse">${input.email.lines
    .map(([k, v]) => `<tr><td style="color:#5A6584;vertical-align:top">${escapeHtml(k)}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`)
    .join("")}</table>
${input.email.history ? `<h3>Historique</h3><pre style="white-space:pre-wrap;font-family:Arial,sans-serif;background:#F6F8FC;padding:12px;border-radius:8px">${escapeHtml(input.email.history)}</pre>` : ""}
<p><a href="${link}" style="display:inline-block;background:#2F63FF;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Ouvrir la conversation</a></p></div>`;
  try {
    await sendTeamEmail(recipients, input.email.subject, text, html);
    await db.update(schema.notifications).set({ emailSent: true }).where(eq(schema.notifications.id, notif.id));
  } catch (err) {
    await logEvent("warn", "notify", `E-mail de notification non envoyé : ${errorMessage(err)}`);
  }
  return notif;
}
