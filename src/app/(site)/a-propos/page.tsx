import type { Metadata } from "next";
import Image from "next/image";
import { BrainCircuit, Cog, Eye, Gem, HeartHandshake, Lightbulb, ShieldCheck, Target, Telescope, User } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/ui/section";
import { CtaBand } from "@/components/cta-band";
import { LinkButton } from "@/components/ui/button";
import { LinkedInIcon, WhatsAppIcon } from "@/components/ui/icon";
import { getSettings } from "@/lib/settings";
import { JsonLd, founderJsonLd, pageMetadata } from "@/lib/seo";
import { localizeMetadata } from "@/lib/i18n-metadata";
import { MISSION_VISUALS, SECURITY_VISUAL } from "@/content/visuals";

export async function generateMetadata(): Promise<Metadata> {
  return localizeMetadata(pageMetadata({
  title: "À propos de KlyroIA — Entreprise technologique en intelligence artificielle",
  description:
    "Découvrez KlyroIA, entreprise technologique fondée à Kinshasa en 2026 par Scotty Kif, ingénieur IA : histoire, mission, vision, objectif, valeurs et approche.",
  path: "/a-propos",
  }));
}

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
      <JsonLd data={founderJsonLd(s)} />
      <PageHero eyebrow="À propos de KlyroIA" title={<>L&apos;intelligence au service <span className="text-gradient">de vos ambitions</span></>} intro={s["about.identity"]} />

      <section className="container-x grid gap-12 py-24 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <SectionHeading align="left" eyebrow="Notre histoire" title="Née à Kinshasa, pensée pour l'Afrique et le monde" />
        <div className="space-y-6 text-lg leading-relaxed text-muted" data-reveal>
          <p>{s["about.history"]}</p>
          <dl className="grid divide-y divide-line border-y border-line pt-0 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              ["Création", s["company.founded"]],
              ["Siège", "Kinshasa, RDC"],
              ["Fondateur", s["company.founder"]],
            ].map(([k, v]) => (
              <div key={k} className="py-5 sm:px-6 sm:first:pl-0">
                <dt className="text-xs font-semibold tracking-[0.18em] text-muted uppercase">{k}</dt>
                <dd className="mt-1.5 font-display text-lg font-bold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Mission, vision, objectif : rangées asymétriques image / texte */}
      <section className="bg-surface py-24 lg:py-32">
        <div className="container-x space-y-20 lg:space-y-28">
          {MISSION_VISUALS.map((m, i) => (
            <figure key={m.key} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16" data-reveal>
              <div className={`relative aspect-[4/3] overflow-hidden rounded-[2rem] lg:col-span-7 ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                <Image src={m.visual.src} alt={m.visual.alt} fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover transition duration-[1.4s] hover:scale-105" />
              </div>
              <div className={`lg:col-span-5 ${i % 2 === 1 ? "lg:order-1" : ""}`}>
                <span className="eyebrow">{m.title}</span>
                <p className="mt-5 font-display text-2xl leading-snug font-bold text-ink sm:text-3xl">
                  {m.key === "mission" ? s["about.mission"] : m.key === "vision" ? s["about.vision"] : s["about.objective"]}
                </p>
                <figcaption className="mt-6 font-serif text-xl text-brand-500 italic">{m.visual.caption}</figcaption>
              </div>
            </figure>
          ))}
          <div className="grid gap-6 border-t border-ink/15 pt-10 lg:grid-cols-12 lg:gap-16" data-reveal>
            <h2 className="text-3xl lg:col-span-5 sm:text-4xl">Notre <span className="text-gradient">approche</span></h2>
            <p className="text-lg leading-relaxed text-muted lg:col-span-7">{s["about.approach"]}</p>
          </div>
        </div>
      </section>

      <section className="container-x py-24 lg:py-32">
        <SectionHeading align="left" eyebrow="Notre identité" title="Trois piliers, une même ambition" intro="Notre approche repose sur trois piliers indissociables, qui guident chacune de nos solutions." />
        <ol className="mt-14 grid gap-x-12 md:grid-cols-3">
          {[
            { n: "01", t: "Intelligence artificielle", d: "Concevoir des systèmes capables de comprendre, d'analyser et d'agir." },
            { n: "02", t: "Automatisation intelligente", d: "Libérer les équipes des tâches répétitives grâce à des processus automatisés." },
            { n: "03", t: "Innovation et développement technologique", d: "Créer des plateformes, logiciels et produits qui préparent l'avenir des organisations." },
          ].map((p, i) => (
            <li key={p.n} className="border-t border-ink/15 pt-6 pb-8 transition-colors duration-500 hover:border-ink" data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
              <span className="font-serif text-4xl text-brand-500 italic">{p.n}</span>
              <h3 className="mt-4 text-xl">{p.t}</h3>
              <p className="mt-2 leading-relaxed text-muted">{p.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-surface py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Nos valeurs" title="Ce qui guide notre manière de travailler" />
          <figure className="relative mx-auto mt-12 aspect-[21/9] max-w-5xl overflow-hidden rounded-3xl bg-night" data-reveal>
            <Image src={SECURITY_VISUAL.src} alt={SECURITY_VISUAL.alt} fill sizes="(min-width:1024px) 1024px, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-night/90 via-night/40 to-transparent" aria-hidden />
            <figcaption className="absolute inset-y-0 left-0 flex max-w-md items-end p-7 text-lg font-semibold text-white sm:items-center sm:text-2xl">{SECURITY_VISUAL.caption}</figcaption>
          </figure>
          <dl className="mx-auto mt-14 max-w-5xl border-b border-line">
            {values.map((v, i) => (
              <div key={v.title} className="group grid gap-2 border-t border-line py-6 transition-colors duration-500 hover:border-ink sm:grid-cols-[14rem_1fr] sm:gap-10" data-reveal style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}>
                <dt className="font-display text-xl font-extrabold text-ink transition group-hover:translate-x-1">{v.title}</dt>
                <dd className="text-lg leading-relaxed text-muted">{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-x py-24" aria-labelledby="fondateur">
        <div className="grid items-center gap-12 overflow-hidden rounded-3xl bg-night p-8 sm:p-12 lg:grid-cols-[340px_1fr] lg:gap-16 lg:p-16" data-reveal>
          <div className="relative mx-auto flex aspect-[4/5] w-full max-w-[320px] items-center justify-center rounded-3xl bg-gradient-to-br from-night-3 to-night-2 ring-1 ring-line-night">
            {s["about.founderPhoto"] ? (
              <Image src={s["about.founderPhoto"]} alt={`Portrait de ${s["company.founder"]}, fondateur et PDG de KlyroIA`} fill className="rounded-3xl object-cover object-top" sizes="320px" />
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
            <p className="mt-1 text-white/70">{s["company.founderTitle"]}</p>
            <p className="mt-6 text-lg leading-relaxed text-white/70">{s["about.founderBio"]}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href={s["social.whatsappChannelFounder"]} className="bg-none! bg-[#0e7a3f]! text-white shadow-none hover:bg-[#0b6534]!" external>
                <WhatsAppIcon className="h-4 w-4" /> Chaîne WhatsApp du fondateur
              </LinkButton>
              <LinkButton href={s["social.linkedin"]} variant="outline-night" external>
                <LinkedInIcon className="h-4 w-4" /> Suivre KlyroIA sur LinkedIn
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      <CtaBand title="Construisons ensemble l'avenir numérique de votre organisation" />
    </>
  );
}
