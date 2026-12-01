import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "center",
  night = false,
  as: As = "h2",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "center" | "left";
  night?: boolean;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)} data-reveal={As === "h1" ? undefined : true}>
      {eyebrow && <span className={night ? "eyebrow-night" : "eyebrow"}>{eyebrow}</span>}
      <As
        className={cn(
          "mt-4 text-3xl leading-[1.12] font-bold sm:text-4xl lg:text-[2.75rem]",
          night && "text-white",
          As === "h1" && "text-4xl sm:text-5xl lg:text-[3.5rem]",
        )}
      >
        {title}
      </As>
      {intro && <p className={cn("mt-5 text-lg leading-relaxed", night ? "text-white/70" : "text-muted")}>{intro}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-surface">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden />
      <div className="orb -top-40 right-0 h-96 w-96 bg-brand-200/45" aria-hidden />
      <div className="orb -bottom-40 -left-20 h-80 w-80 bg-gold-200/50" aria-hidden />
      <div className="container-x relative pt-36 pb-16 sm:pt-40 sm:pb-20">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} intro={intro} />
        {children}
      </div>
    </section>
  );
}

/** Message d'attente éditorial (sans carte ni icône). `icon` est conservé pour compatibilité. */
export function EmptyState({ title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-4 border-t border-ink/15 pt-10 md:grid-cols-[1fr_1.3fr] md:gap-12" data-reveal>
      <h2 className="text-3xl sm:text-4xl">{title}</h2>
      {children && <div className="text-lg leading-relaxed text-muted">{children}</div>}
    </div>
  );
}
