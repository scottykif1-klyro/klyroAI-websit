import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, BrainCircuit, CalendarDays, Check, Cog, Compass, Hammer, Handshake, Lightbulb, MapPin, Rocket, Search, Sparkles, Users,
} from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section";
import { ProductCard, ProjectCard, PostCard } from "@/components/cards";
import { CtaBand } from "@/components/cta-band";
import { ScrollText } from "@/components/home/scroll-text";
import { Ecosystem } from "@/components/home/ecosystem";
import { AgentShowcaseVisual, PlatformShowcaseVisual, Showcase, WorkflowShowcaseVisual } from "@/components/home/showcase";
import { SectorsCarousel } from "@/components/home/sectors-carousel";
import { HomeHero } from "@/components/home/hero";
import { LogoMarquee } from "@/components/home/logo-marquee";
import { Faq, HOME_FAQ } from "@/components/home/faq";
import Image from "next/image";
import { getSettings } from "@/lib/settings";
import { getPosts, getProducts, getProjects, getSectors, getServices } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { MISSION_VISUALS, serviceVisual } from "@/content/visuals";

export const metadata: Metadata = pageMetadata({
  title: "KlyroIA | Agents IA et automatisation pour entreprises à Kinshasa",
  absoluteTitle: true,
  description:
    "Agents IA, automatisation intelligente et solutions numériques : KlyroIA, entreprise technologique basée à Kinshasa, transforme les entreprises grâce à l'intelligence artificielle.",
  path: "/",
});

const pillars = [
  { icon: BrainCircuit, title: "Intelligence artificielle", text: "Des agents et assistants capables de comprendre, de répondre et d'agir pour vos clients comme pour vos équipes." },
  { icon: Cog, title: "Automatisation intelligente", text: "Des workflows qui éliminent les tâches répétitives et font enfin dialoguer vos outils entre eux." },
  { icon: Lightbulb, title: "Innovation et développement", text: "Des plateformes, logiciels et produits technologiques construits sur une architecture moderne et évolutive." },
];


const steps = [
  { icon: Search, title: "Comprendre", text: "Nous analysons vos opérations, vos outils et vos objectifs pour identifier les tâches à plus forte valeur d'automatisation." },
  { icon: Compass, title: "Concevoir", text: "Nous définissons la solution adaptée : agent IA, workflow, plateforme ou logiciel, avec une feuille de route claire." },
  { icon: Hammer, title: "Développer", text: "Nous construisons, testons et sécurisons la solution avec des technologies modernes et éprouvées." },
  { icon: Handshake, title: "Intégrer et accompagner", text: "Nous connectons la solution à vos outils existants et formons vos équipes pour une adoption durable." },
];

export default async function HomePage() {
  const [settings, services, products, sectors, projects, posts] = await Promise.all([
    getSettings(),
    getServices(),
    getProducts(),
    getSectors(),
    getProjects(),
    getPosts(3),
  ]);

  return (
    <>
      <HomeHero tagline={settings["company.tagline"]} title={settings["home.heroTitle"]} subtitle={settings["home.heroSubtitle"]} />
      <LogoMarquee />

      {/* ───────────── MANIFESTE (mots illuminés au défilement) ───────────── */}
      <section className="container-x py-24 lg:py-36" aria-labelledby="manifeste">
        <div className="mx-auto max-w-5xl">
          <h2 id="manifeste" className="eyebrow">Notre mission</h2>
          <div className="mt-8">
            <ScrollText
              text="KlyroIA conçoit des agents intelligents, des systèmes automatisés et des logiciels sur mesure qui libèrent vos équipes des tâches manuelles, fluidifient vos opérations et ouvrent de nouvelles opportunités de croissance."
              highlight={["intelligents", "automatisés", "mesure", "croissance"]}
            />
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-3" data-reveal>
            {pillars.map((p) => (
              <div key={p.title} className="group rounded-2xl border border-line p-6 transition duration-300 hover:border-brand-400/40 hover:bg-brand-50/40">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-white shadow-glow transition group-hover:scale-110">
                  <p.icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-lg font-bold">{p.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── MISSION · VISION · OBJECTIF ───────────── */}
      <section className="container-x pb-24 lg:pb-32" aria-labelledby="mvo-titre">
        <h2 id="mvo-titre" className="sr-only">Mission, vision et objectif de KlyroIA</h2>
        <div className="grid gap-5 lg:grid-cols-3">
          {MISSION_VISUALS.map((m, i) => (
            <figure key={m.key} className="group relative flex min-h-[460px] flex-col justify-end overflow-hidden rounded-3xl bg-night text-white" data-reveal style={{ ["--reveal-delay" as string]: `${i * 110}ms` }}>
              <Image src={m.visual.src} alt={m.visual.alt} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover transition duration-[1.2s] group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-night via-night/70 to-transparent" aria-hidden />
              <div className="relative p-7">
                <span className="eyebrow-night">{m.title}</span>
                <p className="mt-4 text-lg leading-relaxed font-medium text-white">
                  {m.key === "mission" ? settings["about.mission"] : m.key === "vision" ? settings["about.vision"] : settings["about.objective"]}
                </p>
                <figcaption className="mt-4 border-t border-white/15 pt-3 text-sm text-white/60">{m.visual.caption}</figcaption>
              </div>
            </figure>
          ))}
        </div>
      </section>

      {/* ───────────── ÉCOSYSTÈME ───────────── */}
      <Ecosystem />

      {/* ───────────── VITRINES ───────────── */}
      <Showcase
        eyebrow="Agents IA intelligents"
        title="Un assistant qui répond, qualifie et planifie à votre place"
        text="Sur WhatsApp, sur votre site ou dans vos outils internes, nos agents comprennent les demandes de vos clients, répondent avec vos informations, qualifient les prospects et organisent les rendez-vous, à toute heure."
        chips={[
          { icon: "chat", label: "Agents WhatsApp" },
          { icon: "globe", label: "Assistants pour sites web" },
          { icon: "users", label: "Service client" },
          { icon: "briefcase", label: "Prospection B2B" },
          { icon: "spark", label: "Prise de rendez-vous" },
          { icon: "hotel", label: "Hôtels et restaurants" },
          { icon: "stethoscope", label: "Cliniques" },
        ]}
        href="/services/agents-ia"
        cta="Découvrir les agents IA"
      >
        <AgentShowcaseVisual />
      </Showcase>

      <div className="bg-surface">
        <Showcase
          tone="lavender"
          eyebrow="Automatisation des entreprises"
          title="Vos processus s'exécutent seuls, vos équipes se concentrent"
          text="Nous relions vos applications et automatisons les enchaînements de tâches : traitement des demandes, gestion des commandes, relances, campagnes et opérations administratives."
          chips={[
            { icon: "workflow", label: "Workflows intelligents" },
            { icon: "chat", label: "Automatisation WhatsApp" },
            { icon: "layers", label: "Connexion d'applications" },
            { icon: "cart", label: "Gestion des commandes" },
            { icon: "megaphone", label: "Campagnes automatisées" },
            { icon: "database", label: "Tâches administratives" },
          ]}
          href="/services/automatisation"
          cta="Découvrir l'automatisation"
        >
          <WorkflowShowcaseVisual />
        </Showcase>
      </div>

      <Showcase
        tone="sky"
        eyebrow="Plateformes et logiciels"
        title="Des outils numériques à la hauteur de vos ambitions"
        text="Sites institutionnels, plateformes SaaS, CRM intelligents, portails clients et tableaux de bord : nous développons des solutions robustes, sécurisées et évolutives, sur ordinateur comme sur mobile."
        chips={[
          { icon: "globe", label: "Sites web et e-commerce" },
          { icon: "layers", label: "Plateformes SaaS" },
          { icon: "database", label: "CRM intelligents" },
          { icon: "chart", label: "Tableaux de bord" },
          { icon: "shield", label: "Paiements et API" },
          { icon: "cpu", label: "IA intégrée" },
        ]}
        href="/services/developpement-logiciel"
        cta="Découvrir nos développements"
      >
        <PlatformShowcaseVisual />
      </Showcase>

      {/* ───────────── SERVICES (bento) ───────────── */}
      <section className="edge-glow relative overflow-hidden bg-night py-24 lg:py-32" id="services">
        <div className="bg-grid-night absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden />
        <div className="orb orb-blue -top-40 left-1/2 h-80 w-[50rem] -translate-x-1/2" aria-hidden />
        <div className="orb orb-gold right-0 bottom-20 h-80 w-80" aria-hidden />
        <div className="container-x relative">
          <SectionHeading
            night
            eyebrow="Nos services"
            title="Sept expertises, un seul partenaire technologique"
            intro="De l'agent IA à la plateforme sur mesure, en passant par la formation et le conseil : nous couvrons l'ensemble de votre parcours numérique."
          />
          <div className="mt-14 grid gap-4 lg:grid-cols-6">
            {services.map((s, i) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border border-line-night bg-night p-7 transition duration-500 hover:-translate-y-1 hover:border-gold-300/60 hover:shadow-[0_24px_60px_-30px_rgb(217_176_92/0.5)] ${i < 2 ? "min-h-[380px] lg:col-span-3" : "min-h-[340px] lg:col-span-2"}`}
                data-reveal
                style={{ ["--reveal-delay" as string]: `${(i % 3) * 90}ms` }}
              >
                {serviceVisual(s) && (
                  <Image
                    src={serviceVisual(s)!.src}
                    alt={serviceVisual(s)!.alt}
                    fill
                    sizes="(min-width:1024px) 50vw, 100vw"
                    className="object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-90"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-night via-night/80 to-night/20" aria-hidden />
                <div className="relative flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-deep text-gold-200 shadow-glow ring-1 ring-gold-200/40 transition duration-500 group-hover:scale-110 group-hover:rotate-[-6deg] group-hover:ring-gold-200/30">
                    <Icon name={s.icon} className="h-6 w-6" />
                  </span>
                  <span className="font-display text-sm font-bold text-white/25">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className={`relative mt-auto pt-16 font-bold text-white ${i < 2 ? "text-2xl sm:text-3xl" : "text-xl"}`}>{s.title}</h3>
                <p className="relative mt-2 leading-relaxed text-white/75">{s.summary}</p>
                <span className="relative mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-400">
                  En savoir plus
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 transition group-hover:translate-x-1 group-hover:bg-gold-200 group-hover:text-gold-900">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </span>
              </Link>
            ))}
            <Link
              href="/contact"
              className="group relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-gold-200 via-gold-300 to-gold-500 p-7 text-gold-900 shadow-gold transition duration-500 hover:-translate-y-1 lg:col-span-2"
              data-reveal
            >
              <Sparkles className="absolute -right-4 -bottom-4 h-36 w-36 text-gold-900/10 transition duration-700 group-hover:rotate-12" aria-hidden />
              <h3 className="relative text-2xl font-bold text-gold-900">Un besoin spécifique ?</h3>
              <p className="relative text-gold-900/80">Décrivez-nous votre situation : nous concevrons la combinaison de solutions la plus pertinente.</p>
              <span className="relative inline-flex items-center gap-2 font-semibold">Échanger avec notre équipe <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* ───────────── SOLUTIONS TECHNOLOGIQUES ───────────── */}
      <section className="container-x py-24 lg:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div data-reveal>
            <span className="eyebrow">Nos solutions technologiques</span>
            <h2 className="mt-4 text-3xl leading-tight font-bold sm:text-[2.6rem]">Plus qu&apos;une agence : une entreprise qui conçoit ses propres produits</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              KlyroIA développe des logiciels, applications et plateformes basés sur l&apos;intelligence artificielle, pensés pour répondre aux besoins concrets des entreprises africaines et internationales.
            </p>
            <LinkButton href="/solutions" className="mt-8">
              Explorer nos solutions <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </LinkButton>
          </div>
          {products.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2">{products.slice(0, 2).map((p) => <ProductCard key={p.id} product={p} />)}</div>
          ) : (
            <div className="relative" data-reveal>
              <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-brand-500/20 to-sky-400/20 blur-2xl" aria-hidden />
              <div className="relative grid gap-4 sm:grid-cols-2">
                {[
                  { icon: Rocket, t: "En développement", d: "Nos premières solutions propriétaires sont en préparation." },
                  { icon: Sparkles, t: "IA au cœur", d: "L'intelligence artificielle là où elle crée de la valeur." },
                  { icon: CalendarDays, t: "Lancements à venir", d: "Chaque produit sera présenté ici dès sa publication." },
                  { icon: Users, t: "Démonstrations", d: "Accès anticipé et démonstrations sur demande." },
                ].map((c, i) => (
                  <div key={c.t} className={`card card-hover p-6 ${i % 2 === 1 ? "sm:translate-y-8" : ""}`}>
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300"><c.icon className="h-5 w-5" aria-hidden /></span>
                    <h3 className="mt-4 font-bold">{c.t}</h3>
                    <p className="mt-1.5 text-[15px] text-muted">{c.d}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ───────────── SECTEURS (carrousel) ───────────── */}
      <section className="overflow-hidden bg-surface py-24 lg:py-32">
        <div className="container-x">
          <SectionHeading
            align="left"
            eyebrow="Ce que nous automatisons"
            title="Hôtels, restaurants, églises, cliniques, entreprises : tout peut gagner du temps"
            intro="Quelques exemples d'usages de l'intelligence artificielle et de l'automatisation que nous pouvons concevoir pour votre organisation."
          />
          <div className="mt-6">
            <SectorsCarousel sectors={sectors.map(({ slug, name, icon, imageUrl, summary, useCases }) => ({ slug, name, icon, imageUrl, summary, useCases }))} />
          </div>
        </div>
      </section>

      {/* ───────────── APPROCHE ───────────── */}
      <section className="bg-surface py-24 lg:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Notre approche"
            title="Une transformation numérique méthodique, étape par étape"
            intro="Nous partons de vos priorités opérationnelles pour bâtir des solutions utiles, adoptées par vos équipes."
          />
          <ol className="relative mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <span className="absolute top-7 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-sky-500 via-brand-500 to-indigo-deep lg:block" aria-hidden />
            {steps.map((s, i) => (
              <li key={s.title} className="relative" data-reveal style={{ ["--reveal-delay" as string]: `${i * 100}ms` }}>
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-panel text-brand-300 shadow-card ring-1 ring-line">
                  <s.icon className="h-6 w-6" aria-hidden />
                </span>
                <p className="mt-6 text-sm font-semibold text-brand-300">Étape {i + 1}</p>
                <h3 className="mt-1 text-xl font-bold">{s.title}</h3>
                <p className="mt-2.5 leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── RÉALISATIONS ───────────── */}
      <section className="container-x py-24 lg:py-32">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading align="left" eyebrow="Réalisations" title="Des projets concrets pour des besoins réels" />
          <LinkButton href="/realisations" variant="secondary">
            Toutes nos réalisations <ArrowRight className="h-4 w-4" aria-hidden />
          </LinkButton>
        </div>
        {projects.length > 0 ? (
          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {projects.slice(0, 2).map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        ) : (
          <div className="card mt-12 flex flex-col items-start gap-6 p-8 sm:flex-row sm:items-center sm:p-10" data-reveal>
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-300">
              <Users className="h-7 w-7" aria-hidden />
            </span>
            <div className="flex-1">
              <h3 className="text-xl font-bold">KlyroIA accompagne déjà ses premiers clients</h3>
              <p className="mt-2 text-muted">
                Nos premières réalisations ont été livrées en 2026. Leurs études de cas détaillées seront publiées ici, avec l&apos;accord de nos clients.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ───────────── L'ENTREPRISE ───────────── */}
      <section className="bg-surface py-24 lg:py-32">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div data-reveal>
            <span className="eyebrow">L&apos;entreprise</span>
            <h2 className="mt-4 text-3xl leading-tight font-bold sm:text-4xl">Une entreprise technologique africaine, tournée vers l&apos;avenir</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">{settings["about.identity"]}</p>
            <LinkButton href="/a-propos" className="mt-8">
              Découvrir KlyroIA <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </LinkButton>
          </div>
          <div className="relative" data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
            <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl shadow-lift sm:aspect-[5/5] lg:aspect-[4/5]">
              <Image
                src={settings["about.founderPhoto"] || "/images/scotty-kif-portrait.webp"}
                alt={`${settings["company.founder"]}, fondateur et PDG de KlyroIA`}
                fill
                sizes="(min-width:1024px) 40vw, 100vw"
                className="object-cover object-top transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/95 via-night/70 to-transparent p-6 pt-24 sm:pb-14">
                <p className="font-display text-xl font-bold text-white">{settings["company.founder"]}</p>
                <p className="text-sm font-medium text-sky-400">Fondateur et PDG de KlyroIA</p>
                <p className="mt-1 text-sm text-white/75">{settings["company.founderTitle"]}</p>
              </div>
            </div>
            <dl className="absolute -bottom-6 -left-4 hidden gap-3 sm:flex">
              {[
                { icon: CalendarDays, k: "Fondée le", v: settings["company.founded"] },
                { icon: MapPin, k: "Siège", v: "Kinshasa, RDC" },
              ].map((f) => (
                <div key={f.k} className="card flex items-center gap-3 px-4 py-3">
                  <f.icon className="h-5 w-5 text-gold-300" aria-hidden />
                  <div>
                    <dt className="text-xs text-muted">{f.k}</dt>
                    <dd className="font-display text-sm font-bold text-ink">{f.v}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ───────────── BLOG ───────────── */}
      {posts.length > 0 && (
        <section className="container-x pt-24 lg:pt-32">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading align="left" eyebrow="Blog et actualités" title="Idées, actualités et guides pratiques" />
            <LinkButton href="/blog" variant="secondary">
              Tous les articles <ArrowRight className="h-4 w-4" aria-hidden />
            </LinkButton>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}

      <Faq items={HOME_FAQ} />

      <CtaBand />
    </>
  );
}
