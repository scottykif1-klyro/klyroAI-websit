import "server-only";
import nodemailer from "nodemailer";
import type { ContactRequest } from "@/db/schema";

export function isMailConfigured() {
  return Boolean(process.env.SMTP_HOST);
}

function transport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: (process.env.SMTP_SECURE ?? "true") === "true",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendContactNotification(req: ContactRequest) {
  if (!isMailConfigured()) throw new Error("SMTP non configuré (SMTP_HOST manquant).");
  const to = process.env.CONTACT_TO || "support@klyroia.com";
  const from = process.env.MAIL_FROM || `KlyroIA <${process.env.SMTP_USER || "support@klyroia.com"}>`;
  const rows: [string, string][] = [
    ["Nom", req.name],
    ["E-mail", req.email],
    ["Téléphone", req.phone || "—"],
    ["Entreprise", req.company || "—"],
    ["Service recherché", req.service || "—"],
  ];
  const text = `${rows.map(([k, v]) => `${k} : ${v}`).join("\n")}\n\nDescription du projet :\n${req.message}\n\nRéférence : ${req.id}`;
  const html = `<div style="font-family:Arial,sans-serif;color:#0A1230">
<h2 style="color:#1F5EFF">Nouvelle demande de contact — klyroia.com</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="color:#5A6584">${k}</td><td><strong>${esc(v)}</strong></td></tr>`)
    .join("")}</table>
<h3>Description du projet</h3><p style="white-space:pre-wrap">${esc(req.message)}</p>
<p style="color:#5A6584;font-size:12px">Référence : ${req.id}</p></div>`;

  const t = transport();
  await t.sendMail({
    from,
    to,
    replyTo: `${req.name.replace(/[<>"]/g, "")} <${req.email}>`,
    subject: `Nouvelle demande : ${req.service || "Contact"} — ${req.name}`,
    text,
    html,
  });

  // Accusé de réception au demandeur (échec non bloquant).
  try {
    await t.sendMail({
      from,
      to: req.email,
      replyTo: to,
      subject: "Nous avons bien reçu votre demande — KlyroIA",
      text: `Bonjour ${req.name},\n\nMerci d'avoir contacté KlyroIA. Votre demande a bien été reçue et notre équipe vous répondra dans les meilleurs délais.\n\nKlyroIA — L'intelligence au service de vos ambitions.\nhttps://www.klyroia.com`,
    });
  } catch (err) {
    console.warn("[mail] accusé de réception non envoyé", err);
  }
}

/** Envoi générique (notifications de l'équipe). */
export async function sendTeamEmail(to: string[], subject: string, text: string, html: string) {
  if (!isMailConfigured()) throw new Error("SMTP non configuré (SMTP_HOST manquant).");
  if (!to.length) return;
  const from = process.env.MAIL_FROM || `KlyroIA <${process.env.SMTP_USER || "support@klyroia.com"}>`;
  await transport().sendMail({ from, to: to.join(", "), subject, text, html });
}

export { esc as escapeHtml };
