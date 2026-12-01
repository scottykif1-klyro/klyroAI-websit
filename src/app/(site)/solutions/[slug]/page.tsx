import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Layers, MessageSquare } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LinkButton } from "@/components/ui/button";
import { CtaBand } from "@/components/cta-band";
import { getProduct } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { localizeMetadata } from "@/lib/i18n-metadata";
import { absoluteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return { title: "Solution introuvable" };
  return localizeMetadata(pageMetadata({ title: `${p.name} — Solution KlyroIA`, description: p.summary || p.tagline, path: `/solutions/${p.slug}`, image: p.screenshots[0] }));
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: p.name,
          description: p.summary || p.tagline,
          applicationCategory: "BusinessApplication",
          url: absoluteUrl(`/solutions/${p.slug}`),
          image: p.screenshots[0] || undefined,
          publisher: { "@id": `${absoluteUrl("/")}#organization` },
        }}
      />
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden />
        <div className="container-x relative pt-32 pb-16 sm:pt-36">
          <Breadcrumbs items={[{ name: "Solutions", path: "/solutions" }, { name: p.name, path: `/solutions/${p.slug}` }]} />
          <div className="mt-10 flex max-w-3xl flex-col gap-6" data-reveal>
            <div className="flex items-center gap-4">
              {p.logoUrl ? (
                <Image src={p.logoUrl} alt={`Logo ${p.name}`} width={64} height={64} className="h-16 w-16 rounded-2xl object-contain" />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 text-white"><Layers className="h-8 w-8" aria-hidden /></span>
              )}
              {p.status && <span className="eyebrow">{p.status}</span>}
            </div>
            <h1 className="text-4xl font-extrabold sm:text-5xl">{p.name}</h1>
            {p.tagline && <p className="text-xl text-muted">{p.tagline}</p>}
            <div className="flex flex-col gap-3 sm:flex-row">
              {p.productUrl && (
                <LinkButton href={p.productUrl} size="lg" external>
                  Découvrir le produit <ArrowUpRight className="h-4 w-4" aria-hidden />
                </LinkButton>
              )}
              <LinkButton href={`/contact?service=${encodeURIComponent(`Démonstration : ${p.name}`)}`} variant={p.productUrl ? "secondary" : "primary"} size="lg">
                <MessageSquare className="h-4 w-4" aria-hidden /> Demander une démonstration
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-20 lg:grid-cols-[1.4fr_1fr]">
        <div>
          {p.summary && <p className="text-xl leading-relaxed text-ink-soft">{p.summary}</p>}
          {p.description && <div className="prose-klyro mt-8" dangerouslySetInnerHTML={{ __html: renderMarkdown(p.description) }} />}
        </div>
        <aside className="space-y-6">
          {p.features.length > 0 && (
            <div className="card p-7">
              <h2 className="text-lg font-bold">Fonctionnalités</h2>
              <ul className="mt-4 space-y-3">
                {p.features.map((f) => <li key={f} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" aria-hidden />{f}</li>)}
              </ul>
            </div>
          )}
          {p.benefits.length > 0 && (
            <div className="rounded-2xl bg-night p-7 text-white/80">
              <h2 className="text-lg font-bold text-white">Avantages</h2>
              <ul className="mt-4 space-y-3">
                {p.benefits.map((b) => <li key={b} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" aria-hidden />{b}</li>)}
              </ul>
            </div>
          )}
        </aside>
      </section>

      {p.screenshots.length > 0 && (
        <section className="bg-surface py-20">
          <div className="container-x">
            <h2 className="text-2xl font-bold sm:text-3xl">Captures d&apos;écran</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {p.screenshots.map((src, i) => (
                <div key={src} className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                  <Image src={src} alt={`${p.name} — capture ${i + 1}`} fill className="object-cover" sizes="(min-width:768px) 50vw, 100vw" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand title={`Envie de voir ${p.name} en action ?`} text="Demandez une démonstration : notre équipe vous présentera la solution et répondra à vos questions." />
    </>
  );
}
