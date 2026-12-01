"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pause, Play, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

const INTERVAL = 30_000;

/** Synchronisation automatique des statistiques (toutes les 30 s), en pause si l'onglet est masqué. */
export function LiveSync({ live, generatedAt }: { live: number; generatedAt: string }) {
  const router = useRouter();
  const [auto, setAuto] = useState(true);
  const [pending, start] = useTransition();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") start(() => router.refresh());
    }, INTERVAL);
    const onVisible = () => document.visibilityState === "visible" && start(() => router.refresh());
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [auto, router]);

  const ago = Math.max(0, Math.round((now - new Date(generatedAt).getTime()) / 1000));
  const agoLabel = ago < 5 ? "à l'instant" : ago < 60 ? `il y a ${ago} s` : `il y a ${Math.floor(ago / 60)} min`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm">
        <span className="relative flex h-2.5 w-2.5" aria-hidden>
          {live > 0 && <span className="absolute inset-0 animate-ping rounded-full bg-success/60" />}
          <span className={cn("relative h-2.5 w-2.5 rounded-full", live > 0 ? "bg-success" : "bg-line-strong")} />
        </span>
        <strong className="tabular-nums">{live}</strong> en ce moment
      </span>
      <span className="text-sm text-muted" aria-live="polite">
        {pending ? "Synchronisation…" : `Synchronisé ${agoLabel}`}
      </span>
      <button
        type="button"
        onClick={() => start(() => router.refresh())}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink hover:border-line-strong"
        aria-label="Actualiser maintenant"
        title="Actualiser maintenant"
      >
        <RefreshCw className={cn("h-4 w-4", pending && "animate-spin")} />
      </button>
      <button
        type="button"
        onClick={() => setAuto((v) => !v)}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-sm text-ink hover:border-line-strong"
        aria-pressed={auto}
      >
        {auto ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}
        {auto ? "Auto : 30 s" : "Auto : arrêtée"}
      </button>
    </div>
  );
}
