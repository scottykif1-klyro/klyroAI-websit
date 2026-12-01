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
      <div className="orb -top-40 right-0 h-96 w-96 bg-brand-500/30" aria-hidden />
      <div className="orb -bottom-40 -left-20 h-80 w-80 bg-gold-600/25" aria-hidden />
      <div className="container-x relative pt-36 pb-16 sm:pt-40 sm:pb-20">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} intro={intro} />
        {children}
      </div>
    </section>
  );
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="card mx-auto max-w-2xl px-6 py-14 text-center sm:px-12" data-reveal>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-200/10 to-brand-500/15 text-brand-300 ring-1 ring-gold-200/30">{icon}</div>
      <h2 className="mt-6 text-2xl font-bold">{title}</h2>
      {children && <div className="mt-3 text-muted">{children}</div>}
    </div>
  );
}
