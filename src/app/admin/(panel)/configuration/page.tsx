import { desc, eq } from "drizzle-orm";
import { CheckCircle2, CircleAlert, KeyRound } from "lucide-react";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { CONFIG_FIELDS, isWhatsAppConfigured, loadConfig, type ConfigKey } from "@/lib/config";
import { mask } from "@/lib/crypto";
import { isMailConfigured } from "@/lib/mail";
import { SITE_URL } from "@/lib/site";
import { generateVerifyToken, registerNumber, saveConfigSection, subscribeWebhooks, testAnthropic, testWhatsApp } from "@/app/admin/config-actions";
import { AdminHeader, Badge } from "@/components/admin/ui";
import { StatefulForm } from "@/components/admin/stateful-form";
import { ActionTester } from "@/components/admin/action-tester";
import { CopyButton } from "@/components/admin/copy-button";
import { buttonClass } from "@/components/ui/button";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Configuration WhatsApp et IA" };

const LABELS: Partial<Record<ConfigKey, { label: string; help?: string; placeholder?: string }>> = {
  "whatsapp.phoneNumberId": { label: "Phone Number ID", help: "Meta → WhatsApp → Configuration de l'API : identifiant numérique du numéro (≠ numéro de téléphone).", placeholder: "Ex. 1234567890123456" },
  "whatsapp.wabaId": { label: "WhatsApp Business Account ID", help: "Même page, « ID du compte WhatsApp Business ».", placeholder: "Ex. 109876543210987" },
  "whatsapp.accessToken": { label: "Jeton d'accès permanent (utilisateur système)", help: "Business Manager → Utilisateurs système → Générer un jeton (autorisations whatsapp_business_messaging et whatsapp_business_management)." },
  "whatsapp.appSecret": { label: "Clé secrète de l'application (App Secret)", help: "developers.facebook.com → votre application → Paramètres → Général. Sert à vérifier la signature de chaque webhook." },
  "whatsapp.verifyToken": { label: "Jeton de vérification du webhook", help: "Chaîne libre (16 caractères min.) à recopier dans Meta lors de la configuration du webhook." },
  "whatsapp.apiVersion": { label: "Version de l'API Graph", placeholder: "v23.0" },
  "anthropic.apiKey": { label: "Clé API Anthropic", help: "console.anthropic.com → Settings → API keys (commence par sk-ant-)." },
  "agent.model": { label: "Modèle Claude", help: "Par défaut claude-opus-5-5 (avec bascule automatique en cas de refus)." },
  "agent.effort": { label: "Niveau de réflexion", help: "low : réponses rapides (recommandé pour WhatsApp) ; medium / high : plus réfléchi, plus lent et plus coûteux." },
  "agent.name": { label: "Nom de l'agent", help: "Comment l'agent se présente (ex. « l'assistant KlyroIA »)." },
  "agent.instructions": { label: "Consignes complémentaires", help: "Règles propres à votre équipe : ton, horaires de l'équipe, informations à toujours demander, sujets à transférer…" },
  "agent.handoffMessage": { label: "Message de transfert de secours", help: "Envoyé au client si l'IA rencontre une erreur et doit passer la main." },
  "agent.maxRepliesPerHour": { label: "Réponses IA max. par conversation et par heure", help: "Protection contre les boucles (robots, spam). Au-delà, la conversation est transférée à l'équipe." },
  "notify.emails": { label: "Destinataires des alertes e-mail", help: "Adresses séparées par des virgules (ex. support@klyroia.com)." },
  "notify.emailOnHandoff": { label: "E-mail à chaque transfert vers l'équipe" },
  "notify.emailOnNewLead": { label: "E-mail à chaque nouveau contact WhatsApp" },
};

type Cfg = Awaited<ReturnType<typeof loadConfig>>;

function Field({ k, cfg, textarea }: { k: ConfigKey; cfg: Cfg; textarea?: boolean }) {
  const meta = LABELS[k] ?? { label: k };
  const field = CONFIG_FIELDS[k];
  const value = cfg.values[k];
  const source = cfg.sources[k];
  const id = k.replace(".", "-");
  if (k === "agent.enabled" || k.startsWith("notify.emailOn"))
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name={k} defaultChecked={value === "true"} className="h-4 w-4 accent-brand-500" /> {k === "agent.enabled" ? "Agent IA activé (sinon, chaque nouveau message est transféré à l'équipe)" : meta.label}
      </label>
    );
  return (
    <div>
      <label htmlFor={id} className="field-label flex flex-wrap items-center gap-2">
        {meta.label}
        {field.secret && value && <Badge tone="success">Enregistré {mask(value)}</Badge>}
        {source === "env" && <Badge tone="muted">Variable d&apos;environnement</Badge>}
      </label>
      {k === "agent.effort" ? (
        <select id={id} name={k} defaultValue={value} className="field">
          <option value="low">low — rapide</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      ) : textarea ? (
        <textarea id={id} name={k} defaultValue={value} rows={k === "agent.instructions" ? 6 : 3} className="field" />
      ) : (
        <input
          id={id}
          name={k}
          type={field.secret ? "password" : "text"}
          autoComplete="off"
          defaultValue={field.secret ? "" : value}
          placeholder={field.secret ? (value ? "Laisser vide pour conserver la valeur actuelle" : "Coller la valeur") : meta.placeholder}
          className="field"
        />
      )}
      {meta.help && <p className="mt-1.5 text-xs text-subtle">{meta.help}</p>}
      {field.secret && value && source === "admin" && (
        <label className="mt-1.5 flex items-center gap-2 text-xs text-muted">
          <input type="checkbox" name={`${k}__clear`} className="h-3.5 w-3.5" /> Effacer la valeur enregistrée
        </label>
      )}
    </div>
  );
}

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />}
      <span>{children}</span>
    </li>
  );
}

export default async function ConfigurationPage() {
  await requirePermission("settings.manage");
  const cfg = await loadConfig();
  const c = cfg.values;
  const webhookUrl = `${SITE_URL}/api/whatsapp/webhook`;
  const [logs, [lastInbound], [lastVerified]] = await Promise.all([
    db.select().from(schema.systemLogs).orderBy(desc(schema.systemLogs.createdAt)).limit(60),
    db.select({ at: schema.messages.createdAt }).from(schema.messages).where(eq(schema.messages.sender, "CUSTOMER")).orderBy(desc(schema.messages.createdAt)).limit(1),
    db.select({ at: schema.systemLogs.createdAt }).from(schema.systemLogs).where(eq(schema.systemLogs.message, "Webhook vérifié par Meta.")).orderBy(desc(schema.systemLogs.createdAt)).limit(1),
  ]);
  const encryptionKey = Boolean(process.env.CONFIG_ENCRYPTION_KEY);

  return (
    <>
      <AdminHeader title="WhatsApp et IA" description="Identifiants des services externes, réglages de l'agent et notifications. Les secrets sont chiffrés en base et ne sont jamais réaffichés." />

      <section className="card mb-8 p-6">
        <h2 className="text-lg font-bold">État de l&apos;intégration</h2>
        <ul className="mt-4 grid gap-2 md:grid-cols-2">
          <Check ok={isWhatsAppConfigured(c)}>Identifiants WhatsApp Cloud API {isWhatsAppConfigured(c) ? "renseignés" : "incomplets (Phone Number ID, jeton, App Secret, jeton de vérification)"}</Check>
          <Check ok={Boolean(lastVerified)}>Webhook {lastVerified ? `vérifié par Meta le ${formatDateTime(lastVerified.at)}` : "pas encore vérifié par Meta"}</Check>
          <Check ok={Boolean(lastInbound)}>{lastInbound ? `Dernier message reçu le ${formatDateTime(lastInbound.at)}` : "Aucun message WhatsApp reçu pour le moment"}</Check>
          <Check ok={Boolean(c["anthropic.apiKey"])}>Clé API Anthropic {c["anthropic.apiKey"] ? "renseignée" : "manquante : les messages seront transférés à l'équipe"}</Check>
          <Check ok={c["agent.enabled"] === "true"}>Agent IA {c["agent.enabled"] === "true" ? "activé" : "désactivé"}</Check>
          <Check ok={isMailConfigured()}>E-mails (SMTP) {isMailConfigured() ? "configurés" : "non configurés : alertes uniquement dans le tableau de bord"}</Check>
          <Check ok={encryptionKey}>{encryptionKey ? "Clé de chiffrement dédiée (CONFIG_ENCRYPTION_KEY) définie" : "Chiffrement basé sur AUTH_SECRET — recommandé : définir CONFIG_ENCRYPTION_KEY avant de saisir les secrets"}</Check>
        </ul>
      </section>

      <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
        <section className="card p-6">
          <h2 className="text-lg font-bold">WhatsApp Business Cloud API (Meta)</h2>
          <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm">
            <p className="font-semibold">URL de rappel (Callback URL) à saisir dans Meta</p>
            <p className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[13px] break-all">{webhookUrl} <CopyButton value={webhookUrl} /></p>
            <p className="mt-3 font-semibold">Jeton de vérification (Verify token)</p>
            {c["whatsapp.verifyToken"] ? (
              <p className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[13px] break-all">{c["whatsapp.verifyToken"]} <CopyButton value={c["whatsapp.verifyToken"]} /></p>
            ) : (
              <form action={generateVerifyToken} className="mt-2">
                <button className={buttonClass("primary", "sm")}><KeyRound className="h-4 w-4" aria-hidden /> Générer un jeton</button>
              </form>
            )}
            <p className="mt-3 text-xs text-muted">Champ de webhook à activer : <strong>messages</strong>.</p>
          </div>
          <StatefulForm action={saveConfigSection.bind(null, "whatsapp")} className="mt-6">
            <div className="grid gap-5 md:grid-cols-2">
              {(["whatsapp.phoneNumberId", "whatsapp.wabaId", "whatsapp.accessToken", "whatsapp.appSecret", "whatsapp.verifyToken", "whatsapp.apiVersion"] as ConfigKey[]).map((k) => (
                <Field key={k} k={k} cfg={cfg} />
              ))}
            </div>
          </StatefulForm>
        </section>

        <aside className="space-y-6">
          <section className="card p-6">
            <h3 className="font-bold">1. Tester la connexion</h3>
            <p className="mt-1 mb-3 text-sm text-muted">Vérifie le jeton et lit les informations du numéro auprès de Meta.</p>
            <ActionTester action={testWhatsApp} label="Tester la connexion WhatsApp" successMessage="Connexion à Meta réussie." />
          </section>
          <section className="card p-6">
            <h3 className="font-bold">2. Abonner l&apos;application</h3>
            <p className="mt-1 mb-3 text-sm text-muted">Indispensable pour que Meta envoie les messages de ce compte WhatsApp Business au webhook.</p>
            <ActionTester action={subscribeWebhooks} label="Abonner l'application aux webhooks" successMessage="Application abonnée." />
          </section>
          <section className="card p-6">
            <h3 className="font-bold">3. Enregistrer le numéro (si nécessaire)</h3>
            <p className="mt-1 mb-3 text-sm text-muted">Seulement si Meta indique que le numéro n&apos;est pas enregistré sur la Cloud API. Le PIN à 6 chiffres devient le code de vérification en deux étapes du numéro.</p>
            <ActionTester action={registerNumber} label="Enregistrer le numéro" successMessage="Numéro enregistré sur la Cloud API.">
              <input name="pin" inputMode="numeric" pattern="\d{6}" maxLength={6} required placeholder="PIN à 6 chiffres" className="field" aria-label="PIN" />
            </ActionTester>
          </section>
        </aside>
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-lg font-bold">API Anthropic (Claude)</h2>
          <StatefulForm action={saveConfigSection.bind(null, "anthropic")} className="mt-4">
            <div className="space-y-5">
              {(["anthropic.apiKey", "agent.model", "agent.effort"] as ConfigKey[]).map((k) => <Field key={k} k={k} cfg={cfg} />)}
            </div>
          </StatefulForm>
          <div className="mt-6 border-t border-line pt-5">
            <ActionTester action={testAnthropic} label="Tester la clé Anthropic" successMessage="Clé valide." />
          </div>
        </section>
        <section className="card p-6">
          <h2 className="text-lg font-bold">Notifications de l&apos;équipe</h2>
          <p className="mt-1 text-sm text-muted">Les alertes s&apos;affichent toujours en direct dans le tableau de bord. L&apos;e-mail utilise la messagerie SMTP configurée pour le site.</p>
          <StatefulForm action={saveConfigSection.bind(null, "notifications")} className="mt-4">
            <div className="space-y-4">
              {(["notify.emails", "notify.emailOnHandoff", "notify.emailOnNewLead"] as ConfigKey[]).map((k) => <Field key={k} k={k} cfg={cfg} />)}
            </div>
          </StatefulForm>
        </section>
      </div>

      <section className="card mt-8 p-6">
        <h2 className="text-lg font-bold">Paramètres de l&apos;agent IA</h2>
        <StatefulForm action={saveConfigSection.bind(null, "agent")} className="mt-4">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-5">
              <Field k="agent.enabled" cfg={cfg} />
              <Field k="agent.name" cfg={cfg} />
              <Field k="agent.maxRepliesPerHour" cfg={cfg} />
              <Field k="agent.handoffMessage" cfg={cfg} textarea />
            </div>
            <Field k="agent.instructions" cfg={cfg} textarea />
          </div>
        </StatefulForm>
      </section>

      <section className="card mt-8">
        <h2 className="border-b border-line p-5 text-lg font-bold">Journal technique</h2>
        <ul className="max-h-[480px] divide-y divide-line overflow-y-auto font-mono text-xs">
          {logs.length === 0 && <li className="p-5 text-muted">Aucun événement.</li>}
          {logs.map((l) => (
            <li key={l.id} className="flex gap-3 px-5 py-2.5">
              <span className="shrink-0 text-subtle">{formatDateTime(l.createdAt)}</span>
              <span className={cn("w-12 shrink-0 font-semibold uppercase", l.level === "error" ? "text-danger" : l.level === "warn" ? "text-warning" : "text-success")}>{l.level}</span>
              <span className="w-20 shrink-0 text-muted">{l.source}</span>
              <span className="break-words">{l.message}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
