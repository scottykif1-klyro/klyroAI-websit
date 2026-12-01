import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "gold" | "secondary" | "ghost" | "white" | "outline-night";
type Size = "md" | "lg" | "sm";

const base =
  "group inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition duration-200 ease-out focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-60";
const variants: Record<Variant, string> = {
  // Pilule noire, texte blanc (bouton principal de la référence)
  primary: "btn-sheen bg-ink text-white shadow-glow hover:-translate-y-0.5 hover:bg-black active:translate-y-0",
  gold: "btn-sheen bg-ink text-white shadow-glow hover:-translate-y-0.5 hover:bg-black active:translate-y-0",
  // Pilule blanche bordée
  secondary: "border border-line bg-white text-ink shadow-[0_1px_2px_rgb(29_29_29/0.05)] hover:-translate-y-0.5 hover:border-line-strong",
  ghost: "text-ink underline decoration-gold-400 decoration-2 underline-offset-[6px] hover:decoration-ink px-0!",
  white: "bg-white text-ink hover:-translate-y-0.5 hover:bg-surface",
  "outline-night": "border border-white/30 text-white hover:border-white/70 hover:bg-white/10",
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
