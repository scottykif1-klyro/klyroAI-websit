import "server-only";
import { cache } from "react";
import { and, asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";

const { services, products, sectors, projects, posts } = schema;

export const getServices = cache(() =>
  db.select().from(services).where(eq(services.published, true)).orderBy(asc(services.position), asc(services.title)),
);
export const getService = cache(async (slug: string) =>
  (await db.select().from(services).where(and(eq(services.slug, slug), eq(services.published, true))).limit(1))[0],
);

export const getProducts = cache(() =>
  db.select().from(products).where(eq(products.published, true)).orderBy(asc(products.position), asc(products.name)),
);
export const getProduct = cache(async (slug: string) =>
  (await db.select().from(products).where(and(eq(products.slug, slug), eq(products.published, true))).limit(1))[0],
);

export const getSectors = cache(() =>
  db.select().from(sectors).where(eq(sectors.published, true)).orderBy(asc(sectors.position), asc(sectors.name)),
);

export const getProjects = cache(() =>
  db.select().from(projects).where(eq(projects.published, true)).orderBy(asc(projects.position), desc(projects.createdAt)),
);
export const getProject = cache(async (slug: string) =>
  (await db.select().from(projects).where(and(eq(projects.slug, slug), eq(projects.published, true))).limit(1))[0],
);

export const getPosts = cache((limit?: number) => {
  const q = db.select().from(posts).where(eq(posts.published, true)).orderBy(desc(posts.publishedAt));
  return limit ? q.limit(limit) : q;
});
export const getPost = cache(async (slug: string) =>
  (await db.select().from(posts).where(and(eq(posts.slug, slug), eq(posts.published, true))).limit(1))[0],
);
