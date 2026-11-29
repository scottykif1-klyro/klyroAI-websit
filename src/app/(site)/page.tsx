import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, BrainCircuit, CalendarDays, Check, Cog, Compass, Hammer, Handshake, Lightbulb, MapPin, Rocket, Search, Sparkles, User, Users,
} from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section";
import { ServiceCard, ProductCard, ProjectCard, PostCard } from "@/components/cards";
import { CtaBand } from "@/components/cta-band";
import { ChatMockup, DashboardMockup, HeroVisual, WorkflowMockup } from "@/components/home/visuals";
import { getSettings } from "@/lib/settings";
import { getPosts, getProducts, getProjects, getSectors, getServices } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "KlyroIA — Intelligence artificielle, agents IA et automatisation pour les entreprises",
  description:
    "Agents IA, automatisation intelligente et solutions numériques : KlyroIA, entreprise technologique basée à Kinshasa, transforme les entreprises grâce à l'intelligence artificielle.",
  path: "/",
});

function highlight(title: string) {
  const key = "intelligence artificielle";
  const idx = title.toLowerCase().indexOf(key);
  if (idx === -1) return title;
  return (
    <>
      {title.slice(0, idx)}
      <span className="text-gradient">{title.slice(idx, idx + key.length)}</span>
      {title.slice(idx + key.length)}
    </>
  );
}

const pillars = [
  { icon: BrainCircuit, title: "Intelligence artificielle", text: "Des agents et assistants capables de comprendre, de répondre et d'agir pour vos clients comme pour vos équipes." },
  { icon: Cog, title: "Automatisation intelligente", text: "Des workflows qui éliminent les tâches répétitives et font enfin dialoguer vos outils entre eux." },
  { icon: Lightbulb, title: "Innovation et développement", text: "Des plateformes, logiciels et produits technologiques construits sur une architecture moderne et évolutive." },
];

const outcomes = [
  "Réduire les tâches manuelles",
  "Optimiser les opérations",
  "Améliorer la productivité des équipes",
  "Automatiser les processus commerciaux",
  "Développer de nouvelles opportunités de croissance",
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
      {/* ───────────── HERO ───────────── */}
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,black,transparent)]" aria-hidden />
        <div className="absolute -top-48 -right-40 h-[34rem] w-[34rem] rounded-full bg-brand-200/50 blur-3xl" aria-hidden />
        <div className="absolute top-40 -left-40 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl" aria-hidden />
        <div className="container-x relative grid items-center gap-14 pt-32 pb-20 sm:pt-40 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-44 lg:pb-28">
          <div>
            <p className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> Intelligence artificielle · Automatisation · Innovation
            </p>
            <h1
              className="mt-6 text-[2.4rem] leading-[1.07] font-extrabold sm:text-[3.4rem] xl:text-[3.75rem]"
            >
              {highlight(settings["home.heroTitle"])}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
              {settings["home.heroSubtitle"]}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row" data-reveal style={{ ["--reveal-delay" as string]: "240ms" }}>
              <LinkButton href="/solutions" size="lg">
                Découvrir nos solutions <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
              </LinkButton>
              <LinkButton href="/contact" variant="secondary" size="lg">
                Parlons de votre projet
              </LinkButton>
            </div>
            <p className="mt-8 flex items-center gap-2 text-sm text-muted" data-reveal style={{ ["--reveal-delay" as string]: "320ms" }}>
              <MapPin className="h-4 w-4 text-brand-500" aria-hidden />
              Basée à Kinshasa, au service des entreprises en Afrique et à l&apos;international
            </p>
          </div>
          <div data-reveal style={{ ["--reveal-delay" as string]: "200ms" }}>
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* ───────────── PILIERS ───────────── */}
      <section className="border-y border-line bg-surface" aria-labelledby="piliers">
        <h2 id="piliers" className="sr-only">Nos trois piliers</h2>
        <div className="container-x grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {pillars.map((p, i) => (
            <div key={p.title} className="flex gap-4 py-8 md:px-8 md:first:pl-0 md:last:pr-0" data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card">
                <p.icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <h3 className="text-base font-bold">{p.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ───────────── MISSION ───────────── */}
      <section className="container-x grid gap-12 py-24 lg:grid-cols-2 lg:gap-20 lg:py-32">
        <SectionHeading align="left" eyebrow="Notre mission" title={settings["home.missionTitle"]} intro={settings["home.missionText"]} />
        <div className="card relative p-8 sm:p-10" data-reveal>
          <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">Nous aidons les organisations à</p>
          <ul className="mt-6 space-y-4">
            {outcomes.map((o) => (
              <li key={o} className="flex items-start gap-3 text-lg font-medium">
                <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                </span>
                {o}
              </li>
            ))}
          </ul>
          <p className="mt-8 border-t border-line pt-6 text-muted">
            KlyroIA ne se limite pas à la fourniture de services numériques : nous construisons des infrastructures technologiques intelligentes qui transforment réellement le fonctionnement des entreprises.
          </p>
        </div>
      </section>

      {/* ───────────── SERVICES ───────────── */}
      <section className="bg-surface py-24 lg:py-32" id="services">
        <div className="container-x">
          <SectionHeading
            eyebrow="Nos services"
            title="Sept domaines d'expertise pour accélérer votre transformation"
            intro="De l'agent IA à la plateforme sur mesure, en passant par la formation et le conseil : un partenaire unique pour l'ensemble de votre parcours numérique."
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <ServiceCard key={s.slug} service={s} index={i} />
            ))}
            <Link
              href="/contact"
              className="group flex flex-col justify-between rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-deep p-7 text-white shadow-glow transition hover:-translate-y-1 sm:col-span-2 lg:col-span-2"
              data-reveal
            >
              <div>
                <h3 className="text-2xl font-bold text-white">Un besoin spécifique ?</h3>
                <p className="mt-3 max-w-lg text-white/80">
                  Chaque organisation est unique. Décrivez-nous votre situation : nous concevrons la combinaison de solutions la plus pertinente.
                </p>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 font-semibold">
                Échanger avec notre équipe <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ───────────── EXPERTISES EN DÉTAIL (rangées alternées) ───────────── */}
      <section className="container-x space-y-28 py-24 lg:space-y-36 lg:py-32">
        <SectionHeading
          eyebrow="Domaines d'expertise"
          title="Des technologies qui travaillent pour vous, en continu"
          intro="Trois expertises au cœur de notre savoir-faire, conçues pour s'intégrer à vos opérations quotidiennes."
        />
        {[
          {
            eyebrow: "Agents IA intelligents",
            title: "Un assistant qui répond à vos clients, à toute heure",
            text: "Sur WhatsApp, sur votre site ou dans vos outils internes, nos agents comprennent les demandes, répondent avec vos informations, qualifient les prospects et planifient les rendez-vous.",
            points: ["Agents WhatsApp et assistants web", "Service client et prospection B2B", "Prise de rendez-vous et réservations"],
            href: "/services/agents-ia",
            visual: <ChatMockup />,
          },
          {
            eyebrow: "Automatisation des entreprises",
            title: "Vos processus s'exécutent, vos équipes se concentrent",
            text: "Nous relions vos applications et automatisons les enchaînements de tâches : traitement des demandes, gestion des commandes, relances, campagnes et opérations administratives.",
            points: ["Workflows intelligents sur mesure", "Automatisation e-mail et WhatsApp", "Connexion entre vos plateformes"],
            href: "/services/automatisation",
            visual: <WorkflowMockup />,
          },
          {
            eyebrow: "Plateformes et logiciels",
            title: "Des outils numériques à la hauteur de vos ambitions",
            text: "Sites institutionnels, plateformes SaaS, CRM intelligents, portails clients et tableaux de bord : nous développons des solutions robustes, sécurisées et évolutives.",
            points: ["Architecture moderne et performante", "Intégrations API et paiements", "Intelligence artificielle intégrée"],
            href: "/services/developpement-logiciel",
            visual: <DashboardMockup />,
          },
        ].map((row, i) => (
          <div key={row.eyebrow} className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div className={i % 2 === 1 ? "lg:order-2" : ""} data-reveal>
              <span className="eyebrow">{row.eyebrow}</span>
              <h3 className="mt-4 text-3xl leading-tight font-bold sm:text-[2.25rem]">{row.title}</h3>
              <p className="mt-5 text-lg leading-relaxed text-muted">{row.text}</p>
              <ul className="mt-7 space-y-3">
                {row.points.map((p) => (
                  <li key={p} className="flex items-center gap-3 font-medium">
                    <Check className="h-5 w-5 text-brand-500" strokeWidth={2.5} aria-hidden /> {p}
                  </li>
                ))}
              </ul>
              <LinkButton href={row.href} variant="secondary" className="mt-8">
                Découvrir ce service <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
              </LinkButton>
            </div>
            <div className={`relative ${i % 2 === 1 ? "lg:order-1" : ""}`} data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-brand-50 to-surface-2 sm:-inset-8" aria-hidden />
              <div className="relative mx-auto max-w-md">{row.visual}</div>
            </div>
          </div>
        ))}
      </section>

      {/* ───────────── SOLUTIONS TECHNOLOGIQUES ───────────── */}
      <section className="relative overflow-hidden bg-night py-24 lg:py-32">
        <div className="bg-grid-night absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden />
        <div className="absolute -top-40 left-1/2 h-80 w-[50rem] -translate-x-1/2 rounded-full bg-brand-500/25 blur-3xl" aria-hidden />
        <div className="container-x relative">
          <SectionHeading
            night
            eyebrow="Nos solutions technologiques"
            title="Plus qu'une agence : une entreprise qui conçoit ses propres produits"
            intro="KlyroIA développe des logiciels, applications et plateformes basés sur l'intelligence artificielle, pensés pour répondre aux besoins concrets des entreprises."
          />
          {products.length > 0 ? (
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.slice(0, 3).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="mx-auto mt-14 grid max-w-4xl gap-4 sm:grid-cols-3" data-reveal>
              {[
                { icon: Rocket, t: "Produits en développement", d: "Nos premières solutions propriétaires sont en cours de préparation." },
                { icon: Sparkles, t: "IA au cœur", d: "Chaque produit intègre l'intelligence artificielle là où elle crée de la valeur." },
                { icon: CalendarDays, t: "Lancements à venir", d: "Chaque produit sera présenté ici dès sa publication officielle." },
              ].map((c) => (
                <div key={c.t} className="rounded-2xl border border-line-night bg-night-2/80 p-6">
                  <c.icon className="h-6 w-6 text-sky-400" aria-hidden />
                  <h3 className="mt-4 font-bold text-white">{c.t}</h3>
                  <p className="mt-2 text-[15px] text-white/60">{c.d}</p>
                </div>
              ))}
            </div>
          )}
          <div className="mt-12 flex justify-center">
            <LinkButton href="/solutions" variant="white">
              Explorer nos solutions <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </LinkButton>
          </div>
        </div>
      </section>

      {/* ───────────── SECTEURS ───────────── */}
      <section className="container-x py-24 lg:py-32">
        <SectionHeading
          eyebrow="Secteurs d'activité"
          title="Des solutions adaptées à la réalité de chaque secteur"
          intro="Voici quelques exemples d'usages de l'intelligence artificielle que nous pouvons concevoir pour votre domaine."
        />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {sectors.map((s, i) => (
            <Link
              key={s.slug}
              href={`/secteurs#${s.slug}`}
              className="card card-hover group p-5"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${(i % 5) * 60}ms` }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">
                <Icon name={s.icon} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-[15px] font-bold">{s.name}</h3>
              <p className="mt-1.5 text-sm leading-snug text-muted">{s.useCases[0]}</p>
            </Link>
          ))}
        </div>
        <div className="mt-10 text-center">
          <LinkButton href="/secteurs" variant="ghost">
            Voir les usages par secteur <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
          </LinkButton>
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
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-card ring-1 ring-line">
                  <s.icon className="h-6 w-6" aria-hidden />
                </span>
                <p className="mt-6 text-sm font-semibold text-brand-600">Étape {i + 1}</p>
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
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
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
          <dl className="grid gap-4 sm:grid-cols-2" data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
            {[
              { icon: CalendarDays, k: "Fondée le", v: settings["company.founded"] },
              { icon: MapPin, k: "Siège", v: settings["company.address"] },
              { icon: User, k: "Fondateur et PDG", v: settings["company.founder"] },
              { icon: Sparkles, k: "Signature", v: settings["company.tagline"] },
            ].map((f) => (
              <div key={f.k} className="card p-6">
                <f.icon className="h-5 w-5 text-brand-500" aria-hidden />
                <dt className="mt-4 text-sm text-muted">{f.k}</dt>
                <dd className="mt-1 font-display text-lg font-bold text-ink">{f.v}</dd>
              </div>
            ))}
          </dl>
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

      <CtaBand />
    </>
  );
}
