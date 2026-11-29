import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/ui/section";
import { Icon } from "@/components/ui/icon";
import { CtaBand } from "@/components/cta-band";
import { getServices } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import { serviceVisual } from "@/content/visuals";

export const metadata: Metadata = pageMetadata({
  title: "Nos services — Agents IA, automatisation, développement et conseil",
  description:
    "Agents IA, automatisation des entreprises, sites web et plateformes, développement logiciel, marketing digital, formation IA et conseil en transformation numérique.",
  path: "/services",
});

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <>
      <PageHero
        eyebrow="Nos services"
        title={<>Des solutions complètes pour une entreprise <span className="text-gradient">plus intelligente</span></>}
        intro="Sept domaines d'expertise complémentaires pour concevoir, automatiser, développer et accompagner votre transformation numérique."
      >
        <nav aria-label="Accès rapide aux services" className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-2">
          {services.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-brand-300 hover:text-brand-700">
              {s.title}
            </a>
          ))}
        </nav>
      </PageHero>

      <div className="container-x divide-y divide-line">
        {services.map((s, i) => (
          <section key={s.slug} id={s.slug} className="grid gap-10 py-20 lg:grid-cols-[1fr_1.15fr] lg:gap-16" aria-labelledby={`t-${s.slug}`}>
            <div data-reveal>
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-glow">
                  <Icon name={s.icon} className="h-7 w-7" />
                </span>
                <span className="font-display text-sm font-bold text-subtle">{String(i + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}</span>
              </div>
              <h2 id={`t-${s.slug}`} className="mt-6 text-3xl font-bold">{s.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">{s.description}</p>
              {s.benefits.length > 0 && (
                <>
                  <h3 className="mt-8 text-sm font-semibold tracking-wide text-brand-600 uppercase">Avantages</h3>
                  <ul className="mt-4 space-y-2.5">
                    {s.benefits.map((b) => (
                      <li key={b} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" aria-hidden />{b}</li>
                    ))}
                  </ul>
                </>
              )}
              <Link href={`/services/${s.slug}`} className="mt-8 inline-flex items-center gap-2 font-semibold text-brand-600 hover:text-brand-800">
                Voir le détail du service <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="space-y-5" data-reveal style={{ ["--reveal-delay" as string]: "100ms" }}>
              {serviceVisual(s) && (
                <figure className="group relative aspect-[16/10] overflow-hidden rounded-3xl bg-night">
                  <Image src={serviceVisual(s)!.src} alt={serviceVisual(s)!.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/20 to-transparent" aria-hidden />
                  <figcaption className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="font-display text-xl font-bold">{s.title}</p>
                    <p className="mt-1 text-sm text-white/75">{serviceVisual(s)!.caption}</p>
                  </figcaption>
                </figure>
              )}
            <div className="card p-7 sm:p-8">
              <h3 className="text-sm font-semibold tracking-wide text-ink uppercase">Nos prestations</h3>
              <ul className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {s.offerings.map((o) => (
                  <li key={o} className="flex gap-2.5 text-[15px] text-ink-soft">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" aria-hidden />{o}
                  </li>
                ))}
              </ul>
              {s.useCases.length > 0 && (
                <div className="mt-8 rounded-xl bg-surface p-5">
                  <h3 className="text-sm font-semibold text-ink">Exemples d&apos;applications concrètes</h3>
                  <ul className="mt-3 space-y-2 text-[15px] text-muted">
                    {s.useCases.map((u) => (
                      <li key={u} className="flex gap-2"><ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-500" aria-hidden />{u}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            </div>
          </section>
        ))}
      </div>
      <CtaBand />
    </>
  );
}
