import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { count, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { DEFAULT_LOCALE, isLocale, LOCALE_CODES, LOCALE_HEADER, normalizeText } from "@/i18n/locales";
import en from "@/i18n/builtin/en.json";

/**
 * Traductions intégrées au code (relues à la main). Les traductions générées ou corrigées
 * depuis l'administration (table `translations`) les complètent et les remplacent.
 */
const BUILTIN: Record<string, Record<string, string>> = { en };

export type Dictionary = Record<string, string>;

export function hashText(source: string) {
  return createHash("sha1").update(normalizeText(source)).digest("hex");
}

/** Langue de la requête en cours (déterminée par le proxy à partir de l'URL). */
export async function getLocale(): Promise<string> {
  try {
    const h = await headers();
    const l = h.get(LOCALE_HEADER);
    return isLocale(l) ? l : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

const TTL = 5 * 60 * 1000;
const cache = new Map<string, { at: number; dict: Dictionary; version: string }>();

export function invalidateDictionaries() {
  cache.clear();
  enabledCache = null;
}

async function loadDictionary(locale: string): Promise<{ dict: Dictionary; version: string }> {
  const dict: Dictionary = { ...(BUILTIN[locale] ?? {}) };
  let latest = 0;
  try {
    const rows = await db
      .select({ source: schema.translations.source, text: schema.translations.text, updatedAt: schema.translations.updatedAt })
      .from(schema.translations)
      .where(inArray(schema.translations.locale, [locale]));
    for (const r of rows) {
      dict[normalizeText(r.source)] = r.text;
      latest = Math.max(latest, r.updatedAt.getTime());
    }
  } catch (err) {
    console.error("[i18n] lecture des traductions impossible", err);
  }
  return { dict, version: `${Object.keys(dict).length}-${latest.toString(36)}` };
}

/** Dictionnaire complet d'une langue (texte source normalisé → traduction). */
export async function getDictionary(locale: string): Promise<{ dict: Dictionary; version: string }> {
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) return { dict: {}, version: "fr" };
  const hit = cache.get(locale);
  if (hit && Date.now() - hit.at < TTL) return hit;
  const loaded = await loadDictionary(locale);
  cache.set(locale, { at: Date.now(), ...loaded });
  return loaded;
}

/** Fonction de traduction côté serveur (métadonnées, e-mails…). Repli sur le français. */
export async function getTranslator(locale: string) {
  const { dict } = await getDictionary(locale);
  return (source: string, vars?: Record<string, string>) => {
    let out = dict[normalizeText(source)] ?? source;
    if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
    return out;
  };
}

let enabledCache: { at: number; locales: string[] } | null = null;

/**
 * Langues réellement disponibles : le français, plus chaque langue dont au moins 90 % des
 * textes du site sont traduits. Seules ces langues sont proposées dans le sélecteur, par la
 * détection automatique et aux moteurs de recherche (hreflang, plan du site).
 */
export async function getIndexedLocales(): Promise<string[]> {
  if (enabledCache && Date.now() - enabledCache.at < TTL) return enabledCache.locales;
  const locales = [DEFAULT_LOCALE];
  try {
    const sources = await db.select({ hash: schema.i18nSources.hash, source: schema.i18nSources.source }).from(schema.i18nSources);
    const counts = await db
      .select({ locale: schema.translations.locale, n: count() })
      .from(schema.translations)
      .groupBy(schema.translations.locale);
    const byLocale = new Map(counts.map((c) => [c.locale, Number(c.n)]));
    for (const code of LOCALE_CODES) {
      if (code === DEFAULT_LOCALE) continue;
      const builtin = BUILTIN[code] ?? {};
      if (!sources.length) {
        if (Object.keys(builtin).length) locales.push(code);
        continue;
      }
      const builtinHits = sources.filter((s) => builtin[normalizeText(s.source)] !== undefined).length;
      const covered = Math.min(sources.length, builtinHits + (byLocale.get(code) ?? 0));
      if (covered / sources.length >= 0.9) locales.push(code);
    }
  } catch {
    for (const code of Object.keys(BUILTIN)) if (Object.keys(BUILTIN[code]).length) locales.push(code);
  }
  enabledCache = { at: Date.now(), locales };
  return locales;
}

/** Alias explicite : langues proposées aux visiteurs. */
export const getAvailableLocales = getIndexedLocales;

export function builtinDictionary(locale: string): Dictionary {
  return BUILTIN[locale] ?? {};
}
