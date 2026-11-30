"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Bot, Check, CheckCheck, Clock, Flag, Loader2, Send, TriangleAlert, User } from "lucide-react";
import { flagMessage, unflagMessage } from "@/app/admin/inbox-actions";
import type { FormState } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/lib/whatsapp/labels";

export type ThreadMessage = {
  id: string;
  direction: "IN" | "OUT";
  sender: "CUSTOMER" | "AI" | "HUMAN" | "SYSTEM";
  type: string;
  body: string;
  mediaId: string;
  mediaMime: string;
  status: string;
  error: string;
  latencyMs: number | null;
  flagged: boolean;
  flagNote: string;
  authorName: string | null;
  createdAt: string;
};
type Snapshot = { messages: ThreadMessage[]; status: string; lastInboundAt: string | null };

const time = (d: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Kinshasa" }).format(new Date(d));

function StatusIcon({ status }: { status: string }) {
  if (status === "pending") return <Clock className="h-3.5 w-3.5" aria-label="Envoi en cours" />;
  if (status === "sent") return <Check className="h-3.5 w-3.5" aria-label="Envoyé" />;
  if (status === "delivered") return <CheckCheck className="h-3.5 w-3.5" aria-label="Distribué" />;
  if (status === "read") return <CheckCheck className="h-3.5 w-3.5 text-sky-300" aria-label="Lu" />;
  if (status === "failed") return <AlertCircle className="h-3.5 w-3.5 text-red-300" aria-label="Échec" />;
  return null;
}

function Media({ m }: { m: ThreadMessage }) {
  if (!m.mediaId) return null;
  const src = `/api/admin/media/${m.id}`;
  if (m.type === "image" || m.type === "sticker")
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="Image envoyée par le client" className="mb-2 max-h-72 rounded-lg" loading="lazy" />;
  if (m.type === "audio") return <audio controls src={src} className="mb-2 w-64 max-w-full" />;
  if (m.type === "video") return <video controls src={src} className="mb-2 max-h-72 rounded-lg" />;
  return (
    <a href={src} target="_blank" className="mb-2 block text-sm font-semibold underline">
      Ouvrir le fichier
    </a>
  );
}

function FlagControl({ m, canSupervise }: { m: ThreadMessage; canSupervise: boolean }) {
  const [open, setOpen] = useState(false);
  if (m.flagged)
    return (
      <div className="mt-2 rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">
        <p className="font-semibold">Réponse signalée comme incorrecte</p>
        {m.flagNote && <p className="mt-0.5 whitespace-pre-line">{m.flagNote}</p>}
        {canSupervise && (
          <button onClick={() => unflagMessage(m.id)} className="mt-1 underline">
            Retirer le signalement
          </button>
        )}
      </div>
    );
  return open ? (
    <form action={async (fd) => { await flagMessage(m.id, fd); setOpen(false); }} className="mt-2 space-y-2">
      <textarea name="note" rows={2} maxLength={1000} placeholder="Qu'est-ce qui est incorrect ? Quelle aurait été la bonne réponse ?" className="field py-2! text-sm text-ink" />
      <div className="flex gap-2">
        <button className="rounded-full bg-danger px-3 py-1 text-xs font-semibold text-white">Signaler</button>
        <button type="button" onClick={() => setOpen(false)} className="text-xs text-muted underline">Annuler</button>
      </div>
    </form>
  ) : (
    <button onClick={() => setOpen(true)} className="mt-1 flex items-center gap-1 text-[11px] text-subtle hover:text-danger">
      <Flag className="h-3 w-3" aria-hidden /> Signaler une réponse incorrecte
    </button>
  );
}

export function ConversationThread({
  conversationId,
  initial,
  canReply,
  canSupervise,
  sendAction,
}: {
  conversationId: string;
  initial: Snapshot;
  canReply: boolean;
  canSupervise: boolean;
  sendAction: (prev: FormState, fd: FormData) => Promise<FormState>;
}) {
  const [snap, setSnap] = useState(initial);
  const [state, formAction, pending] = useActionState(sendAction, {});
  const router = useRouter();
  const bottom = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const prevStatus = useRef(initial.status);
  const count = snap.messages.length;

  useEffect(() => {
    setSnap(initial);
  }, [initial]);

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/admin/conversations/${conversationId}`, { cache: "no-store" });
        if (!res.ok || stop) return;
        const data = await res.json();
        setSnap({ messages: data.messages, status: data.conversation.status, lastInboundAt: data.contact.lastInboundAt });
        if (data.conversation.status !== prevStatus.current) {
          prevStatus.current = data.conversation.status;
          router.refresh();
        }
      } catch {}
    };
    const id = setInterval(tick, 3000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [conversationId, router]);

  // (accolades : scrollIntoView peut renvoyer une promesse dans les navigateurs récents)
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [count]);
  useEffect(() => {
    if (state.ok) {
      form.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  const windowOpen = Boolean(snap.lastInboundAt && Date.now() - new Date(snap.lastInboundAt).getTime() < 24 * 3600 * 1000 - 60_000);
  const closed = snap.status === "CLOSED";

  return (
    <div className="card flex h-[calc(100dvh-13rem)] min-h-[480px] flex-col overflow-hidden">
      <div className="flex-1 space-y-3 overflow-y-auto bg-surface p-4 sm:p-6">
        {snap.messages.map((m) => {
          if (m.sender === "SYSTEM")
            return (
              <p key={m.id} className="mx-auto max-w-md rounded-full bg-surface-2 px-4 py-1.5 text-center text-xs text-muted">
                {m.body} · {time(m.createdAt)}
              </p>
            );
          const out = m.direction === "OUT";
          return (
            <div key={m.id} className={cn("flex", out ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm sm:max-w-[70%]",
                  !out && "rounded-bl-md border border-line bg-white text-ink",
                  m.sender === "AI" && "rounded-br-md bg-brand-50 text-ink ring-1 ring-brand-100",
                  m.sender === "HUMAN" && "rounded-br-md bg-brand-600 text-white",
                  m.status === "failed" && "ring-2 ring-danger",
                )}
              >
                {out && (
                  <p className={cn("mb-1 flex items-center gap-1 text-[11px] font-semibold", m.sender === "HUMAN" ? "text-white/80" : "text-brand-700")}>
                    {m.sender === "AI" ? <Bot className="h-3 w-3" aria-hidden /> : <User className="h-3 w-3" aria-hidden />}
                    {m.sender === "AI" ? "Agent IA" : (m.authorName ?? "Conseiller")}
                  </p>
                )}
                <Media m={m} />
                {m.body && <p className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">{m.body}</p>}
                <p className={cn("mt-1 flex items-center justify-end gap-1.5 text-[11px]", m.sender === "HUMAN" ? "text-white/70" : "text-subtle")}>
                  {m.sender === "AI" && m.latencyMs != null && <span>répondu en {formatDuration(m.latencyMs)} ·</span>}
                  {time(m.createdAt)} {out && <StatusIcon status={m.status} />}
                </p>
                {m.status === "failed" && <p className={cn("mt-1 text-xs", m.sender === "HUMAN" ? "text-white" : "text-danger")}>Non distribué : {m.error || "erreur inconnue"}</p>}
                {m.sender === "AI" && <FlagControl m={m} canSupervise={canSupervise} />}
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      {canReply && (
        <form ref={form} action={formAction} className="border-t border-line bg-white p-3 sm:p-4">
          {state.error && (
            <p role="alert" className="mb-2 flex gap-2 rounded-lg bg-danger/5 p-2.5 text-sm text-danger">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {state.error}
            </p>
          )}
          {closed ? (
            <p className="text-sm text-muted">Conversation terminée. Le prochain message du client ouvrira une nouvelle conversation.</p>
          ) : !windowOpen ? (
            <p className="flex gap-2 text-sm text-[#b54708]">
              <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden /> Plus de 24 h depuis le dernier message du client : WhatsApp n&apos;autorise un message libre qu&apos;après une nouvelle réponse de sa part.
            </p>
          ) : (
            <>
              {snap.status === "ACTIVE" && <p className="mb-2 text-xs text-muted">En envoyant un message, vous prenez la main : l&apos;agent IA est mis en pause pour cette conversation.</p>}
              <div className="flex items-end gap-2">
                <textarea
                  name="body"
                  required
                  rows={2}
                  maxLength={4000}
                  placeholder="Votre réponse au client…"
                  className="field min-h-[52px] flex-1 resize-y"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) form.current?.requestSubmit();
                  }}
                />
                <button disabled={pending} className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-xl bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-60" aria-label="Envoyer">
                  {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-subtle">Ctrl + Entrée pour envoyer · Mise en forme WhatsApp : *gras*, _italique_</p>
            </>
          )}
        </form>
      )}
    </div>
  );
}
