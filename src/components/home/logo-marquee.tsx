import { Sparkles } from "lucide-react";
import { AI_BRANDS, PLATFORM_BRANDS, type Brand } from "@/content/brands";

function hoverColor(hex: string | null) {
  if (!hex) return "#ffeb97";
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum < 0.3 ? "#ffffff" : hex; // marques noires : blanc sur fond sombre
}

function Row({ brands, reverse, duration }: { brands: Brand[]; reverse?: boolean; duration: string }) {
  const items = [...brands, ...brands];
  return (
    <div className="group/row relative overflow-hidden py-3">
      <ul
        className="logo-track flex w-max items-center gap-12 group-hover/row:[animation-play-state:paused] sm:gap-16"
        style={{ animationDuration: duration, animationDirection: reverse ? "reverse" : "normal" }}
      >
        {items.map((b, i) => (
          <li
            key={`${b.name}-${i}`}
            aria-hidden={i >= brands.length}
            className="brand-logo flex shrink-0 items-center gap-3 text-white/70 transition-colors duration-300"
            style={{ ["--brand" as string]: hoverColor(b.color) }}
          >
            {b.path ? (
              <svg viewBox="0 0 24 24" className="h-7 w-7 sm:h-8 sm:w-8" fill="currentColor" aria-hidden>
                <path d={b.path} />
              </svg>
            ) : (
              <Sparkles className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden />
            )}
            <span className="font-display text-lg font-semibold whitespace-nowrap sm:text-xl">{b.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Fil défilant des plateformes et technologies d'IA que KlyroIA intègre. */
export function LogoMarquee() {
  return (
    <section id="apres-hero" className="edge-glow relative overflow-hidden border-b border-line-night bg-night py-10" aria-labelledby="plateformes-titre">
      <div className="container-x mb-6 flex flex-col items-center gap-1 text-center">
        <h2 id="plateformes-titre" className="text-sm font-semibold tracking-[0.18em] text-sky-400 uppercase">
          Les technologies et plateformes que nous intégrons
        </h2>
        <p className="text-sm text-white/50">Intelligence artificielle, réseaux sociaux et outils d&apos;automatisation</p>
      </div>
      <Row brands={AI_BRANDS} duration="70s" />
      <Row brands={PLATFORM_BRANDS} duration="80s" reverse />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-night to-transparent sm:w-32" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-night to-transparent sm:w-32" aria-hidden />
      <p className="container-x mt-5 text-center text-[11px] text-white/60">
        Les marques citées appartiennent à leurs propriétaires respectifs et ne signifient pas un partenariat.
      </p>
    </section>
  );
}
