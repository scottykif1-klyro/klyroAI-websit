import { count, eq, sql } from "drizzle-orm";
import { AlertTriangle } from "lucide-react";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { builtinDictionary } from "@/lib/i18n";
import { AdminHeader } from "@/components/admin/ui";
import { TranslationManager } from "@/components/admin/translation-manager";
import { LOCALE_LIST, normalizeText } from "@/i18n/locales";
import { UI_STRINGS } from "@/i18n/ui-strings";
import { TRANSLATION_MODEL } from "@/lib/i18n-translate";

export const metadata = { title: "Traductions" };
export const dynamic = "force-dynamic";

export default async function TranslationsPage() {
  await requireUser("ADMIN");
  const [sources, perLocale] = await Promise.all([
    db.select({ source: schema.i18nSources.source }).from(schema.i18nSources),
    db
      .select({ locale: schema.translations.locale, n: count() })
      .from(schema.translations)
      .innerJoin(schema.i18nSources, eq(schema.translations.hash, schema.i18nSources.hash))
      .groupBy(schema.translations.locale),
  ]);
  const counts = new Map(perLocale.map((r) => [r.locale, Number(r.n)]));
  const total = sources.length;
  const rows = LOCALE_LIST.filter((l) => l.code !== "fr").map((l) => {
    const builtin = builtinDictionary(l.code);
    const builtinHits = sources.filter((s) => builtin[normalizeText(s.source)] !== undefined).length;
    return { code: l.code, native: l.native, french: l.french, dir: l.dir, translated: Math.min(total, builtinHits + (counts.get(l.code) ?? 0)) };
  });
  const [{ last }] = await db.select({ last: sql<string | null>`max(${schema.i18nSources.seenAt})::text` }).from(schema.i18nSources);
  const configured = Boolean(process.env.ANTHROPIC_API_KEY);

  return (
    <>
      <AdminHeader
        title="Traductions"
        description={`${LOCALE_LIST.length} langues. Le site est rédigé en français ; les autres langues sont générées par ${TRANSLATION_MODEL} puis enregistrées en base.`}
      />
      {!configured && (
        <p className="mb-6 flex gap-2 rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden /> ANTHROPIC_API_KEY n&apos;est pas configurée : la génération des traductions est impossible.
        </p>
      )}
      <TranslationManager rows={rows} total={total} lastScan={last} uiStrings={UI_STRINGS} />
    </>
  );
}
