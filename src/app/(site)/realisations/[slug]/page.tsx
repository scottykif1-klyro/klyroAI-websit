import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LinkButton } from "@/components/ui/button";
import { CtaBand } from "@/components/cta-band";
import { getProject } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";
import { pageMetadata } from "@/lib/seo";
import { localizeMetadata } from "@/lib/i18n-metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  if (!p) return { title: "Réalisation introuvable" };
  return localizeMetadata(pageMetadata({ title: `${p.title} — Réalisation KlyroIA`, description: p.summary, path: `/realisations/${p.slug}`, image: p.coverUrl || undefined }));
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const facts = [
    ["Client", p.client],
    ["Catégorie", p.category],
    ["Année", p.year ? String(p.year) : ""],
  ].filter(([, v]) => v);
  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="container-x pt-32 pb-14 sm:pt-36">
          <Breadcrumbs items={[{ name: "Réalisations", path: "/realisations" }, { name: p.title, path: `/realisations/${p.slug}` }]} />
          <h1 className="mt-10 max-w-4xl text-4xl font-extrabold sm:text-5xl">{p.title}</h1>
          {p.summary && <p className="mt-5 max-w-3xl text-xl text-muted">{p.summary}</p>}
          {facts.length > 0 && (
            <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-4">
              {facts.map(([k, v]) => (
                <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>
              ))}
            </dl>
          )}
        </div>
      </section>
      {p.coverUrl && (
        <div className="container-x -mb-6 pt-12">
          <div className="relative aspect-[16/8] overflow-hidden rounded-3xl border border-line">
            <Image src={p.coverUrl} alt={p.title} fill priority className="object-cover" sizes="100vw" />
          </div>
        </div>
      )}
      <section className="container-x grid gap-12 py-20 lg:grid-cols-[1fr_300px]">
        <div className="prose-klyro max-w-3xl" dangerouslySetInnerHTML={{ __html: renderMarkdown(p.content) }} />
        <aside className="space-y-6">
          {p.technologies.length > 0 && (
            <div className="card p-6">
              <h2 className="text-sm font-semibold tracking-wide uppercase">Technologies</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {p.technologies.map((t) => <li key={t} className="rounded-full bg-surface px-3 py-1 text-sm">{t}</li>)}
              </ul>
            </div>
          )}
          {p.projectUrl && (
            <LinkButton href={p.projectUrl} external className="w-full">Voir le projet en ligne <ArrowUpRight className="h-4 w-4" aria-hidden /></LinkButton>
          )}
        </aside>
      </section>
      {p.gallery.length > 0 && (
        <section className="container-x grid gap-6 pb-10 md:grid-cols-2">
          {p.gallery.map((src, i) => (
            <div key={src} className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line">
              <Image src={src} alt={`${p.title} — visuel ${i + 1}`} fill className="object-cover" sizes="(min-width:768px) 50vw, 100vw" />
            </div>
          ))}
        </section>
      )}
      <CtaBand />
    </>
  );
}
