import type { Metadata } from "next";
import Image from "next/image";
import { BrainCircuit, Cog, Eye, Gem, HeartHandshake, Lightbulb, ShieldCheck, Target, Telescope, User } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/ui/section";
import { CtaBand } from "@/components/cta-band";
import { LinkButton } from "@/components/ui/button";
import { LinkedInIcon } from "@/components/ui/icon";
import { getSettings } from "@/lib/settings";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "À propos de KlyroIA — Entreprise technologique en intelligence artificielle",
  description:
    "Découvrez KlyroIA, entreprise technologique fondée à Kinshasa en 2026 par Scotty Kif : notre histoire, notre mission, notre vision, nos valeurs et notre approche.",
  path: "/a-propos",
});

const values = [
  { icon: Lightbulb, title: "Innovation", text: "Nous suivons de près les avancées de l'intelligence artificielle pour proposer des solutions modernes et pertinentes." },
  { icon: Gem, title: "Excellence", text: "Nous apportons le même niveau d'exigence à chaque projet, du cadrage à la mise en production." },
  { icon: ShieldCheck, title: "Confiance", text: "Nous travaillons avec transparence, protégeons les données de nos clients et tenons nos engagements." },
  { icon: Target, title: "Impact", text: "Nous privilégions les solutions qui apportent un bénéfice concret et mesurable aux organisations." },
  { icon: HeartHandshake, title: "Proximité", text: "Nous accompagnons nos clients dans la durée, avec une écoute attentive de leurs réalités." },
];

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="À propos de KlyroIA" title={<>L&apos;intelligence au service <span className="text-gradient">de vos ambitions</span></>} intro={s["about.identity"]} />

      <section className="container-x grid gap-12 py-24 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <SectionHeading align="left" eyebrow="Notre histoire" title="Née à Kinshasa, pensée pour l'Afrique et le monde" />
        <div className="space-y-6 text-lg leading-relaxed text-muted" data-reveal>
          <p>{s["about.history"]}</p>
          <dl className="grid gap-4 pt-4 sm:grid-cols-3">
            {[
              ["Création", s["company.founded"]],
              ["Siège", "Kinshasa, RDC"],
              ["Fondateur", s["company.founder"]],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-line bg-surface p-5">
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="mt-1 font-display font-bold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-surface py-24">
        <div className="container-x grid gap-6 md:grid-cols-3">
          {[
            { icon: Telescope, title: "Notre mission", text: s["about.mission"] },
            { icon: Eye, title: "Notre vision", text: s["about.vision"] },
            { icon: Cog, title: "Notre approche", text: s["about.approach"] },
          ].map((c, i) => (
            <div key={c.title} className="card p-8" data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-glow">
                <c.icon className="h-6 w-6" aria-hidden />
              </span>
              <h2 className="mt-6 text-2xl font-bold">{c.title}</h2>
              <p className="mt-3 leading-relaxed text-muted">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-24">
        <SectionHeading eyebrow="Notre identité" title="Trois piliers, une même ambition" intro="Notre approche repose sur trois piliers indissociables, qui guident chacune de nos solutions." />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {[
            { icon: BrainCircuit, n: "01", t: "Intelligence artificielle", d: "Concevoir des systèmes capables de comprendre, d'analyser et d'agir." },
            { icon: Cog, n: "02", t: "Automatisation intelligente", d: "Libérer les équipes des tâches répétitives grâce à des processus automatisés." },
            { icon: Lightbulb, n: "03", t: "Innovation et développement technologique", d: "Créer des plateformes, logiciels et produits qui préparent l'avenir des organisations." },
          ].map((p) => (
            <div key={p.n} className="relative overflow-hidden rounded-2xl border border-line p-8" data-reveal>
              <span className="absolute top-4 right-6 font-display text-6xl font-extrabold text-surface-2">{p.n}</span>
              <p.icon className="relative h-7 w-7 text-brand-500" aria-hidden />
              <h3 className="relative mt-6 text-xl font-bold">{p.t}</h3>
              <p className="relative mt-2 text-muted">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Nos valeurs" title="Ce qui guide notre manière de travailler" />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {values.map((v, i) => (
              <div key={v.title} className="card p-6" data-reveal style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}>
                <v.icon className="h-6 w-6 text-brand-500" aria-hidden />
                <h3 className="mt-5 text-lg font-bold">{v.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-24" aria-labelledby="fondateur">
        <div className="grid items-center gap-12 overflow-hidden rounded-3xl bg-night p-8 sm:p-12 lg:grid-cols-[320px_1fr] lg:gap-16 lg:p-16" data-reveal>
          <div className="relative mx-auto flex aspect-square w-full max-w-[280px] items-center justify-center rounded-3xl bg-gradient-to-br from-night-3 to-night-2 ring-1 ring-line-night">
            {s["about.founderPhoto"] ? (
              <Image src={s["about.founderPhoto"]} alt={`Portrait de ${s["company.founder"]}`} fill className="rounded-3xl object-cover object-top" sizes="280px" />
            ) : (
              <>
                <div className="bg-grid-night absolute inset-0 rounded-3xl" aria-hidden />
                <Image src="/brand/klyroia-mark.png" alt="" width={140} height={140} className="relative opacity-90" />
              </>
            )}
            <span className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
              <User className="h-3.5 w-3.5" aria-hidden /> Fondateur et PDG
            </span>
          </div>
          <div>
            <span className="eyebrow-night">Notre fondateur</span>
            <h2 id="fondateur" className="mt-4 text-3xl font-bold text-white sm:text-4xl">{s["company.founder"]}</h2>
            <p className="mt-1 font-medium text-sky-400">Fondateur et président-directeur général de KlyroIA</p>
            <p className="mt-6 text-lg leading-relaxed text-white/70">{s["about.founderBio"]}</p>
            <LinkButton href={s["social.linkedin"]} variant="outline-night" className="mt-8" external>
              <LinkedInIcon className="h-4 w-4" /> Suivre KlyroIA sur LinkedIn
            </LinkButton>
          </div>
        </div>
      </section>

      <CtaBand title="Construisons ensemble l'avenir numérique de votre organisation" />
    </>
  );
}
