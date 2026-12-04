"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { splitLocale } from "@/i18n/locales";
import { useCallback, useEffect, useRef, useState } from "react";
import { Cookie, ShieldCheck } from "lucide-react";
import {
  CONSENT_COOKIE, CONSENT_EVENT, CONSENT_MAX_AGE, CONSENT_VERSION, OPEN_CONSENT_EVENT, type Consent, type ConsentChoices,
} from "@/lib/consent";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CATEGORIES: { key: "necessary" | keyof ConsentChoices; title: string; text: string }[] = [
  {
    key: "necessary",
    title: "Cookies strictement nécessaires",
    text: "Indispensables au fonctionnement du site : mémorisation de vos choix de cookies et sécurité de l'espace d'administration. Ils ne peuvent pas être désactivés.",
  },
  {
    key: "analytics",
    title: "Mesure d'audience",
    text: "Nous aident à comprendre comment le site est utilisé (pages consultées, durée de visite) afin de l'améliorer. Données statistiques uniquement.",
  },
  {
    key: "marketing",
    title: "Marketing et réseaux sociaux",
    text: "Permettent de mesurer l'efficacité de nos campagnes publicitaires (par exemple sur Facebook et Instagram) et de vous proposer des contenus pertinents.",
  },
];

function saveConsent(choices: ConsentChoices): Consent {
  const consent: Consent = { v: CONSENT_VERSION, necessary: true, ...choices, date: new Date().toISOString() };
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(consent))}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));
  return consent;
}

export function CookieConsent({ initial }: { initial: Consent | null }) {
  const pathname = splitLocale(usePathname()).path;
  const [open, setOpen] = useState(!initial);
  const [custom, setCustom] = useState(false);
  const [choices, setChoices] = useState<ConsentChoices>({ analytics: initial?.analytics ?? false, marketing: initial?.marketing ?? false });
  const dialogRef = useRef<HTMLDivElement>(null);
  // Sur la page de confidentialité, le bandeau ne bloque pas la lecture.
  const blocking = open && pathname !== "/confidentialite";

  const decide = useCallback((c: ConsentChoices) => {
    saveConsent(c);
    setChoices(c);
    setOpen(false);
    setCustom(false);
  }, []);

  useEffect(() => {
    const reopen = () => { setOpen(true); setCustom(true); };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  // Bloque le défilement et garde le focus dans la fenêtre tant qu'aucun choix n'est fait.
  useEffect(() => {
    if (!blocking) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>("button, a[href], input"));
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [blocking, custom]);

  if (!open) return null;

  return (
    <div className={cn("fixed inset-0 z-[100] flex items-end justify-center p-3 sm:items-center sm:p-6", !blocking && "pointer-events-none")}>
      {blocking && <div className="animate-[fade-in_.3s_ease-out] absolute inset-0 bg-night/60 backdrop-blur-sm" aria-hidden />}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal={blocking}
        aria-labelledby="consent-title"
        aria-describedby="consent-desc"
        className="pointer-events-auto relative max-h-[92dvh] w-full max-w-xl animate-[consent-in_.45s_cubic-bezier(.2,.7,.2,1)] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-gold-200 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-100 to-gold-200 text-gold-800 ring-1 ring-gold-300">
            <Cookie className="h-6 w-6" aria-hidden />
          </span>
          <h2 id="consent-title" className="text-xl font-bold">Votre vie privée compte</h2>
        </div>
        <p id="consent-desc" className="mt-4 text-[15px] leading-relaxed text-muted">
          KlyroIA utilise des cookies pour assurer le bon fonctionnement du site et, avec votre accord, mesurer son audience et l&apos;efficacité de ses
          campagnes. Vous pouvez accepter, refuser ou personnaliser vos choix, et les modifier à tout moment via « Gérer les cookies » en bas de page.{" "}
          <Link href="/confidentialite" className="font-medium text-brand-600 underline underline-offset-2">En savoir plus sur les cookies</Link>
        </p>

        {custom && (
          <ul className="mt-6 space-y-3">
            {CATEGORIES.map((c) => {
              const locked = c.key === "necessary";
              const checked = locked ? true : choices[c.key as keyof ConsentChoices];
              return (
                <li key={c.key} className="rounded-2xl border border-line p-4">
                  <label className={cn("flex items-start justify-between gap-4", !locked && "cursor-pointer")}>
                    <span>
                      <span className="flex items-center gap-2 font-semibold text-ink">
                        {locked && <ShieldCheck className="h-4 w-4 text-success" aria-hidden />} {c.title}
                      </span>
                      <span className="mt-1 block text-sm text-muted">{c.text}</span>
                    </span>
                    <span className="relative mt-0.5 inline-flex shrink-0">
                      <input
                        type="checkbox"
                        role="switch"
                        className="peer sr-only"
                        checked={checked}
                        disabled={locked}
                        onChange={(e) => setChoices((s) => ({ ...s, [c.key]: e.target.checked }))}
                        aria-label={c.title}
                      />
                      <span className="h-6 w-11 rounded-full bg-line-strong transition peer-checked:bg-brand-500 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100 peer-disabled:opacity-60" />
                      <span className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-7 grid gap-2.5 sm:grid-cols-3">
          <button type="button" onClick={() => decide({ analytics: false, marketing: false })} className={buttonClass("secondary", "md", "w-full")}>
            Tout refuser
          </button>
          {custom ? (
            <button type="button" onClick={() => decide(choices)} className={buttonClass("secondary", "md", "w-full")}>
              Enregistrer
            </button>
          ) : (
            <button type="button" onClick={() => setCustom(true)} className={buttonClass("secondary", "md", "w-full")}>
              Personnaliser
            </button>
          )}
          <button type="button" onClick={() => decide({ analytics: true, marketing: true })} className={buttonClass("primary", "md", "w-full")}>
            Tout accepter
          </button>
        </div>
      </div>
    </div>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      Gérer les cookies
    </button>
  );
}
