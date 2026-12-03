"use server";

import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { builtinDictionary, hashText, invalidateDictionaries } from "@/lib/i18n";
import { translateBatch } from "@/lib/i18n-translate";
import { classifyAgentError } from "@/lib/agent/usage";
import { DEFAULT_LOCALE, isLocale, isTranslatable, normalizeText } from "@/i18n/locales";
import { UI_STRINGS } from "@/i18n/ui-strings";

/** Enregistre les textes sources collectés sur les pages publiques (plus les textes d'interface). */
export async function registerSources(texts: string[], reset = false) {
  await requireUser("ADMIN");
  if (!Array.isArray(texts) || texts.length > 2000) return { ok: false as const, error: "Lot invalide." };
  const unique = new Map<string, string>();
  for (const raw of [...texts, ...(reset ? UI_STRINGS : [])]) {
    if (typeof raw !== "string") continue;
    const s = normalizeText(raw);
    if (isTranslatable(s)) unique.set(hashText(s), s);
  }
  if (reset) await db.delete(schema.i18nSources);
  const rows = [...unique].map(([hash, source]) => ({ hash, source, seenAt: new Date() }));
  for (let i = 0; i < rows.length; i += 500) {
    await db
      .insert(schema.i18nSources)
      .values(rows.slice(i, i + 500))
      .onConflictDoUpdate({ target: schema.i18nSources.hash, set: { seenAt: sql`now()` } });
  }
  invalidateDictionaries();
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.i18nSources);
  return { ok: true as const, total: n };
}

const BATCH = 60;

/**
 * Traduit le prochain lot de textes manquants pour une langue.
 * Appelée en boucle par la page d'administration jusqu'à ce qu'il ne reste plus rien.
 */
export async function translateNext(locale: string) {
  await requireUser("ADMIN");
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) return { ok: false as const, error: "Langue invalide." };
  if (!process.env.ANTHROPIC_API_KEY) return { ok: false as const, error: "ANTHROPIC_API_KEY n'est pas configurée sur le serveur." };

  const builtin = builtinDictionary(locale);
  const builtinHashes = Object.keys(builtin).map((s) => hashText(s));
  const done = db.select({ hash: schema.translations.hash }).from(schema.translations).where(eq(schema.translations.locale, locale));
  const missingQuery = db
    .select({ hash: schema.i18nSources.hash, source: schema.i18nSources.source })
    .from(schema.i18nSources)
    .where(and(notInArray(schema.i18nSources.hash, done), builtinHashes.length ? notInArray(schema.i18nSources.hash, builtinHashes) : undefined))
    .orderBy(schema.i18nSources.source);
  const missing = await missingQuery;
  if (!missing.length) return { ok: true as const, translated: 0, remaining: 0 };

  const batch = missing.slice(0, BATCH);
  let result: Map<number, string>;
  try {
    result = await translateBatch(
      locale,
      batch.map((b) => b.source),
    );
  } catch (err) {
    const { type } = classifyAgentError(err);
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[i18n] lot non traduit", locale, type, msg);
    return { ok: false as const, error: type === "credit_insufficient" ? "Crédit Anthropic insuffisant." : `Erreur de traduction (${type}).` };
  }
  const rows = batch
    .map((b, i) => (result.has(i) ? { locale, hash: b.hash, source: b.source, text: result.get(i)!, origin: "ai", updatedAt: new Date() } : null))
    .filter((r): r is NonNullable<typeof r> => r !== null);
  if (rows.length) {
    await db
      .insert(schema.translations)
      .values(rows)
      .onConflictDoUpdate({
        target: [schema.translations.locale, schema.translations.hash],
        set: { text: sql`excluded.text`, source: sql`excluded.source`, updatedAt: sql`now()` },
      });
  }
  invalidateDictionaries();
  if (!rows.length) return { ok: false as const, error: "Le modèle n'a renvoyé aucune traduction exploitable pour ce lot." };
  return { ok: true as const, translated: rows.length, remaining: Math.max(0, missing.length - rows.length) };
}

/** Supprime les traductions générées d'une langue (pour les régénérer). */
export async function clearTranslations(locale: string) {
  await requireUser("ADMIN");
  if (!isLocale(locale)) return { ok: false as const };
  await db.delete(schema.translations).where(and(eq(schema.translations.locale, locale), inArray(schema.translations.origin, ["ai", "ai-review"])));
  invalidateDictionaries();
  return { ok: true as const };
}
