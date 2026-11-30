import "server-only";
import { inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { decrypt, encrypt } from "@/lib/crypto";

/**
 * Configuration des intégrations, modifiable depuis /admin/configuration.
 * Ordre de priorité : valeur enregistrée dans l'administration, puis variable d'environnement, puis défaut.
 * Les secrets sont chiffrés en base et ne sont jamais renvoyés au navigateur.
 */
export const CONFIG_FIELDS = {
  "whatsapp.phoneNumberId": { env: "WHATSAPP_PHONE_NUMBER_ID", secret: false, default: "" },
  "whatsapp.wabaId": { env: "WHATSAPP_BUSINESS_ACCOUNT_ID", secret: false, default: "" },
  "whatsapp.accessToken": { env: "WHATSAPP_ACCESS_TOKEN", secret: true, default: "" },
  "whatsapp.appSecret": { env: "WHATSAPP_APP_SECRET", secret: true, default: "" },
  "whatsapp.verifyToken": { env: "WHATSAPP_VERIFY_TOKEN", secret: true, default: "" },
  "whatsapp.apiVersion": { env: "WHATSAPP_API_VERSION", secret: false, default: "v23.0" },
  "anthropic.apiKey": { env: "ANTHROPIC_API_KEY", secret: true, default: "" },
  "agent.enabled": { env: "", secret: false, default: "true" },
  "agent.model": { env: "AGENT_MODEL", secret: false, default: "claude-opus-5-5" },
  "agent.effort": { env: "", secret: false, default: "low" },
  "agent.name": { env: "", secret: false, default: "l'assistant KlyroIA" },
  "agent.instructions": { env: "", secret: false, default: "" },
  "agent.handoffMessage": {
    env: "",
    secret: false,
    default:
      "Je transmets votre demande à un conseiller KlyroIA, qui vous répond ici même dans les meilleurs délais. / I'm passing your request to a KlyroIA advisor, who will reply here shortly.",
  },
  "agent.maxRepliesPerHour": { env: "", secret: false, default: "40" },
  "notify.emails": { env: "", secret: false, default: "" },
  "notify.emailOnHandoff": { env: "", secret: false, default: "true" },
  "notify.emailOnNewLead": { env: "", secret: false, default: "false" },
} as const;

export type ConfigKey = keyof typeof CONFIG_FIELDS;
export type AppConfig = Record<ConfigKey, string>;
export type ConfigSource = "admin" | "env" | "default";

let cache: { at: number; values: AppConfig; sources: Record<ConfigKey, ConfigSource> } | null = null;
const TTL = 30_000;

export function invalidateConfig() {
  cache = null;
}

export async function loadConfig() {
  if (cache && Date.now() - cache.at < TTL) return cache;
  const keys = Object.keys(CONFIG_FIELDS) as ConfigKey[];
  const rows = await db.select().from(schema.appConfig).where(inArray(schema.appConfig.key, keys));
  const stored = new Map(rows.map((r) => [r.key, r]));
  const values = {} as AppConfig;
  const sources = {} as Record<ConfigKey, ConfigSource>;
  for (const key of keys) {
    const field = CONFIG_FIELDS[key];
    const row = stored.get(key);
    let value = "";
    if (row?.value) {
      try {
        value = row.secret ? decrypt(row.value) : row.value;
      } catch {
        console.error(`[config] ${key} illisible (clé de chiffrement modifiée ?) : ressaisissez-le dans l'administration.`);
      }
    }
    if (value) sources[key] = "admin";
    else if (field.env && process.env[field.env]) {
      value = process.env[field.env]!;
      sources[key] = "env";
    } else {
      value = field.default;
      sources[key] = "default";
    }
    values[key] = value.trim();
  }
  cache = { at: Date.now(), values, sources };
  return cache;
}

export async function getConfig() {
  return (await loadConfig()).values;
}

export async function saveConfig(entries: Partial<Record<ConfigKey, string>>, userId: string) {
  for (const [key, raw] of Object.entries(entries) as [ConfigKey, string][]) {
    const field = CONFIG_FIELDS[key];
    if (!field) continue;
    const value = raw.trim();
    const stored = field.secret && value ? encrypt(value) : value;
    await db
      .insert(schema.appConfig)
      .values({ key, value: stored, secret: field.secret, updatedBy: userId })
      .onConflictDoUpdate({ target: schema.appConfig.key, set: { value: stored, secret: field.secret, updatedBy: userId } });
  }
  invalidateConfig();
}

export function isWhatsAppConfigured(c: AppConfig) {
  return Boolean(c["whatsapp.phoneNumberId"] && c["whatsapp.accessToken"] && c["whatsapp.appSecret"] && c["whatsapp.verifyToken"]);
}
