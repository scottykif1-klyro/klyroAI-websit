import "server-only";
import nodemailer from "nodemailer";
import type { ContactRequest } from "@/db/schema";
import { getSettings } from "./settings";
import { getTranslator } from "./i18n";
import { internalNotification, loginAlertEmail, passwordResetEmail, visitorConfirmation, type Company } from "./email-templates";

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

/** Adresse officielle qui reçoit les demandes (variable CONTACT_TO, sinon l'adresse de la société). */
export function contactRecipient() {
  return process.env.CONTACT_TO || "support@klyroia.com";
}

function sender() {
  return process.env.MAIL_FROM || `KlyroIA <${process.env.SMTP_USER || "support@klyroia.com"}>`;
}

async function company(): Promise<Company> {
  const s = await getSettings();
  return {
    email: s["company.email"],
    phone: s["company.phone"],
    whatsapp: s["company.whatsapp"],
    address: s["company.address"],
    tagline: s["company.tagline"],
  };
}

/** Modèle A : notification interne à l'équipe (le visiteur est en « Répondre à »). Erreur bloquante. */
export async function sendTeamNotification(req: ContactRequest) {
  if (!isMailConfigured()) throw new Error("SMTP non configuré (SMTP_HOST manquant).");
  const mail = internalNotification(req, await company());
  await transport().sendMail({
    from: sender(),
    to: contactRecipient(),
    replyTo: { name: req.name.replace(/[<>"\r\n]/g, ""), address: req.email },
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
    headers: { "X-KlyroIA-Request": req.id },
  });
}

/** Modèle B : confirmation au visiteur, dans la langue du site au moment de l'envoi. */
export async function sendVisitorConfirmation(req: ContactRequest, opts: { showService: boolean }) {
  if (!isMailConfigured()) throw new Error("SMTP non configuré (SMTP_HOST manquant).");
  const t = await getTranslator(req.locale);
  const mail = visitorConfirmation(req, await company(), t, opts);
  await transport().sendMail({
    from: sender(),
    to: { name: req.name.replace(/[<>"\r\n]/g, ""), address: req.email },
    replyTo: contactRecipient(),
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
    headers: { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" },
  });
}

/** Code de réinitialisation du mot de passe, envoyé uniquement à l'adresse du compte. */
export async function sendPasswordResetCode(to: { name: string; email: string }, code: string, minutes: number) {
  if (!isMailConfigured()) throw new Error("SMTP non configuré (SMTP_HOST manquant).");
  const mail = passwordResetEmail(to.name, code, minutes);
  await transport().sendMail({
    from: sender(),
    to: { name: to.name.replace(/[<>"\r\n]/g, ""), address: to.email },
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
    headers: { "Auto-Submitted": "auto-generated" },
  });
}

/** Alerte envoyée au titulaire du compte à chaque connexion réussie à l'administration. */
export async function sendLoginAlert(to: { name: string; email: string }, when: Date, device: string) {
  if (!isMailConfigured()) return;
  const mail = loginAlertEmail(to.name, when, device);
  await transport().sendMail({
    from: sender(),
    to: { name: to.name.replace(/[<>"\r\n]/g, ""), address: to.email },
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
    headers: { "Auto-Submitted": "auto-generated" },
  });
}
