import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/button";
import { ServiceCard } from "@/components/cards";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CtaBand } from "@/components/cta-band";
import { getService, getServices } from "@/lib/queries";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import Image from "next/image";
import { serviceVisual } from "@/content/visuals";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getService((await params).slug);
  if (!s) return { title: "Service introuvable" };
  return pageMetadata({ title: s.seoTitle || s.title, description: s.seoDescription || s.summary, path: `/services/${s.slug}` });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [service, all] = await Promise.all([getService(slug), getServices()]);
  if (!service) notFound();
  const others = all.filter((s) => s.slug !== slug).slice(0, 3);
  const visual = serviceVisual(service);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.title,
          description: service.description || service.summary,
          url: absoluteUrl(`/services/${service.slug}`),
          provider: { "@id": `${absoluteUrl("/")}#organization` },
          areaServed: ["CD", "Africa", "Worldwide"],
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: service.title,
            itemListElement: service.offerings.map((o) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: o } })),
          },
        }}
      />
      <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-night text-white">
        {visual && <Image src={visual.src} alt={visual.alt} fill priority sizes="100vw" className="-z-20 object-cover" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/70 to-night/30" aria-hidden />
        <div className="container-x relative w-full pt-32 pb-14 sm:pt-36">
          <div className="[&_a]:text-white/70 [&_a:hover]:text-white [&_nav]:text-white/70 [&_span[aria-current]]:text-white">
            <Breadcrumbs items={[{ name: "Services", path: "/services" }, { name: service.title, path: `/services/${service.slug}` }]} />
          </div>
          <div className="mt-10 max-w-3xl" data-reveal>
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-glow">
              <Icon name={service.icon} className="h-7 w-7" />
            </span>
            <h1 className="mt-6 text-4xl leading-tight font-extrabold text-white sm:text-6xl">{service.title}</h1>
            <p className="mt-5 text-xl leading-relaxed text-white/80">{service.summary}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LinkButton href={`/contact?service=${encodeURIComponent(service.title)}`} size="lg">
                Demander un accompagnement <ArrowRight className="h-4 w-4" aria-hidden />
              </LinkButton>
              <LinkButton href="/services" variant="outline-night" size="lg">Tous nos services</LinkButton>
            </div>
            {visual && <p className="mt-8 max-w-xl border-l-2 border-sky-400 pl-4 text-sm text-white/65">{visual.caption}</p>}
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-20 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div data-reveal>
          <h2 className="text-2xl font-bold sm:text-3xl">Présentation</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">{service.description}</p>
          <h2 className="mt-14 text-2xl font-bold sm:text-3xl">Nos prestations</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {service.offerings.map((o) => (
              <li key={o} className="flex items-start gap-3 rounded-xl border border-line bg-white p-4 font-medium">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" aria-hidden />{o}
              </li>
            ))}
          </ul>
        </div>
        <aside className="space-y-6" data-reveal style={{ ["--reveal-delay" as string]: "100ms" }}>
          {service.benefits.length > 0 && (
            <div className="card p-7">
              <h2 className="text-lg font-bold">Les avantages pour votre organisation</h2>
              <ul className="mt-5 space-y-3">
                {service.benefits.map((b) => (
                  <li key={b} className="flex gap-3 text-ink-soft">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white"><Check className="h-3 w-3" strokeWidth={3} aria-hidden /></span>{b}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {service.useCases.length > 0 && (
            <div className="rounded-2xl bg-night p-7 text-white">
              <h2 className="text-lg font-bold text-white">Applications concrètes</h2>
              <p className="mt-1 text-sm text-white/50">Exemples d&apos;usages possibles</p>
              <ul className="mt-5 space-y-3 text-white/80">
                {service.useCases.map((u) => (
                  <li key={u} className="flex gap-3"><ArrowRight className="mt-1 h-4 w-4 shrink-0 text-sky-400" aria-hidden />{u}</li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </section>

      {others.length > 0 && (
        <section className="bg-surface py-20">
          <div className="container-x">
            <h2 className="text-2xl font-bold sm:text-3xl">Découvrir nos autres services</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {others.map((s, i) => <ServiceCard key={s.slug} service={s} index={i} />)}
            </div>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
