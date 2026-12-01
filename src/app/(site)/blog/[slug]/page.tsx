import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PostCard } from "@/components/cards";
import { CtaBand } from "@/components/cta-band";
import { getPost, getPosts } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { localizeMetadata } from "@/lib/i18n-metadata";
import { absoluteUrl } from "@/lib/site";
import { formatDate, readingTime } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPost((await params).slug);
  if (!p) return { title: "Article introuvable" };
  return localizeMetadata(pageMetadata({ title: p.seoTitle || p.title, description: p.seoDescription || p.excerpt, path: `/blog/${p.slug}`, image: p.coverUrl || undefined, type: "article" }));
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [post, all] = await Promise.all([getPost(slug), getPosts(4)]);
  if (!post) notFound();
  const related = all.filter((p) => p.slug !== slug).slice(0, 3);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt?.toISOString(),
          dateModified: post.updatedAt.toISOString(),
          author: { "@type": "Organization", name: post.author },
          publisher: { "@id": `${absoluteUrl("/")}#organization` },
          mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
          image: post.coverUrl || absoluteUrl("/opengraph-image"),
          inLanguage: "fr",
        }}
      />
      <article>
        <header className="border-b border-line bg-surface">
          <div className="container-x max-w-4xl! pt-32 pb-14 sm:pt-36">
            <Breadcrumbs items={[{ name: "Blog", path: "/blog" }, { name: post.title, path: `/blog/${post.slug}` }]} />
            <p className="mt-10 eyebrow">{post.category}</p>
            <h1 className="mt-5 text-3xl leading-tight font-extrabold sm:text-5xl">{post.title}</h1>
            {post.excerpt && <p className="mt-5 text-xl leading-relaxed text-muted">{post.excerpt}</p>}
            <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
              <span className="font-medium text-ink">{post.author}</span>
              <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden /> {readingTime(post.content)} min de lecture</span>
            </p>
          </div>
        </header>
        {post.coverUrl && (
          <div className="container-x max-w-5xl! pt-12">
            <div className="relative aspect-[16/8] overflow-hidden rounded-3xl"><Image src={post.coverUrl} alt="" fill priority className="object-cover" sizes="100vw" /></div>
          </div>
        )}
        <div className="container-x max-w-3xl! py-16">
          <div className="prose-klyro" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }} />
        </div>
      </article>
      {related.length > 0 && (
        <section className="bg-surface py-20">
          <div className="container-x">
            <h2 className="text-2xl font-bold sm:text-3xl">À lire également</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">{related.map((p) => <PostCard key={p.id} post={p} />)}</div>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
