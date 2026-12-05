import "server-only";
import { SITE_URL } from "./site";
import { localeInfo } from "@/i18n/locales";

/**
 * Modèles d'e-mails HTML de KlyroIA.
 * Mise en page en tableaux et styles en ligne (compatibles Gmail, Outlook, Apple Mail, mobiles).
 * Les images sont servies depuis le site public (adresses absolues), sans donnée personnelle.
 */

const C = {
  cream: "#F5F0E8",
  sand: "#ECE6DC",
  ink: "#1D1D1D",
  muted: "#57534E",
  line: "#E2DACB",
  lavender: "#6564A8",
  lavenderSoft: "#EEEDF7",
  coral: "#F18F78",
  green: "#0e7a3f",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const img = (path: string) => `${SITE_URL}${path}`;

export type Company = { email: string; phone: string; whatsapp: string; address: string; tagline: string };

function button(href: string, label: string, bg = C.ink) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 10px 0"><tr><td style="border-radius:999px;background:${bg}">
<a href="${esc(href)}" style="display:inline-block;padding:13px 24px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px">${esc(label)}</a>
</td></tr></table>`;
}

export function layout({ lang, dir, preheader, banner, bannerAlt, body, footer }: {
  lang: string; dir: "ltr" | "rtl"; preheader: string; banner: string; bannerAlt: string; body: string; footer: string;
}) {
  const align = dir === "rtl" ? "right" : "left";
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>KlyroIA</title>
<style>
  @media (max-width:620px){ .wrap{width:100%!important} .px{padding-left:22px!important;padding-right:22px!important} .h1{font-size:24px!important} .kv td{display:block!important;width:100%!important;padding:4px 0!important} }
  a{color:${C.lavender}}
</style>
</head>
<body style="margin:0;padding:0;background:${C.cream};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.cream}">
<tr><td align="center" style="padding:28px 12px">
  <table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid ${C.line}">
    <tr><td style="background:${C.ink};padding:22px 32px" class="px" align="${align}">
      <a href="${SITE_URL}" style="text-decoration:none"><img src="${img("/email/logo-klyroia-blanc.png")}" width="150" height="46" alt="KlyroIA" style="display:block;border:0;width:150px;height:auto"></a>
    </td></tr>
    <tr><td style="line-height:0;font-size:0;background:${C.sand}">
      <img src="${img(banner)}" width="600" alt="${esc(bannerAlt)}" style="display:block;width:100%;max-width:600px;height:auto;border:0">
    </td></tr>
    <tr><td style="height:4px;background:${C.coral};line-height:4px;font-size:0">&nbsp;</td></tr>
    <tr><td class="px" dir="${dir}" style="padding:34px 40px 30px;font-family:${FONT};color:${C.ink};text-align:${align}">
      ${body}
    </td></tr>
    <tr><td class="px" dir="${dir}" style="background:${C.sand};padding:24px 40px;font-family:${FONT};font-size:13px;line-height:1.6;color:${C.muted};text-align:${align}">
      ${footer}
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

/* ───────────── Modèle A : notification interne à l'équipe KlyroIA ───────────── */

export type ContactPayload = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  message: string;
  locale: string;
  createdAt: Date;
};

export function internalNotification(req: ContactPayload, company: Company) {
  const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Kinshasa" }).format(req.createdAt);
  const lang = localeInfo(req.locale);
  const phoneDigits = req.phone.replace(/[^\d+]/g, "");
  const subject = `Nouvelle demande : ${req.service || "Contact"} — ${req.name}`;
  const replySubject = `Re : votre demande auprès de KlyroIA${req.service ? ` (${req.service})` : ""}`;

  const rows: [string, string][] = [
    ["Nom", esc(req.name)],
    ["E-mail", `<a href="mailto:${esc(req.email)}" style="color:${C.lavender};font-weight:600">${esc(req.email)}</a>`],
    ["Téléphone", req.phone ? `<a href="tel:${esc(phoneDigits)}" style="color:${C.lavender};font-weight:600">${esc(req.phone)}</a>` : "—"],
    ["Entreprise", req.company ? esc(req.company) : "—"],
    ["Objet", esc(req.service || "—")],
    ["Langue du visiteur", `${esc(lang.french)} (${esc(lang.code)})`],
    ["Reçue le", esc(date)],
  ];

  const body = `
<p style="margin:0 0 6px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:${C.lavender};font-weight:700">Formulaire de contact · klyroia.com</p>
<h1 class="h1" style="margin:0 0 22px;font-size:28px;line-height:1.25;font-weight:700;color:${C.ink}">Nouvelle demande de contact</h1>
<table role="presentation" class="kv" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.line};font-size:15px">
${rows
  .map(
    ([k, v]) => `<tr><td width="170" style="padding:11px 12px 11px 0;border-bottom:1px solid ${C.line};color:${C.muted};vertical-align:top">${k}</td><td style="padding:11px 0;border-bottom:1px solid ${C.line};color:${C.ink};font-weight:600;vertical-align:top">${v}</td></tr>`,
  )
  .join("\n")}
</table>
<p style="margin:28px 0 10px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:${C.muted};font-weight:700">Message</p>
<div style="background:${C.cream};border-left:4px solid ${C.lavender};border-radius:10px;padding:18px 20px;font-size:15px;line-height:1.65;color:${C.ink};white-space:pre-wrap">${esc(req.message)}</div>
<div style="margin-top:28px">
${button(`mailto:${req.email}?subject=${encodeURIComponent(replySubject)}`, "Répondre par e-mail")}
${phoneDigits.replace(/\D/g, "").length >= 8 ? button(`https://wa.me/${phoneDigits.replace(/\D/g, "")}`, "Écrire sur WhatsApp", C.green) : ""}
${button(`${SITE_URL}/admin/demandes/${req.id}`, "Ouvrir dans l'administration", C.lavender)}
</div>`;

  const footer = `<strong style="color:${C.ink}">KlyroIA</strong> — ${esc(company.tagline)}<br>
Notification automatique envoyée par le site klyroia.com. Répondez directement à cet e-mail pour écrire au visiteur.<br>
Référence de la demande : ${esc(req.id)}`;

  const html = layout({
    lang: "fr",
    dir: "ltr",
    preheader: `${req.name} — ${req.service || "Contact"}`,
    banner: "/email/bandeau-agents-ia.jpg",
    bannerAlt: "Bureau moderne équipé de solutions d'intelligence artificielle",
    body,
    footer,
  });

  const text = [
    "Nouvelle demande de contact — klyroia.com",
    "",
    `Nom : ${req.name}`,
    `E-mail : ${req.email}`,
    `Téléphone : ${req.phone || "—"}`,
    `Entreprise : ${req.company || "—"}`,
    `Objet : ${req.service || "—"}`,
    `Langue du visiteur : ${lang.french} (${lang.code})`,
    `Reçue le : ${date}`,
    "",
    "Message :",
    req.message,
    "",
    `Administration : ${SITE_URL}/admin/demandes/${req.id}`,
    `Référence : ${req.id}`,
  ].join("\n");

  return { subject, html, text };
}

/* ───────────── Modèle B : confirmation automatique au visiteur ───────────── */

export function visitorConfirmation(
  req: Pick<ContactPayload, "name" | "service" | "locale">,
  company: Company,
  t: (s: string, vars?: Record<string, string>) => string,
  opts: { showService: boolean },
) {
  const l = localeInfo(req.locale);
  const align = l.dir === "rtl" ? "right" : "left";
  const name = req.name.trim();
  const waDigits = company.whatsapp.replace(/\D/g, "");
  const subject = t("Nous avons bien reçu votre demande — KlyroIA");
  const colon = req.locale === "fr" ? " : " : ": ";

  const paragraphs = [
    t("Nous vous remercions d'avoir contacté KlyroIA."),
    t("Votre demande a bien été reçue et sera examinée avec attention par notre équipe."),
    t("Nous vous répondrons dans les meilleurs délais."),
    t("En attendant, vous pouvez découvrir nos solutions en intelligence artificielle, automatisation et transformation numérique sur notre site web."),
  ];

  const serviceBlock = opts.showService && req.service
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 4px"><tr><td style="background:${C.lavenderSoft};border-radius:12px;padding:16px 20px;font-family:${FONT};text-align:${align}">
<p style="margin:0 0 4px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:${C.lavender};font-weight:700">${esc(t("Objet de votre demande"))}</p>
<p style="margin:0;font-size:16px;font-weight:600;color:${C.ink}">${esc(t(req.service))}</p>
</td></tr></table>`
    : "";

  const body = `
<h1 class="h1" style="margin:0 0 18px;font-size:26px;line-height:1.3;font-weight:700;color:${C.ink}">${esc(t("Bonjour {name},", { name }))}</h1>
${paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.7;color:${C.ink}">${esc(p)}</p>`).join("\n")}
${serviceBlock}
<div style="margin-top:26px">
${button(SITE_URL + (req.locale === "fr" ? "" : `/${req.locale}`), t("Découvrir nos solutions"))}
${waDigits ? button(`https://wa.me/${waDigits}`, t("Nous écrire sur WhatsApp"), C.green) : ""}
</div>
<p style="margin:26px 0 0;font-size:16px;line-height:1.7;color:${C.ink}">${esc(t("Cordialement,"))}<br><strong>${esc(t("L'équipe KlyroIA"))}</strong><br><span style="color:${C.lavender};font-style:italic">${esc(t(company.tagline))}</span></p>`;

  const footer = `<strong style="color:${C.ink}">KlyroIA</strong> — ${esc(t("Intelligence artificielle, agents IA et automatisation"))}<br>
${esc(t("E-mail"))}${colon}<a href="mailto:${esc(company.email)}" style="color:${C.lavender}">${esc(company.email)}</a> · ${esc(t("Téléphone / WhatsApp"))}${colon}<span dir="ltr">${esc(company.phone)}</span><br>
${esc(t(company.address))} · <a href="${SITE_URL}" style="color:${C.lavender}">klyroia.com</a><br>
<span style="font-size:12px">${esc(t("Vous recevez cet e-mail car une demande a été envoyée avec cette adresse depuis le formulaire de contact de klyroia.com."))}</span>`;

  const html = layout({
    lang: l.hreflang,
    dir: l.dir,
    preheader: t("Votre demande a bien été reçue et sera examinée avec attention par notre équipe."),
    banner: "/email/bandeau-equipe.jpg",
    bannerAlt: t("L'équipe KlyroIA au travail sur des projets d'intelligence artificielle"),
    body,
    footer,
  });

  const text = [
    t("Bonjour {name},", { name }),
    "",
    ...paragraphs,
    ...(opts.showService && req.service ? ["", `${t("Objet de votre demande")}${colon}${t(req.service)}`] : []),
    "",
    t("Cordialement,"),
    t("L'équipe KlyroIA"),
    t(company.tagline),
    "",
    `${company.email} · ${company.phone} · ${SITE_URL}`,
  ].join("\n");

  return { subject, html, text };
}

/* ───────────── Code de réinitialisation du mot de passe (administration) ───────────── */

export function passwordResetEmail(name: string, code: string, minutes: number) {
  const subject = `Votre code de réinitialisation KlyroIA : ${code}`;
  const body = `
<p style="margin:0 0 6px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:${C.lavender};font-weight:700">Espace d'administration</p>
<h1 class="h1" style="margin:0 0 18px;font-size:26px;line-height:1.3;font-weight:700;color:${C.ink}">Réinitialisation du mot de passe</h1>
<p style="margin:0 0 14px;font-size:16px;line-height:1.7">Bonjour ${esc(name)},</p>
<p style="margin:0 0 20px;font-size:16px;line-height:1.7">Une demande de réinitialisation du mot de passe a été faite pour votre accès à l'espace d'administration de klyroia.com. Saisissez ce code sur la page « Mot de passe oublié » :</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="background:${C.lavenderSoft};border-radius:14px;padding:22px 12px">
<span style="font-family:${FONT};font-size:36px;font-weight:700;letter-spacing:10px;color:${C.ink}">${esc(code)}</span>
</td></tr></table>
<p style="margin:20px 0 14px;font-size:15px;line-height:1.7;color:${C.muted}">Ce code est valable <strong style="color:${C.ink}">${minutes} minutes</strong> et ne peut être utilisé qu'une seule fois. Ne le communiquez à personne : l'équipe KlyroIA ne vous le demandera jamais.</p>
<p style="margin:0;font-size:15px;line-height:1.7;color:${C.muted}">Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail : votre mot de passe actuel reste inchangé.</p>`;
  const footer = `<strong style="color:${C.ink}">KlyroIA</strong> — message de sécurité automatique envoyé par klyroia.com.`;
  const html = layout({ lang: "fr", dir: "ltr", preheader: `Code : ${code} (valable ${minutes} minutes)`, banner: "/email/bandeau-agents-ia.jpg", bannerAlt: "KlyroIA", body, footer });
  const text = `Bonjour ${name},\n\nVotre code de réinitialisation du mot de passe KlyroIA : ${code}\nIl est valable ${minutes} minutes et ne peut être utilisé qu'une seule fois.\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail : votre mot de passe actuel reste inchangé.`;
  return { subject, html, text };
}

/* ───────────── Alerte de connexion à l'administration ───────────── */

export function loginAlertEmail(name: string, when: Date, device: string) {
  const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Kinshasa" }).format(when);
  const subject = "Nouvelle connexion à l'administration KlyroIA";
  const body = `
<p style="margin:0 0 6px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:${C.lavender};font-weight:700">Sécurité</p>
<h1 class="h1" style="margin:0 0 18px;font-size:26px;line-height:1.3;font-weight:700;color:${C.ink}">Nouvelle connexion à votre compte</h1>
<p style="margin:0 0 14px;font-size:16px;line-height:1.7">Bonjour ${esc(name)},</p>
<p style="margin:0 0 18px;font-size:16px;line-height:1.7">Une connexion à l'espace d'administration de klyroia.com vient d'avoir lieu avec votre compte.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.line};font-size:15px">
<tr><td width="150" style="padding:10px 12px 10px 0;border-bottom:1px solid ${C.line};color:${C.muted}">Date et heure</td><td style="padding:10px 0;border-bottom:1px solid ${C.line};font-weight:600">${esc(date)} (heure de Kinshasa)</td></tr>
<tr><td width="150" style="padding:10px 12px 10px 0;border-bottom:1px solid ${C.line};color:${C.muted}">Appareil</td><td style="padding:10px 0;border-bottom:1px solid ${C.line};font-weight:600">${esc(device)}</td></tr>
</table>
<p style="margin:20px 0 0;font-size:15px;line-height:1.7;color:${C.muted}">C'est vous ? Aucune action n'est nécessaire.<br><strong style="color:${C.ink}">Ce n'est pas vous ?</strong> Changez immédiatement votre mot de passe avec « Mot de passe oublié » sur la page de connexion : toutes les sessions ouvertes seront fermées.</p>`;
  const footer = `<strong style="color:${C.ink}">KlyroIA</strong> — message de sécurité automatique envoyé par klyroia.com.`;
  const html = layout({ lang: "fr", dir: "ltr", preheader: `Connexion le ${date}`, banner: "/email/bandeau-agents-ia.jpg", bannerAlt: "KlyroIA", body, footer });
  const text = `Bonjour ${name},\n\nUne connexion à l'administration de klyroia.com vient d'avoir lieu avec votre compte.\nDate : ${date} (heure de Kinshasa)\nAppareil : ${device}\n\nCe n'est pas vous ? Changez immédiatement votre mot de passe avec « Mot de passe oublié » sur la page de connexion.`;
  return { subject, html, text };
}
