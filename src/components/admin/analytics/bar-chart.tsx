"use client";

import { useState } from "react";

type Point = { key: string; label: string; visitors: number; views: number };

const fmt = (v: number) => v.toLocaleString("fr-FR");

function niceMax(v: number) {
  if (v <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(v));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => Math.ceil(v / s) <= 4) ?? 10 * pow;
  return Math.ceil(v / step) * step;
}

/**
 * Histogramme d'une seule série (visiteurs), couleur de la marque, axe à zéro,
 * infobulle au survol et au toucher, tableau des données pour les lecteurs d'écran.
 */
export function BarChart({ data, caption }: { data: Point[]; caption: string }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...data.map((d) => d.visitors)));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));
  const every = data.length > 20 ? 7 : data.length > 12 ? 4 : 2;
  const a = active !== null ? data[active] : null;

  return (
    <figure className="relative">
      <div className="flex gap-3">
        {/* Axe vertical */}
        <div className="relative h-56 w-9 shrink-0 text-right text-[11px] text-muted tabular-nums" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0" style={{ bottom: `${(t / max) * 100}%`, transform: "translateY(50%)" }}>
              {fmt(t)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          {/* Grille discrète */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-56" aria-hidden>
            {ticks.map((t) => (
              <span key={t} className={`absolute inset-x-0 border-t ${t === 0 ? "border-ink/25" : "border-line"}`} style={{ bottom: `${(t / max) * 100}%` }} />
            ))}
          </div>
          {/* Barres (zone de survol plus large que la barre) */}
          <div className="relative flex h-56 items-end gap-[2px]" onMouseLeave={() => setActive(null)} aria-hidden>
            {data.map((d, i) => (
              <button
                key={d.key}
                type="button"
                tabIndex={-1}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className="group flex h-full min-w-0 flex-1 items-end"
              >
                <span
                  className={`block w-full rounded-t-[4px] transition-colors ${active === i ? "bg-brand-700" : "bg-brand-500 group-hover:bg-brand-600"}`}
                  style={{ height: d.visitors ? `max(3px, ${(d.visitors / max) * 100}%)` : "0" }}
                />
              </button>
            ))}
          </div>
          {/* Étiquettes de l'axe horizontal (une sur plusieurs) */}
          <div className="mt-2 flex h-4 gap-[2px] text-[11px] text-muted" aria-hidden>
            {data.map((d, i) => (
              <span key={d.key} className="relative min-w-0 flex-1 text-center">
                {(i % every === 0 || (data.length <= 12 && i % 2 === 0) || i === data.length - 1) && (
                  // Sur petit écran, une étiquette sur deux seulement pour éviter les chevauchements.
                  <span className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap ${i % every === 0 || i === data.length - 1 ? "" : "max-sm:hidden"} ${i % (every * 2) !== 0 && i !== data.length - 1 ? "max-sm:hidden" : ""}`}>
                    {d.label.replace(/^sem\. du /, "")}
                  </span>
                )}
              </span>
            ))}
          </div>
          {/* Infobulle */}
          {a && active !== null && (
            <div
              className="pointer-events-none absolute top-0 z-10 w-44 -translate-x-1/2 rounded-xl bg-ink px-3 py-2 text-xs text-white shadow-lift"
              style={{ left: `clamp(5.5rem, ${((active + 0.5) / data.length) * 100}%, calc(100% - 5.5rem))` }}
              role="status"
            >
              <p className="font-semibold">{a.label}</p>
              <p className="mt-1 flex justify-between"><span className="text-white/70">Visiteurs</span><span className="font-semibold tabular-nums">{fmt(a.visitors)}</span></p>
              <p className="flex justify-between"><span className="text-white/70">Pages vues</span><span className="font-semibold tabular-nums">{fmt(a.views)}</span></p>
            </div>
          )}
        </div>
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-muted hover:text-ink">Voir les données sous forme de tableau</summary>
        <div className="mt-3 max-h-64 overflow-auto rounded-xl border border-line">
          <table className="w-full text-left">
            <caption className="sr-only">{caption}</caption>
            <thead className="sticky top-0 bg-surface text-muted">
              <tr><th className="px-3 py-2 font-medium">Période</th><th className="px-3 py-2 text-right font-medium">Visiteurs</th><th className="px-3 py-2 text-right font-medium">Pages vues</th></tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.key} className="border-t border-line">
                  <td className="px-3 py-1.5">{d.label}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{fmt(d.visitors)}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{fmt(d.views)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
