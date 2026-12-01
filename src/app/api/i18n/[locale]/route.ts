import { NextResponse } from "next/server";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/locales";
import { getDictionary } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** Dictionnaire public (lecture seule) d'une langue : texte français → traduction. */
export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) {
    return NextResponse.json({ error: "Langue inconnue" }, { status: 404 });
  }
  const { dict, version } = await getDictionary(locale);
  return NextResponse.json(
    { locale, version, dict },
    { headers: { "Cache-Control": "public, max-age=300, s-maxage=600, stale-while-revalidate=86400" } },
  );
}
