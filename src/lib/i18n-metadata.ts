import "server-only";
import type { Metadata } from "next";
import { DEFAULT_LOCALE, localeInfo, localizePath } from "@/i18n/locales";
import { SITE_URL } from "./site";
import { getIndexedLocales, getLocale, getTranslator } from "./i18n";

type Title = Metadata["title"];

function translateTitle(title: Title, t: (s: string) => string): Title {
  if (!title) return title;
  if (typeof title === "string") return t(title);
  if ("absolute" in title && title.absolute) return { ...title, absolute: t(title.absolute) };
  if ("default" in title && title.default) return { ...title, default: t(title.default) };
  return title;
}

const plain = (v: unknown, t: (s: string) => string) => (typeof v === "string" ? t(v) : v);

/**
 * Adapte les métadonnées d'une page à la langue de la requête : titre et description
 * traduits, adresse canonique de la langue, liens hreflang vers chaque langue publiée,
 * locale Open Graph.
 */
export async function localizeMetadata(meta: Metadata): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslator(locale);
  const info = localeInfo(locale);
  const indexed = await getIndexedLocales();

  const canonical = typeof meta.alternates?.canonical === "string" ? meta.alternates.canonical : undefined;
  const path = canonical ? canonical.replace(SITE_URL, "") || "/" : undefined;

  const out: Metadata = { ...meta };
  if (locale !== DEFAULT_LOCALE) {
    out.title = translateTitle(meta.title, t);
    out.description = typeof meta.description === "string" ? t(meta.description) : meta.description;
    if (meta.openGraph) {
      out.openGraph = { ...meta.openGraph, title: plain(meta.openGraph.title, t) as string, description: plain(meta.openGraph.description, t) as string };
    }
    if (meta.twitter) {
      out.twitter = { ...meta.twitter, title: plain(meta.twitter.title, t) as string, description: plain(meta.twitter.description, t) as string };
    }
    if (meta.other && "content-language" in meta.other) out.other = { ...meta.other, "content-language": info.hreflang };
  }
  if (out.openGraph || locale !== DEFAULT_LOCALE) {
    out.openGraph = {
      ...(out.openGraph ?? {}),
      locale: info.og,
      alternateLocale: indexed.filter((l) => l !== locale).map((l) => localeInfo(l).og),
      ...(path && out.openGraph && "url" in out.openGraph ? { url: SITE_URL + localizePath(path, locale) } : {}),
    };
  }
  if (path) {
    const languages: Record<string, string> = {};
    for (const l of indexed) languages[localeInfo(l).hreflang] = SITE_URL + localizePath(path, l);
    languages["x-default"] = SITE_URL + localizePath(path, DEFAULT_LOCALE);
    const own = SITE_URL + localizePath(path, locale);
    out.alternates = { ...meta.alternates, canonical: own, languages };
    // Une langue pas encore traduite n'est pas proposée aux moteurs de recherche.
    if (!indexed.includes(locale)) out.robots = { index: false, follow: true };
  }
  return out;
}
