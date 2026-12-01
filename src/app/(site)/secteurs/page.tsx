import type { Metadata } from "next";
import { ArrowRight, Info } from "lucide-react";
import { PageHero } from "@/components/ui/section";
import { Icon } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/button";
import { CtaBand } from "@/components/cta-band";
import { getSectors } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { localizeMetadata } from "@/lib/i18n-metadata";

export async function generateMetadata(): Promise<Metadata> {
  return localizeMetadata(pageMetadata({
  title: "Secteurs d'activité — L'intelligence artificielle appliquée à votre domaine",
  description:
    "Hôtellerie, restauration, santé, éducation, immobilier, finance, commerce, startups et institutions : découvrez des usages concrets de l'IA et de l'automatisation par secteur.",
  path: "/secteurs",
  }));
}

export default async function SectorsPage() {
  const sectors = await getSectors();
  return (
    <>
      <PageHero
        eyebrow="Secteurs d'activité"
        title={<>L&apos;IA appliquée à <span className="text-gradient">votre réalité</span></>}
        intro="Chaque secteur a ses enjeux. Voici des exemples d'usages de l'intelligence artificielle et de l'automatisation que KlyroIA peut concevoir pour votre organisation."
      />
      <section className="container-x py-20 lg:py-24">
        <p className="mb-14 max-w-3xl border-l-2 border-gold-400 pl-4 text-muted" data-reveal>
          Les exemples ci-dessous illustrent des usages possibles. Ils ne constituent pas une liste de projets déjà déployés.
        </p>
        <div className="border-b border-line">
          {sectors.map((s, i) => (
            <article key={s.slug} id={s.slug} className="group grid scroll-mt-28 gap-6 border-t border-line py-10 transition-colors duration-500 hover:border-ink lg:grid-cols-12 lg:gap-12" data-reveal>
              <div className="lg:col-span-5">
                <span className="font-serif text-2xl text-brand-500 italic">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="mt-2 text-2xl transition duration-500 group-hover:translate-x-1 sm:text-3xl">{s.name}</h2>
                <p className="mt-3 text-lg leading-relaxed text-muted">{s.summary}</p>
              </div>
              <ul className="space-y-3 lg:col-span-6 lg:col-start-7 lg:pt-10">
                {s.useCases.map((u) => (
                  <li key={u} className="flex gap-3 text-ink-soft">
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-gold-500" aria-hidden />{u}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="mt-12 text-center">
          <p className="text-muted">Votre secteur n&apos;apparaît pas dans la liste ?</p>
          <LinkButton href="/contact" variant="secondary" className="mt-4">Présentez-nous votre activité</LinkButton>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
