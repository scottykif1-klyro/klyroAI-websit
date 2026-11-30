"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { BellRing, X } from "lucide-react";
import { cn } from "@/lib/utils";

type LiveNotification = { id: string; type: string; title: string; body: string; priority: string; conversationId: string | null; createdAt: string };
type LiveState = { unreadNotifications: number; awaiting: number; unreadConversations: number; latest: LiveNotification[] };

const LiveContext = createContext<LiveState>({ unreadNotifications: 0, awaiting: 0, unreadConversations: 0, latest: [] });
export const useLive = () => useContext(LiveContext);

const POLL_MS = 5000;

/** Joue un court signal sonore (sans fichier audio). */
function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {}
}

/**
 * Notifications en temps réel de l'équipe : interroge /api/admin/live, affiche une alerte
 * (et une notification du navigateur si autorisée) pour chaque nouveau transfert ou attribution.
 */
export function LiveProvider({ initial, enabled, children }: { initial: LiveState; enabled: boolean; children: ReactNode }) {
  const [state, setState] = useState<LiveState>(initial);
  const [toasts, setToasts] = useState<LiveNotification[]>([]);
  const seen = useRef<Set<string>>(new Set(initial.latest.map((n) => n.id)));
  const router = useRouter();
  const lastAwaiting = useRef(initial.awaiting + initial.unreadConversations);

  const poll = useCallback(async () => {
    if (document.visibilityState === "hidden" && Math.random() < 0.6) return; // ralentit en arrière-plan
    try {
      const res = await fetch("/api/admin/live", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as LiveState;
      setState(data);
      const fresh = data.latest.filter((n) => !seen.current.has(n.id));
      fresh.forEach((n) => seen.current.add(n.id));
      const important = fresh.filter((n) => n.type === "HANDOFF" || n.type === "ASSIGNED" || n.type === "NEW_LEAD");
      if (important.length) {
        setToasts((t) => [...important, ...t].slice(0, 4));
        if (important.some((n) => n.type !== "NEW_LEAD")) beep();
        if ("Notification" in window && Notification.permission === "granted" && document.visibilityState === "hidden") {
          for (const n of important) new Notification(n.title, { body: n.body.slice(0, 180), tag: n.id });
        }
      }
      const signature = data.awaiting + data.unreadConversations;
      if (signature !== lastAwaiting.current) {
        lastAwaiting.current = signature;
        router.refresh(); // met à jour les listes affichées (conversations, compteurs)
      }
    } catch {}
  }, [router]);

  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(poll, POLL_MS);
    return () => clearInterval(id);
  }, [enabled, poll]);

  return (
    <LiveContext.Provider value={state}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(380px,calc(100vw-2rem))] flex-col gap-3" aria-live="polite">
        {toasts.map((n) => (
          <div
            key={n.id}
            className={cn(
              "pointer-events-auto rounded-2xl border bg-white p-4 shadow-lift",
              n.priority === "URGENT" ? "border-danger/50" : n.priority === "HIGH" ? "border-warning/50" : "border-line",
            )}
          >
            <div className="flex items-start gap-3">
              <BellRing className={cn("mt-0.5 h-5 w-5 shrink-0", n.type === "HANDOFF" ? "text-danger" : "text-brand-500")} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-muted">{n.body}</p>
                {n.conversationId && (
                  <Link href={`/admin/conversations/${n.conversationId}`} onClick={() => setToasts((t) => t.filter((x) => x.id !== n.id))} className="mt-2 inline-block text-sm font-semibold text-brand-600">
                    Ouvrir la conversation →
                  </Link>
                )}
              </div>
              <button onClick={() => setToasts((t) => t.filter((x) => x.id !== n.id))} aria-label="Fermer" className="text-subtle hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </LiveContext.Provider>
  );
}

/** Bouton pour autoriser les notifications du navigateur (alertes même quand l'onglet est en arrière-plan). */
export function EnableBrowserNotifications() {
  const [perm, setPerm] = useState<string>("default");
  useEffect(() => setPerm("Notification" in window ? Notification.permission : "unsupported"), []);
  if (perm !== "default") return null;
  return (
    <button
      onClick={async () => setPerm(await Notification.requestPermission())}
      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line-night py-2 text-xs text-white/70 hover:text-white"
    >
      <BellRing className="h-3.5 w-3.5" aria-hidden /> Activer les alertes du navigateur
    </button>
  );
}
