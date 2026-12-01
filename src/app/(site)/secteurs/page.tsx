import type { Metadata } from "next";
import { ArrowRight, Info } from "lucide-react";
import { PageHero } from "@/components/ui/section";
import { Icon } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/button";
import { CtaBand } from "@/components/cta-band";
import { getSectors } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Secteurs d'activité — L'intelligence artificielle appliquée à votre domaine",
  description:
    "Hôtellerie, restauration, santé, éducation, immobilier, finance, commerce, startups et institutions : découvrez des usages concrets de l'IA et de l'automatisation par secteur.",
  path: "/secteurs",
});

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
        <p className="mb-10 flex items-start gap-3 rounded-xl border border-brand-500/30 bg-brand-500/15 p-4 text-sm text-brand-900" data-reveal>
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Les exemples ci-dessous illustrent des usages possibles. Ils ne constituent pas une liste de projets déjà déployés.
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          {sectors.map((s, i) => (
            <article key={s.slug} id={s.slug} className="card card-hover scroll-mt-28 p-7 sm:p-8" data-reveal style={{ ["--reveal-delay" as string]: `${(i % 2) * 80}ms` }}>
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-300">
                  <Icon name={s.icon} className="h-6 w-6" />
                </span>
                <h2 className="text-xl font-bold">{s.name}</h2>
              </div>
              <p className="mt-4 text-muted">{s.summary}</p>
              <ul className="mt-5 space-y-2.5 border-t border-line pt-5">
                {s.useCases.map((u) => (
                  <li key={u} className="flex gap-3 text-[15px] text-ink-soft">
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-gold-300" aria-hidden />{u}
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
