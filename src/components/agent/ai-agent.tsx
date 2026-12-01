"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Square, X, Sparkles, RotateCcw } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icon";
import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/client";

type Msg = { role: "user" | "assistant"; content: string };

const STORAGE_KEY = "klyroia_agent_v1";
const WELCOME =
  "Bonjour et bienvenue chez **KlyroIA** ! Je suis l'assistant de l'entreprise. Posez-moi vos questions sur nos agents IA, l'automatisation, nos sites et logiciels, nos formations ou la manière de démarrer un projet.";
const SUGGESTIONS = [
  "Quels services proposez-vous ?",
  "Je veux un agent IA pour WhatsApp",
  "Proposez-vous des formations en IA ?",
  "Comment démarrer un projet avec vous ?",
];

function load(): Msg[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Msg[]) : [];
    return Array.isArray(parsed) ? parsed.slice(-30) : [];
  } catch {
    return [];
  }
}
function save(msgs: Msg[]) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(msgs.slice(-30)));
  } catch {
    /* stockage indisponible : la conversation reste en mémoire */
  }
}

export function AiAgent({ whatsappNumber }: { whatsappNumber: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const { locale, t } = useI18n();
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const waLink = (text: string) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;

  useEffect(() => {
    setMessages(load());
    let seen = false;
    try {
      seen = sessionStorage.getItem("klyroia_agent_teaser") === "1";
    } catch {
      /* stockage indisponible */
    }
    const t = seen
      ? undefined
      : setTimeout(() => {
          setTeaser(true);
          try {
            sessionStorage.setItem("klyroia_agent_teaser", "1");
          } catch {
            /* stockage indisponible */
          }
        }, 4000);
    const openEvt = () => setOpen(true);
    window.addEventListener("klyroia:open-agent", openEvt);
    return () => {
      if (t) clearTimeout(t);
      window.removeEventListener("klyroia:open-agent", openEvt);
    };
  }, []);

  useEffect(() => {
    if (!teaser) return;
    const t = setTimeout(() => setTeaser(false), 10000);
    return () => clearTimeout(t);
  }, [teaser]);

  useEffect(() => {
    if (!open) return;
    setTeaser(false);
    setTimeout(() => inputRef.current?.focus(), 150);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim().slice(0, 2000);
      if (!content || busy) return;
      const history: Msg[] = [...messages, { role: "user", content }];
      setMessages([...history, { role: "assistant", content: "" }]);
      setInput("");
      setBusy(true);
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      let answer = "";
      try {
        const res = await fetch("/api/agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // La langue active du site accompagne chaque question : l'assistant y répond.
          body: JSON.stringify({ messages: history.filter((m) => m.content).slice(-16), locale }),
          signal: ctrl.signal,
        });
        if (!res.body) throw new Error("no body");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          answer += decoder.decode(value, { stream: true });
          setMessages([...history, { role: "assistant", content: answer }]);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError" && !answer) {
          answer = t("La connexion a été interrompue. Réessayez dans un instant, ou écrivez-nous directement sur WhatsApp.");
        }
      } finally {
        const final: Msg[] = [...history, { role: "assistant", content: answer || "…" }];
        setMessages(final);
        save(final);
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, messages, locale, t],
  );

  const reset = () => {
    abortRef.current?.abort();
    setMessages([]);
    save([]);
  };

  return (
    <>
      {/* Bouton flottant */}
      <div className="fixed right-4 bottom-4 z-40 flex items-end gap-3 sm:right-6 sm:bottom-6">
        {teaser && !open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="animate-[consent-in_.4s_ease-out] hidden max-w-[240px] rounded-2xl rounded-br-sm bg-white px-4 py-3 text-left text-sm text-ink shadow-lift ring-1 ring-line sm:block"
          >
            <span className="font-semibold">Une question sur l&apos;IA ?</span>
            <span className="mt-0.5 block text-muted">Notre assistant vous répond tout de suite.</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Fermer l'assistant KlyroIA" : "Discuter avec l'assistant IA de KlyroIA"}
          aria-expanded={open}
          aria-controls="klyroia-agent"
          className="group relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-deep text-white shadow-[0_14px_34px_-10px_rgb(3_86_197/0.8)] ring-2 ring-gold-200/70 transition duration-300 hover:scale-105 hover:ring-gold-200"
        >
          {!open && <span className="absolute inset-0 animate-ping rounded-full bg-gold-300/30 [animation-duration:2.4s]" aria-hidden />}
          {open ? (
            <X className="h-6 w-6" />
          ) : (
            <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white">
              <Image src="/brand/klyroia-mark.png" alt="" width={28} height={28} />
            </span>
          )}
          {!open && <span className="absolute top-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-success" aria-hidden />}
        </button>
      </div>

      {/* Fenêtre de discussion */}
      <section
        id="klyroia-agent"
        role="dialog"
        aria-label="Assistant IA KlyroIA"
        className={cn(
          "fixed z-50 flex flex-col overflow-hidden bg-white shadow-2xl transition duration-300 ease-out",
          "inset-0 sm:inset-auto sm:right-6 sm:bottom-26 sm:h-[min(640px,calc(100dvh-8rem))] sm:w-[400px] sm:rounded-3xl sm:ring-1 sm:ring-line",
          open ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible translate-y-4 opacity-0",
        )}
      >
        <header className="edge-glow relative flex items-center gap-3 overflow-hidden bg-gradient-to-r from-night via-night-2 to-brand-900 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4 text-white after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-gradient-to-r after:from-transparent after:via-gold-200/70 after:to-transparent">
          <div className="bg-grid-night absolute inset-0 opacity-60" aria-hidden />
          <div className="absolute -top-10 right-0 h-28 w-28 rounded-full bg-gold-300/30 blur-2xl" aria-hidden />
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white ring-2 ring-gold-200/60">
            <Image src="/brand/klyroia-mark.png" alt="" width={30} height={30} />
          </span>
          <div className="relative min-w-0 flex-1">
            <p className="font-display font-bold">Assistant KlyroIA</p>
            <p className="flex items-center gap-1.5 text-xs text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-success" /> En ligne · Intelligence artificielle
            </p>
          </div>
          <button type="button" onClick={reset} className="relative rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label="Nouvelle conversation" title="Nouvelle conversation">
            <RotateCcw className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setOpen(false)} className="relative rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label="Fermer">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto bg-surface px-4 py-5" aria-live="polite">
          <Bubble role="assistant" content={t(WELCOME)} />
          {messages.length === 0 && (
            <div className="flex flex-wrap gap-2 pl-10">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => send(t(s))} className="rounded-full border border-gold-300 bg-white px-3 py-1.5 text-left text-[13px] font-medium text-gold-800 transition duration-200 hover:-translate-y-0.5 hover:border-gold-400 hover:bg-gold-50">
                  {t(s)}
                </button>
              ))}
            </div>
          )}
          {messages.map((m, i) => {
            const last = i === messages.length - 1;
            const streaming = busy && last && m.role === "assistant";
            return (
              <div key={i} className="space-y-2">
                <Bubble role={m.role} content={m.content} typing={streaming && !m.content} />
                {m.role === "assistant" && m.content && !streaming && (
                  <a
                    href={waLink(t("Bonjour KlyroIA, je viens de discuter avec votre assistant sur le site et je souhaite parler à un conseiller."))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-10 inline-flex items-center gap-2 rounded-full bg-[#0e7a3f] px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#0b6534]"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Discuter avec un conseiller sur WhatsApp
                  </a>
                )}
              </div>
            );
          })}
        </div>

        <form
          className="border-t border-line bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <div className="flex items-end gap-2 rounded-2xl border border-line-strong bg-white p-1.5 pl-3.5 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100">
            <label htmlFor="agent-input" className="sr-only">Votre message</label>
            <textarea
              id="agent-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder="Écrivez votre question…"
              className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[15px] outline-none placeholder:text-subtle"
            />
            {busy ? (
              <button type="button" onClick={() => abortRef.current?.abort()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-white" aria-label="Arrêter la réponse">
                <Square className="h-4 w-4" />
              </button>
            ) : (
              <button type="submit" disabled={!input.trim()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white transition hover:scale-105 disabled:opacity-40" aria-label="Envoyer">
                <ArrowUp className="h-5 w-5" />
              </button>
            )}
          </div>
          <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-subtle">
            <Sparkles className="h-3 w-3" aria-hidden /> Réponses générées par IA, à confirmer avec notre équipe.
          </p>
        </form>
      </section>
    </>
  );
}

function Bubble({ role, content, typing }: { role: "user" | "assistant"; content: string; typing?: boolean }) {
  if (role === "user") {
    return (
      <div className="flex justify-end">
        <div translate="no" className="max-w-[85%] animate-[consent-in_.35s_ease-out] rounded-2xl rounded-br-md bg-gradient-to-br from-brand-500 to-brand-700 px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap text-white">{content}</div>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-line">
        <Image src="/brand/klyroia-mark.png" alt="" width={20} height={20} />
      </span>
      <div className="agent-md max-w-[85%] animate-[consent-in_.35s_ease-out] rounded-2xl rounded-tl-md bg-white px-4 py-2.5 text-[15px] leading-relaxed text-ink shadow-sm ring-1 ring-line">
        {typing ? (
          <span className="flex gap-1 py-1.5" aria-label="L'assistant écrit">
            {[0, 1, 2].map((i) => <span key={i} className="typing-dot h-2 w-2 rounded-full bg-subtle" style={{ animationDelay: `${i * 150}ms` }} />)}
          </span>
        ) : (
          // Contenu déjà dans la langue du visiteur : jamais retraduit par l'interface.
          <div translate="no" dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }} />
        )}
      </div>
    </div>
  );
}
