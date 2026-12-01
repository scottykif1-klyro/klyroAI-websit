import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "gold" | "secondary" | "ghost" | "white" | "outline-night";
type Size = "md" | "lg" | "sm";

const base =
  "group inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition duration-200 ease-out focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-60";
const variants: Record<Variant, string> = {
  // Bleu électrique (#0356C5 → bleu profond), texte blanc
  primary:
    "btn-sheen bg-gradient-to-r from-brand-500 to-brand-700 text-white shadow-glow ring-1 ring-inset ring-white/10 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-12px_rgb(3_86_197/0.75),0_0_0_1px_rgb(255_235_151/0.45)] active:translate-y-0",
  // Champagne → or, texte brun très foncé (contraste élevé) : actions premium
  gold:
    "btn-sheen bg-gradient-to-r from-gold-200 via-gold-300 to-gold-400 text-gold-900 shadow-gold ring-1 ring-inset ring-gold-500/30 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-10px_rgb(217_176_92/0.8)] active:translate-y-0",
  secondary: "border border-line-strong bg-panel/80 text-ink backdrop-blur hover:-translate-y-0.5 hover:border-gold-200/70 hover:text-gold-200",
  ghost: "text-gold-200 hover:text-gold-100 px-0!",
  white: "btn-sheen bg-gold-200 text-gold-900 hover:bg-gold-100 hover:-translate-y-0.5",
  "outline-night": "border border-gold-200/35 text-white hover:border-gold-200/80 hover:bg-gold-200/10",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-13 px-7 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type LinkButtonProps = { href: string; variant?: Variant; size?: Size; className?: string; children: ReactNode; external?: boolean } & Omit<
  ComponentProps<"a">,
  "href"
>;

export function LinkButton({ href, variant, size, className, children, external, ...rest }: LinkButtonProps) {
  const cls = buttonClass(variant, size, className);
  if (external || /^(https?:|mailto:|tel:)/.test(href)) {
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}
