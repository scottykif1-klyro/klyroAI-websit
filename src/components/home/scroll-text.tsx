"use client";

import { useEffect, useRef, useState } from "react";

/** Texte dont les mots s'illuminent progressivement au défilement. */
export function ScrollText({ text, highlight = [] }: { text: string; highlight?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0);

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

  const words = text.split(" ");
  const lit = Math.round(progress * words.length);
  return (
    <p ref={ref} className="font-display text-[1.75rem] leading-[1.25] font-bold tracking-tight sm:text-4xl lg:text-[3.1rem] lg:leading-[1.15]">
      {words.map((w, i) => {
        const on = i < lit;
        const hl = highlight.some((h) => w.toLowerCase().includes(h));
        return (
          <span key={i} className={`transition-colors duration-500 ${on ? (hl ? "text-gradient" : "text-ink") : "text-ink/15"}`}>
            {w}{" "}
          </span>
        );
      })}
    </p>
  );
}
