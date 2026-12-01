import type { Metadata } from "next";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import { EmptyState, PageHero } from "@/components/ui/section";
import { PostCard } from "@/components/cards";
import { getPosts } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { localizeMetadata } from "@/lib/i18n-metadata";
import { cn } from "@/lib/utils";
import { BLOG_CATEGORIES } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return localizeMetadata(pageMetadata({
  title: "Blog et actualités — Intelligence artificielle et transformation numérique",
  description:
    "Actualités de KlyroIA, innovations en intelligence artificielle, conseils technologiques, automatisation des entreprises, guides pratiques et analyses.",
  path: "/blog",
  }));
}



type Props = { searchParams: Promise<{ categorie?: string }> };

export default async function BlogPage({ searchParams }: Props) {
  const { categorie } = await searchParams;
  const all = await getPosts();
  const posts = categorie ? all.filter((p) => p.category === categorie) : all;
  const used = BLOG_CATEGORIES.filter((c) => all.some((p) => p.category === c));
  return (
    <>
      <PageHero
        eyebrow="Blog et actualités"
        title={<>Comprendre et exploiter <span className="text-gradient">l&apos;intelligence artificielle</span></>}
        intro="Actualités, innovations, conseils et guides pratiques pour réussir votre transformation numérique."
      />
      <section className="container-x py-16 lg:py-20">
        {used.length > 0 && (
          <nav aria-label="Catégories" className="mb-12 flex flex-wrap gap-2">
            {[{ label: "Tous les articles", value: "" }, ...used.map((c) => ({ label: c, value: c }))].map((c) => (
              <Link
                key={c.label}
                href={c.value ? `/blog?categorie=${encodeURIComponent(c.value)}` : "/blog"}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition",
                  (categorie ?? "") === c.value ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-white text-ink-soft hover:border-brand-300",
                )}
              >
                {c.label}
              </Link>
            ))}
          </nav>
        )}
        {posts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        ) : (
          <EmptyState icon={<Newspaper className="h-7 w-7" aria-hidden />} title="Aucun article pour le moment">
            <p>Nos prochaines publications apparaîtront ici.</p>
          </EmptyState>
        )}
      </section>
    </>
  );
}
