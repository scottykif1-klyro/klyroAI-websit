import { NextResponse } from "next/server";
import { getAvailableLocales } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** Langues réellement traduites (utilisé par le routage des langues). */
export async function GET() {
  const locales = await getAvailableLocales();
  return NextResponse.json({ locales }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=120" } });
}
