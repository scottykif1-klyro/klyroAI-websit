"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Icon } from "@/components/ui/icon";
import { buttonClass } from "@/components/ui/button";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";

type NavService = { slug: string; title: string; icon: string; summary: string };

export function Header({ services }: { services: NavService[] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMegaOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Sur l'accueil, l'en-tête est transparent (texte blanc) au-dessus de la photo plein écran.
  const overHero = (pathname === "/" || /^\/services\/[^/]+$/.test(pathname)) && !scrolled && !open;

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const closeMega = () => {
    closeTimer.current = setTimeout(() => setMegaOpen(false), 120);
  };

  return (
    <>
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        overHero ? "bg-gradient-to-b from-night/60 to-transparent" : scrolled || open ? "border-b border-line/80 bg-white/85 shadow-[0_1px_0_rgb(10_18_48/0.02)] backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow">
        Aller au contenu
      </a>
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        <Logo priority variant={overHero ? "light" : "dark"} />

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) =>
            link.href === "/services" ? (
              <div key={link.href} className="relative" onMouseEnter={openMega} onMouseLeave={closeMega}>
                <button
                  type="button"
                  aria-expanded={megaOpen}
                  aria-controls="mega-services"
                  onClick={() => setMegaOpen((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[15px] font-medium transition hover:text-brand-600",
                    overHero ? "text-white/90 hover:text-white" : isActive(link.href) ? "text-brand-600" : "text-ink-soft",
                  )}
                >
                  {link.label}
                  <ChevronDown className={cn("h-4 w-4 transition", megaOpen && "rotate-180")} aria-hidden />
                </button>
                <div
                  id="mega-services"
                  className={cn(
                    "absolute top-full left-1/2 w-[min(760px,90vw)] -translate-x-1/2 pt-3 transition duration-200",
                    megaOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
                  )}
                >
                  <div className="card grid grid-cols-2 gap-1 p-3">
                    {services.map((s) => (
                      <Link
                        key={s.slug}
                        href={`/services/${s.slug}`}
                        className="group flex gap-3 rounded-xl p-3 transition hover:bg-surface"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">
                          <Icon name={s.icon} className="h-5 w-5" />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-ink">{s.title}</span>
                          <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-muted">{s.summary}</span>
                        </span>
                      </Link>
                    ))}
                    <Link
                      href="/services"
                      className="col-span-2 mt-1 flex items-center justify-between rounded-xl bg-surface px-4 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                    >
                      Voir tous nos services <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[15px] font-medium transition hover:text-brand-600",
                  overHero ? "text-white/90 hover:text-white" : isActive(link.href) ? "text-brand-600" : "text-ink-soft",
                )}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden sm:block">
            <Link href="/contact" className={buttonClass("primary", "md")}>
              Parlons de votre projet
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </span>
          <button
            type="button"
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-full border lg:hidden",
              overHero ? "border-white/25 bg-white/10 text-white backdrop-blur-md" : "border-line bg-white text-ink",
            )}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

    </header>
      <div
        id="menu-mobile"
        className={cn(
          "fixed inset-x-0 top-[4.5rem] bottom-0 z-40 overflow-y-auto bg-white transition duration-300 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav aria-label="Navigation mobile" className="container-x flex flex-col py-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center justify-between border-b border-line py-4 font-display text-xl font-semibold",
                isActive(link.href) ? "text-brand-600" : "text-ink",
              )}
            >
              {link.label}
              <ArrowRight className="h-5 w-5 text-subtle" aria-hidden />
            </Link>
          ))}
          <Link href="/contact" className={buttonClass("primary", "lg", "mt-8 w-full")}>
            Parlons de votre projet
          </Link>
        </nav>
      </div>
    </>
  );
}
