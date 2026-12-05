"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Languages } from "lucide-react";
import { LOCALE_COOKIE, LOCALE_LIST, localeInfo, localizePath, splitLocale } from "@/i18n/locales";
import { cn } from "@/lib/utils";

/** Sélecteur de langue : le choix du visiteur est mémorisé (1 an) et toujours respecté. */
export function LanguageSwitcher({ locale, locales, light = false }: { locale: string; locales?: string[]; light?: boolean }) {
  const pathname = usePathname();
  // Seules les langues réellement traduites sont proposées.
  const list = LOCALE_LIST.filter((l) => !locales || locales.includes(l.code));
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = localeInfo(locale);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /**
   * Changement de langue fiable sur tous les navigateurs (ordinateur, Android, iPhone) :
   * 1. le choix est enregistré (cookie d'un an, prioritaire sur toute autre préférence) ;
   * 2. les saisies en cours des formulaires sont mises de côté pour être restaurées ;
   * 3. la page est rechargée à l'adresse de la nouvelle langue (pas de retour possible à l'ancienne).
   * La conversation avec l'assistant est conservée (stockage de session).
   */
  const choose = (code: string) => {
    setOpen(false);
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax${secure}`;
    saveFormDrafts();
    const path = splitLocale(pathname).path;
    const url = localizePath(path, code) + window.location.search + window.location.hash;
    window.location.replace(url);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="choix-langue"
        aria-label="Choisir la langue"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition",
          light ? "border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20" : "border-line bg-white text-ink hover:border-line-strong",
        )}
      >
        <Languages className="h-4 w-4" aria-hidden />
        <span translate="no" className="uppercase">{current.code === "zh-cn" ? "简" : current.code === "zh-tw" ? "繁" : current.code}</span>
      </button>
      <div
        id="choix-langue"
        role="listbox"
        aria-label="Choisir la langue"
        className={cn(
          "card absolute top-full end-0 z-50 mt-2 max-h-[min(70vh,28rem)] w-[min(18rem,calc(100vw-2rem))] overflow-y-auto p-1.5 transition duration-200",
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
        )}
      >
        {list.map((l) => (
          <button
            key={l.code}
            type="button"
            role="option"
            aria-selected={l.code === locale}
            lang={l.hreflang}
            dir={l.dir}
            onClick={() => choose(l.code)}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-start text-[15px] text-ink transition hover:bg-surface",
              l.code === locale && "bg-surface font-semibold",
            )}
          >
            <span translate="no">{l.native}</span>
            {l.code === locale ? <Check className="h-4 w-4 shrink-0 text-brand-600" aria-hidden /> : <span translate="no" className="text-xs text-muted uppercase">{l.code}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Clé de stockage des saisies en cours, restaurées par i18n-runtime après le changement de langue. */
export const FORM_DRAFT_KEY = "klyroia_form_draft";

function saveFormDrafts() {
  try {
    const values: Record<string, string> = {};
    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("main form [name]").forEach((el) => {
      if (!el.name || el.type === "hidden" || el.type === "password" || el.name === "website") return;
      if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
        if (el.checked) values[el.name] = "__checked__";
      } else if (el.value) values[el.name] = el.value;
    });
    if (Object.keys(values).length) sessionStorage.setItem(FORM_DRAFT_KEY, JSON.stringify({ path: splitLocale(location.pathname).path, values }));
  } catch {
    /* stockage indisponible : le changement de langue se fait quand même */
  }
}
