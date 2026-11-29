import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { getPosts, getProducts, getProjects, getServices } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["/", "/a-propos", "/services", "/solutions", "/secteurs", "/realisations", "/blog", "/contact", "/confidentialite"].map(
    (path) => ({
      url: absoluteUrl(path),
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : path === "/confidentialite" ? 0.2 : 0.8,
    }),
  );
  try {
    const [services, products, projects, posts] = await Promise.all([getServices(), getProducts(), getProjects(), getPosts()]);
    return [
      ...staticRoutes,
      ...services.map((s) => ({ url: absoluteUrl(`/services/${s.slug}`), lastModified: s.updatedAt, priority: 0.8 })),
      ...products.map((p) => ({ url: absoluteUrl(`/solutions/${p.slug}`), lastModified: p.updatedAt, priority: 0.7 })),
      ...projects.map((p) => ({ url: absoluteUrl(`/realisations/${p.slug}`), lastModified: p.updatedAt, priority: 0.6 })),
      ...posts.map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`), lastModified: p.updatedAt, priority: 0.6 })),
    ];
  } catch {
    return staticRoutes;
  }
}
