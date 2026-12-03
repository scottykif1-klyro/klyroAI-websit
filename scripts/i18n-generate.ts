/**
 * Génère les traductions manquantes de toutes les langues du site (Claude Haiku 5.5).
 * Exécuté automatiquement à chaque déploiement de production (après les migrations),
 * et manuellement avec : npm run i18n:generate
 *
 * - Textes sources : src/i18n/sources.json (textes du site) + textes enregistrés par
 *   « Analyser le site » dans l'administration (table i18n_sources).
 * - Seuls les textes sans traduction sont envoyés ; les traductions existantes sont gardées.
 * - Durée limitée (I18N_TIME_BUDGET_MIN, 20 min par défaut) : ce qui reste est complété
 *   au déploiement suivant ou depuis l'administration. Aucune erreur ne bloque le déploiement.
 */
import "dotenv/config";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import { DEFAULT_LOCALE, isTranslatable, LOCALE_CODES, normalizeText } from "../src/i18n/locales";
import { translateTexts } from "../src/i18n/translate-core";

const BATCH = 50;
const CONCURRENCY = Number(process.env.I18N_CONCURRENCY || 6);
const BUDGET_MS = Number(process.env.I18N_TIME_BUDGET_MIN || 20) * 60 * 1000;
const hash = (s: string) => createHash("sha1").update(normalizeText(s)).digest("hex");

async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) return console.log("ℹ Traductions : DATABASE_URL absent, génération ignorée.");
  if (!process.env.ANTHROPIC_API_KEY) return console.log("ℹ Traductions : ANTHROPIC_API_KEY absent, génération ignorée.");
  const started = Date.now();
  const client = postgres(url, { max: CONCURRENCY + 1, prepare: false });
  const db = drizzle(client, { schema });
  const anthropic = new Anthropic({ maxRetries: 6 });

  // 1) Textes sources : fichier du dépôt + textes déjà enregistrés en base.
  const fileSources: string[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/i18n/sources.json"), "utf8"));
  const rows = fileSources.map(normalizeText).filter(isTranslatable).map((s) => ({ hash: hash(s), source: s, seenAt: new Date() }));
  for (let i = 0; i < rows.length; i += 500) {
    await db.insert(schema.i18nSources).values(rows.slice(i, i + 500)).onConflictDoUpdate({ target: schema.i18nSources.hash, set: { seenAt: sql`now()` } });
  }
  const sources = await db.select().from(schema.i18nSources);
  const builtinDir = path.join(process.cwd(), "src/i18n/builtin");
  const builtin: Record<string, Record<string, string>> = {};
  for (const f of fs.readdirSync(builtinDir)) builtin[f.replace(/\.json$/, "")] = JSON.parse(fs.readFileSync(path.join(builtinDir, f), "utf8"));

  // 2) Lots à traduire, langue par langue.
  type Job = { locale: string; items: { hash: string; source: string }[] };
  const jobs: Job[] = [];
  for (const locale of LOCALE_CODES) {
    if (locale === DEFAULT_LOCALE) continue;
    const done = new Set((await db.select({ hash: schema.translations.hash }).from(schema.translations).where(eq(schema.translations.locale, locale))).map((r) => r.hash));
    const missing = sources.filter((s) => !done.has(s.hash) && builtin[locale]?.[normalizeText(s.source)] === undefined);
    for (let i = 0; i < missing.length; i += BATCH) jobs.push({ locale, items: missing.slice(i, i + BATCH) });
  }
  const total = jobs.reduce((n, j) => n + j.items.length, 0);
  console.log(`▸ Traductions : ${sources.length} textes sources, ${total} traductions manquantes (${jobs.length} lots).`);

  // 3) Traduction en parallèle, dans la limite du temps imparti.
  let translated = 0;
  let failed = 0;
  const perLocale = new Map<string, number>();
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      if (Date.now() - started > BUDGET_MS) return;
      try {
        const res = await translateTexts(anthropic, job.locale, job.items.map((i) => i.source));
        const values = job.items
          .map((it, i) => (res.has(i) ? { locale: job.locale, hash: it.hash, source: it.source, text: res.get(i)!, origin: "ai", updatedAt: new Date() } : null))
          .filter((v): v is NonNullable<typeof v> => v !== null);
        if (values.length) {
          await db
            .insert(schema.translations)
            .values(values)
            .onConflictDoUpdate({ target: [schema.translations.locale, schema.translations.hash], set: { text: sql`excluded.text`, source: sql`excluded.source`, updatedAt: sql`now()` } });
        }
        translated += values.length;
        perLocale.set(job.locale, (perLocale.get(job.locale) ?? 0) + values.length);
      } catch (err) {
        failed += job.items.length;
        console.warn(`! Lot non traduit (${job.locale}) : ${err instanceof Error ? err.message : err}`);
      }
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  const left = jobs.reduce((n, j) => n + j.items.length, 0);
  console.log(`✓ Traductions : ${translated} ajoutées, ${failed} en échec, ${left} reportées au prochain déploiement (${Math.round((Date.now() - started) / 1000)} s).`);
  if (perLocale.size) console.log(`  ${[...perLocale].map(([l, n]) => `${l}:${n}`).join(" ")}`);
  await client.end();
}

main().catch((err) => {
  // Jamais bloquant : le site fonctionne, les langues incomplètes restent masquées.
  console.warn("! Génération des traductions interrompue :", err instanceof Error ? err.message : err);
  process.exit(0);
});
