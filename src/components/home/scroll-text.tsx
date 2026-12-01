"use client";

import { useEffect, useRef, useState } from "react";
import { splitWords, useI18n } from "@/i18n/client";


/** Texte dont les mots s'illuminent progressivement au défilement. */
export function ScrollText({ text, highlight = [] }: { text: string; highlight?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0);
  const { locale, t } = useI18n();
  // La phrase est traduite en entier (et non mot à mot) avant d'être découpée.
  const translated = t(text);
  const isSource = translated === text;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
      setProgress(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const words = splitWords(translated, locale);
  const lit = Math.round(progress * words.length);
  // Mots mis en valeur : repérés dans le texte français, reportés à la même position dans la traduction.
  const sourceWords = text.split(" ");
  const hlSource = sourceWords.map((w) => highlight.some((h) => w.toLowerCase().includes(h)));
  const isHighlight = (i: number) =>
    isSource ? hlSource[i] : hlSource[Math.min(sourceWords.length - 1, Math.floor(((i + 0.5) / words.length) * sourceWords.length))] && /\p{L}/u.test(words[i]);
  return (
    <p ref={ref} translate="no" data-i18n-source={text} className="font-display text-[1.75rem] leading-[1.25] font-bold tracking-tight sm:text-4xl lg:text-[3.1rem] lg:leading-[1.15]">
      {words.map((w, i) => {
        const on = i < lit;
        const hl = isHighlight(i);
        return (
          <span key={i} className={`transition-colors duration-500 ${on ? (hl ? "text-gradient" : "text-ink") : "text-ink/55"}`}>
            {w}
          </span>
        );
      })}
    </p>
  );
}
