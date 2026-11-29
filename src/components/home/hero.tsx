"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, MapPin, Sparkles } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Accueil plein écran : grande photo sans cadre, animée (zoom lent + apparition
 * du slogan mot par mot). L'animation se rejoue chaque fois que la section
 * revient à l'écran.
 */
export function HomeHero({ tagline, title, subtitle }: { tagline: string; title: string; subtitle: string }) {
  const ref = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = tagline.replace(/\.$/, "").split(" ");
  const accentFrom = Math.max(words.length - 2, 0); // « vos ambitions » en dégradé

  return (
    <section ref={ref} className={cn("hero relative isolate flex min-h-[100svh] items-end overflow-hidden bg-night text-white", playing && "is-playing")} aria-labelledby="hero-title">
      <Image
        src="/images/klyroia-hero.webp"
        alt="Scotty Kif, fondateur et PDG de KlyroIA, présentant une solution d'intelligence artificielle à une équipe"
        fill
        priority
        sizes="100vw"
        className="hero-photo -z-20 object-cover object-[70%_center] sm:object-[62%_center]"
      />
      {/* Voiles de lisibilité */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/75 to-night/35 lg:bg-gradient-to-r lg:from-night/95 lg:via-night/60 lg:to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-night to-transparent" aria-hidden />
      <div className="hero-sweep absolute inset-0 -z-10" aria-hidden />

      <div className="container-x relative pt-36 pb-24 sm:pb-28 lg:pt-40 lg:pb-32">
        <div className="max-w-3xl">
          <p className="hero-anim inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white uppercase backdrop-blur-md" style={{ ["--d" as string]: "150ms" }}>
            <Sparkles className="h-3.5 w-3.5 text-sky-400" aria-hidden /> Intelligence artificielle · Automatisation · Innovation
          </p>

          <h1 id="hero-title" className="mt-6 font-display text-white">
            <span className="hero-anim block text-base font-semibold text-sky-400 sm:text-lg" style={{ ["--d" as string]: "250ms" }}>
              KlyroIA — Agents IA et automatisation pour les entreprises
            </span>
            <span className="mt-3 block text-[2.75rem] leading-[1.02] font-extrabold tracking-tight sm:text-7xl lg:text-[5.4rem]">
              {words.map((w, i) => (
                <span key={i}>
                  <span className="hero-word-mask">
                    <span className={cn("hero-word", i >= accentFrom && "text-gradient-hero")} style={{ ["--d" as string]: `${400 + i * 110}ms` }}>
                      {w}
                    </span>
                  </span>
                  {i < words.length - 1 ? " " : null}
                </span>
              ))}
              <span className="hero-word-mask">
                <span className="hero-word text-sky-400" style={{ ["--d" as string]: `${400 + words.length * 110}ms` }}>.</span>
              </span>
            </span>
          </h1>

          <p className="hero-anim mt-7 max-w-2xl text-xl font-semibold text-white sm:text-2xl" style={{ ["--d" as string]: "1150ms" }}>
            {title}
          </p>
          <p className="hero-anim mt-3 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg" style={{ ["--d" as string]: "1300ms" }}>
            {subtitle}
          </p>

          <div className="hero-anim mt-9 flex flex-col gap-3 sm:flex-row" style={{ ["--d" as string]: "1450ms" }}>
            <Link href="/solutions" className={buttonClass("primary", "lg")}>
              Découvrir nos solutions <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link href="/contact" className={buttonClass("outline-night", "lg", "backdrop-blur-md")}>
              Parlons de votre projet
            </Link>
          </div>

          <p className="hero-anim mt-8 flex items-center gap-2 text-sm text-white/70" style={{ ["--d" as string]: "1600ms" }}>
            <MapPin className="h-4 w-4 text-sky-400" aria-hidden />
            Basée à Kinshasa, au service des entreprises en Afrique et à l&apos;international
          </p>
        </div>
      </div>

      <a href="#apres-hero" className="hero-anim absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs text-white/60 hover:text-white sm:flex" style={{ ["--d" as string]: "1800ms" }}>
        Découvrir
        <ChevronDown className="h-5 w-5 animate-bounce" aria-hidden />
      </a>
    </section>
  );
}

const MARQUEE = [
  "Agents IA WhatsApp",
  "Automatisation des entreprises",
  "Assistants IA pour sites web",
  "Plateformes SaaS",
  "CRM intelligents",
  "Prospection B2B automatisée",
  "Développement logiciel",
  "Formation en intelligence artificielle",
  "Conseil en transformation numérique",
  "Marketing digital assisté par l'IA",
];

export function ExpertiseMarquee() {
  return (
    <div id="apres-hero" className="group relative overflow-hidden border-b border-line-night bg-night py-5" aria-label="Nos domaines d'expertise">
      <ul className="sr-only">
        {MARQUEE.map((m) => <li key={m}>{m}</li>)}
      </ul>
      <div className="marquee flex w-max gap-10 group-hover:[animation-play-state:paused]" aria-hidden>
        {[...MARQUEE, ...MARQUEE].map((m, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-lg font-semibold whitespace-nowrap text-white/80 sm:text-xl">
            {m}
            <Sparkles className="h-4 w-4 text-sky-400" />
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-night to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-night to-transparent" aria-hidden />
    </div>
  );
}
