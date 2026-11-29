/**
 * Illustrations d'interface originales (HTML/CSS) — représentations génériques
 * des solutions KlyroIA. Elles n'affichent aucune donnée réelle ni statistique.
 */
import { Bot, Check, CalendarCheck, Database, Mail, MessageSquare, Sparkles, UserCheck, Zap } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

function Bubble({ from, children, delay = 0 }: { from: "client" | "agent"; children: React.ReactNode; delay?: number }) {
  return (
    <div
      className={cn("flex", from === "client" ? "justify-end" : "justify-start")}
      style={{ animation: `type-in .5s ease-out ${delay}ms both` }}
    >
      <div
        className={cn(
          "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-snug shadow-sm",
          from === "client" ? "rounded-br-md bg-brand-500 text-white" : "rounded-bl-md border border-line bg-white text-ink",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function ChatMockup({ className }: { className?: string }) {
  return (
    <div className={cn("card overflow-hidden", className)} role="img" aria-label="Illustration : conversation entre un client et un agent IA sur WhatsApp">
      <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-deep text-white">
          <Bot className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Assistant IA</p>
          <p className="flex items-center gap-1.5 text-xs text-success">
            <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-success" /> En ligne
          </p>
        </div>
        <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
      </div>
      <div className="space-y-2.5 bg-surface p-4">
        <Bubble from="client" delay={200}>Bonjour, je voudrais réserver une table pour 4 personnes samedi soir.</Bubble>
        <Bubble from="agent" delay={700}>
          Avec plaisir ! Nous avons de la disponibilité à 19 h 30 ou 21 h. Quelle heure vous conviendrait ?
        </Bubble>
        <Bubble from="client" delay={1200}>19 h 30, parfait.</Bubble>
        <Bubble from="agent" delay={1700}>
          <span className="flex items-start gap-2">
            <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            Réservation confirmée pour samedi à 19 h 30. Un rappel vous sera envoyé la veille.
          </span>
        </Bubble>
      </div>
      <div className="flex items-center gap-2 border-t border-line bg-white px-4 py-3">
        <div className="h-9 flex-1 rounded-full bg-surface" />
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-white">
          <Sparkles className="h-4 w-4" aria-hidden />
        </span>
      </div>
    </div>
  );
}

const flow = [
  { icon: MessageSquare, label: "Nouvelle demande reçue", sub: "WhatsApp, site web, e-mail" },
  { icon: Sparkles, label: "Analyse et qualification IA", sub: "Besoin, urgence, informations clés" },
  { icon: Database, label: "Enregistrement dans le CRM", sub: "Fiche client créée automatiquement" },
  { icon: UserCheck, label: "Transmission à l'équipe", sub: "Le bon interlocuteur est notifié" },
];

export function WorkflowMockup({ className }: { className?: string }) {
  return (
    <div className={cn("card p-5", className)} role="img" aria-label="Illustration : workflow d'automatisation d'une demande client">
      <div className="mb-4 flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Zap className="h-4 w-4 text-brand-500" aria-hidden /> Workflow automatisé
        </p>
        <span className="rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">Actif</span>
      </div>
      <ol className="relative space-y-3">
        <span className="absolute top-5 bottom-5 left-[19px] w-px bg-gradient-to-b from-sky-500 via-brand-500 to-indigo-deep" aria-hidden />
        {flow.map((step, i) => (
          <li key={step.label} className="relative flex items-center gap-3" style={{ animation: `type-in .5s ease-out ${300 + i * 250}ms both` }}>
            <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-100 bg-white text-brand-600 shadow-sm">
              <step.icon className="h-[18px] w-[18px]" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-2">
              <p className="text-[13px] font-semibold">{step.label}</p>
              <p className="truncate text-xs text-muted">{step.sub}</p>
            </div>
            <Check className="h-4 w-4 shrink-0 text-success" aria-hidden />
          </li>
        ))}
      </ol>
    </div>
  );
}

export function DashboardMockup({ className }: { className?: string }) {
  const bars = [38, 52, 46, 64, 58, 72, 68, 84, 78, 90];
  return (
    <div className={cn("card overflow-hidden", className)} role="img" aria-label="Illustration : tableau de bord d'une plateforme de gestion">
      <div className="flex items-center gap-1.5 border-b border-line bg-surface px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        <span className="ml-3 h-5 flex-1 rounded-md bg-white" />
      </div>
      <div className="grid grid-cols-[72px_1fr] sm:grid-cols-[120px_1fr]">
        <div className="space-y-2 border-r border-line p-3">
          {["Tableau de bord", "Clients", "Commandes", "Agents IA", "Rapports"].map((l, i) => (
            <div key={l} className={cn("truncate rounded-lg px-2 py-1.5 text-[11px] font-medium", i === 0 ? "bg-brand-50 text-brand-700" : "text-muted")}>
              {l}
            </div>
          ))}
        </div>
        <div className="space-y-3 p-4">
          <div className="grid grid-cols-3 gap-2">
            {["Demandes", "Commandes", "Rendez-vous"].map((l) => (
              <div key={l} className="rounded-xl border border-line p-2.5">
                <p className="truncate text-[10px] text-muted">{l}</p>
                <div className="mt-2 h-2.5 w-3/4 rounded bg-ink/80" />
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-line p-3">
            <div className="flex h-24 items-end gap-1.5">
              {bars.map((h, i) => (
                <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-brand-500 to-sky-400" style={{ height: `${h}%`, opacity: 0.55 + i * 0.045 }} />
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-2 rounded-lg bg-surface px-2.5 py-2">
                <span className="h-5 w-5 rounded-full bg-brand-100" />
                <span className="h-2 flex-1 rounded bg-line-strong" />
                <span className="h-2 w-10 rounded bg-success/40" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-sky-400/20 via-brand-500/15 to-indigo-deep/20 blur-2xl" aria-hidden />
      <ChatMockup className="relative w-[88%] sm:w-[78%]" />
      <WorkflowMockup className="relative mt-[-3.5rem] ml-auto w-[86%] animate-float sm:mt-[-6rem] sm:w-[70%]" />
      <div className="absolute top-8 -right-2 hidden items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-semibold shadow-card sm:flex">
        <Mail className="h-4 w-4 text-brand-500" aria-hidden /> Relance automatique envoyée
      </div>
    </div>
  );
}
