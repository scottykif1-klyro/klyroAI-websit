import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getPosts, getProducts, getProjects, getServices } from "@/lib/queries";
import { getIndexedLocales } from "@/lib/i18n";
import { localeInfo, localizePath } from "@/i18n/locales";

export const dynamic = "force-dynamic";

type Entry = { path: string; lastModified?: Date; priority: number; changeFrequency?: "weekly" };

/** Plan du site multilingue : chaque page, dans chaque langue publiée, avec ses équivalents hreflang. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: Entry[] = ["/", "/a-propos", "/services", "/solutions", "/secteurs", "/realisations", "/blog", "/contact", "/confidentialite", "/conditions-generales"].map(
    (path) => ({ path, changeFrequency: "weekly", priority: path === "/" ? 1 : path === "/confidentialite" || path === "/conditions-generales" ? 0.2 : 0.8 }),
  );
  try {
    const [services, products, projects, posts] = await Promise.all([getServices(), getProducts(), getProjects(), getPosts()]);
    entries.push(
      ...services.map((s) => ({ path: `/services/${s.slug}`, lastModified: s.updatedAt, priority: 0.8 })),
      ...products.map((p) => ({ path: `/solutions/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
      ...projects.map((p) => ({ path: `/realisations/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
      ...posts.map((p) => ({ path: `/blog/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
    );
  } catch {
    // Base indisponible : pages fixes uniquement.
  }
  const locales = await getIndexedLocales();
  return entries.flatMap((e) => {
    const languages: Record<string, string> = Object.fromEntries(locales.map((l) => [localeInfo(l).hreflang, SITE_URL + localizePath(e.path, l)]));
    languages["x-default"] = SITE_URL + localizePath(e.path, "fr");
    return locales.map((l) => ({
      url: SITE_URL + localizePath(e.path, l),
      lastModified: e.lastModified,
      changeFrequency: e.changeFrequency,
      priority: e.priority,
      alternates: { languages },
    }));
  });
}
