/**
 * Vitrines de fonctionnalités : maquettes d'interface originales et détaillées
 * (illustrations génériques, aucune donnée réelle ni statistique).
 */
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight, BarChart3, Bell, Bot, CalendarCheck, CheckCheck, ChevronLeft, CircleDot, Database, FileText, Filter, Globe, LayoutDashboard,
  Mail, MessageSquare, MoreVertical, Phone, Search, Send, Settings, Sparkles, Target, UserCheck, Users, Video, Zap,
} from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { Icon, WhatsAppIcon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

type Chip = { icon: string; label: string };

export function Showcase({
  eyebrow,
  title,
  text,
  chips,
  href,
  cta,
  tone = "blue",
  children,
}: {
  eyebrow: string;
  title: string;
  text: string;
  chips: Chip[];
  href: string;
  cta: string;
  tone?: "blue" | "lavender" | "sky";
  children: ReactNode;
}) {
  const panel = {
    blue: "from-brand-900/70 via-night-2 to-gold-900/50",
    lavender: "from-gold-900/60 via-night-2 to-brand-900/60",
    sky: "from-brand-800/60 via-night-2 to-gold-800/40",
  }[tone];
  return (
    <section className="container-x py-20 lg:py-28">
      <div className="mx-auto max-w-3xl text-center" data-reveal>
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="mt-4 text-3xl leading-tight font-bold sm:text-[2.6rem]">{title}</h2>
        <p className="mt-5 text-lg leading-relaxed text-muted">{text}</p>
      </div>
      <div className={cn("showcase relative mx-auto mt-12 max-w-5xl overflow-hidden rounded-[2rem] border border-gold-200/10 bg-gradient-to-br p-5 sm:p-10 lg:p-14", panel)} data-reveal>
        <div className="bg-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden />
        <div className="relative">{children}</div>
      </div>
      <ul className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-2.5" data-reveal>
        {chips.map((c) => (
          <li key={c.label} className="flex items-center gap-2 rounded-full border border-line bg-panel px-3.5 py-2 text-sm font-medium text-ink-soft shadow-[0_1px_2px_rgb(2_6_14/0.05)] transition duration-300 hover:-translate-y-0.5 hover:border-gold-400 hover:text-gold-200 hover:shadow-gold">
            <Icon name={c.icon} className="h-4 w-4 text-gold-300" />
            {c.label}
          </li>
        ))}
      </ul>
      <div className="mt-9 flex justify-center" data-reveal>
        <Link href={href} className={buttonClass("primary", "md")}>
          {cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

function FloatCard({ className, delay = 0, children }: { className?: string; delay?: number; children: ReactNode }) {
  return (
    <div className={cn("float-in absolute rounded-2xl border border-white/80 bg-white/95 p-3.5 shadow-lift backdrop-blur", className)} style={{ ["--fd" as string]: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ───────────────── Agents IA : téléphone + cartes flottantes ───────────────── */

function Msg({ me, children, t, delay }: { me?: boolean; children: ReactNode; t: string; delay: number }) {
  return (
    <div className={cn("float-in flex", me ? "justify-end" : "justify-start")} style={{ ["--fd" as string]: `${delay}ms` }}>
      <div className={cn("max-w-[84%] rounded-xl px-2.5 py-1.5 text-[11px] leading-snug shadow-sm", me ? "rounded-tr-sm bg-[#d9fdd3] text-ink" : "rounded-tl-sm bg-white text-ink")}>
        {children}
        <span className="mt-0.5 flex items-center justify-end gap-0.5 text-[9px] text-subtle">
          {t} {me && <CheckCheck className="h-3 w-3 text-sky-500" aria-hidden />}
        </span>
      </div>
    </div>
  );
}

export function AgentShowcaseVisual() {
  return (
    <div role="img" aria-label="Illustration : un agent IA répond à un client sur WhatsApp, qualifie sa demande et planifie un rendez-vous" className="theme-light relative mx-auto flex min-h-[460px] max-w-3xl items-center justify-center sm:min-h-[520px]">
      {/* Téléphone */}
      <div className="relative z-10 w-[250px] rounded-[2.4rem] bg-night p-2.5 shadow-[0_30px_60px_-20px_rgb(10_18_48/0.5)] sm:w-[270px]">
        <div className="absolute top-3 left-1/2 z-20 h-5 w-20 -translate-x-1/2 rounded-full bg-night" />
        <div className="overflow-hidden rounded-[1.9rem] bg-[#efeae2]">
          <div className="flex items-center gap-2 bg-[#075e54] px-3 pt-8 pb-2.5 text-white">
            <ChevronLeft className="h-4 w-4" aria-hidden />
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-brand-600"><Bot className="h-4 w-4" aria-hidden /></span>
            <div className="flex-1 leading-tight">
              <p className="text-[12px] font-semibold">Assistant de votre entreprise</p>
              <p className="text-[10px] text-white/70">en ligne</p>
            </div>
            <Video className="h-4 w-4" aria-hidden />
            <Phone className="h-3.5 w-3.5" aria-hidden />
          </div>
          <div className="space-y-2 px-2.5 py-3">
            <Msg me t="09:12" delay={200}>Bonjour, je souhaite automatiser les réponses à mes clients.</Msg>
            <Msg t="09:12" delay={600}>Bonjour ! Avec plaisir. Quel est votre secteur d&apos;activité ?</Msg>
            <Msg me t="09:13" delay={1000}>Un hôtel à Kinshasa.</Msg>
            <Msg t="09:13" delay={1400}>Parfait. Je vous propose un échange avec un conseiller jeudi à 10 h. Cela vous convient ?</Msg>
            <Msg me t="09:14" delay={1800}>Oui, merci !</Msg>
            <div className="float-in flex justify-start" style={{ ["--fd" as string]: "2200ms" }}>
              <div className="flex gap-1 rounded-xl rounded-tl-sm bg-white px-3 py-2.5 shadow-sm">
                {[0, 1, 2].map((i) => <span key={i} className="typing-dot h-1.5 w-1.5 rounded-full bg-subtle" style={{ animationDelay: `${i * 150}ms` }} />)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-[#f0f2f5] px-2.5 py-2">
            <div className="h-7 flex-1 rounded-full bg-white" />
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#00a884] text-white"><Send className="h-3.5 w-3.5" aria-hidden /></span>
          </div>
        </div>
      </div>

      {/* Cartes flottantes */}
      <FloatCard className="top-6 left-0 hidden w-56 sm:block" delay={900}>
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-600"><Target className="h-3.5 w-3.5" aria-hidden /> Prospect qualifié</p>
        <p className="mt-1.5 text-sm font-semibold">Hôtellerie · Kinshasa</p>
        <div className="mt-2 flex flex-wrap gap-1">
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">Agent WhatsApp</span>
          <span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">Intérêt élevé</span>
        </div>
      </FloatCard>
      <FloatCard className="right-0 bottom-16 hidden w-60 sm:block" delay={1700}>
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success"><CalendarCheck className="h-5 w-5" aria-hidden /></span>
          <div>
            <p className="text-[11px] font-semibold text-muted">Rendez-vous planifié</p>
            <p className="text-sm font-semibold">Jeudi · 10 h 00</p>
            <p className="text-[11px] text-muted">Invitation envoyée au client</p>
          </div>
        </div>
      </FloatCard>
      <FloatCard className="top-12 right-0 hidden w-[200px] lg:block" delay={500}>
        <div className="flex items-center gap-1.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#25D366] text-white"><WhatsAppIcon className="h-4 w-4" /></span>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-500 text-white"><Globe className="h-4 w-4" aria-hidden /></span>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gold-600 text-white"><Mail className="h-4 w-4" aria-hidden /></span>
        </div>
        <p className="mt-2 text-[12px] font-semibold text-ink">Disponible 24 h/24, sur tous vos canaux</p>
      </FloatCard>
      <FloatCard className="bottom-6 left-0 hidden lg:block" delay={2300}>
        <p className="flex items-center gap-2 text-[12px] font-semibold"><Sparkles className="h-4 w-4 text-brand-500" aria-hidden /> Résumé envoyé à votre équipe</p>
      </FloatCard>
    </div>
  );
}

/* ───────────────── Automatisation : canevas de workflow ───────────────── */

function Node({ icon, title, sub, tone = "white", className, delay }: { icon: ReactNode; title: string; sub: string; tone?: "white" | "brand"; className?: string; delay: number }) {
  return (
    <div className={cn("float-in w-[150px] rounded-2xl border p-3 shadow-card sm:w-[180px]", tone === "brand" ? "border-brand-400 bg-gradient-to-br from-brand-500 to-indigo-deep text-white" : "border-line bg-white", className)} style={{ ["--fd" as string]: `${delay}ms` }}>
      <div className="flex items-center gap-2">
        <span className={cn("flex h-7 w-7 items-center justify-center rounded-lg", tone === "brand" ? "bg-white/15" : "bg-brand-50 text-brand-600")}>{icon}</span>
        <span className={cn("text-[10px] font-semibold tracking-wide uppercase", tone === "brand" ? "text-white/70" : "text-subtle")}>{sub}</span>
      </div>
      <p className="mt-2 text-[12px] leading-snug font-semibold">{title}</p>
    </div>
  );
}

export function WorkflowShowcaseVisual() {
  return (
    <div role="img" aria-label="Illustration : workflow automatisé qui reçoit une demande, l'analyse par IA puis met à jour le CRM, envoie une confirmation et notifie l'équipe" className="theme-light relative mx-auto max-w-4xl">
      <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_1.4fr_1fr]">
        <svg className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" viewBox="0 0 1000 300" preserveAspectRatio="none" fill="none" aria-hidden>
          {["M294 150 L398 150", "M602 150 C655 150 650 45 705 45", "M602 150 L705 150", "M602 150 C655 150 650 255 705 255"].map((d) => (
            <g key={d}>
              <path d={d} stroke="#a6c5f3" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <path d={d} stroke="#b88a3e" strokeWidth="2.5" className="wf-flow" vectorEffect="non-scaling-stroke" />
            </g>
          ))}
        </svg>
        <div className="flex justify-center lg:justify-end">
          <Node icon={<MessageSquare className="h-4 w-4" aria-hidden />} sub="Déclencheur" title="Nouvelle demande reçue sur WhatsApp" delay={100} />
        </div>
        <div className="relative flex justify-center">
          <div className="relative">
            <div className="absolute -inset-6 rounded-full bg-brand-500/20 blur-2xl" aria-hidden />
            <Node tone="brand" icon={<Sparkles className="h-4 w-4" aria-hidden />} sub="Agent IA" title="Analyse, classe et rédige la réponse" delay={500} className="relative" />
          </div>
        </div>
        <div className="flex flex-col items-center gap-3 lg:items-start">
          <Node icon={<Database className="h-4 w-4" aria-hidden />} sub="CRM" title="Fiche client créée et enrichie" delay={900} />
          <Node icon={<Mail className="h-4 w-4" aria-hidden />} sub="E-mail" title="Confirmation envoyée au client" delay={1100} />
          <Node icon={<Bell className="h-4 w-4" aria-hidden />} sub="Équipe" title="Commercial notifié en temps réel" delay={1300} />
        </div>
      </div>
      <div className="float-in mx-auto mt-8 max-w-xl rounded-2xl border border-line bg-white p-4 shadow-card" style={{ ["--fd" as string]: "1600ms" }}>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold"><Zap className="h-4 w-4 text-brand-500" aria-hidden /> Journal d&apos;exécution</p>
          <span className="flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold text-success"><CircleDot className="h-3 w-3 animate-pulse-soft" aria-hidden /> En cours</span>
        </div>
        <ul className="mt-3 space-y-1.5 text-[12px]">
          {["Demande reçue et horodatée", "Intention détectée : demande de devis", "Fiche client mise à jour", "Relance programmée dans 2 jours"].map((l, i) => (
            <li key={l} className="float-in flex items-center gap-2 rounded-lg bg-surface px-3 py-2" style={{ ["--fd" as string]: `${1800 + i * 200}ms` }}>
              <CheckCheck className="h-3.5 w-3.5 text-success" aria-hidden /> {l}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ───────────────── Plateformes : navigateur + mobile ───────────────── */

export function PlatformShowcaseVisual() {
  const bars = [30, 45, 38, 56, 50, 68, 62, 78, 72, 88, 82, 94];
  return (
    <div role="img" aria-label="Illustration : plateforme de gestion sur ordinateur et application mobile" className="theme-light relative mx-auto max-w-4xl pb-6 sm:pb-10">
      <div className="float-in overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_60px_-25px_rgb(10_18_48/0.35)]" style={{ ["--fd" as string]: "100ms" }}>
        <div className="flex items-center gap-1.5 border-b border-line bg-surface px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          <span className="mx-auto flex h-6 w-1/2 items-center justify-center gap-1.5 rounded-md bg-white text-[10px] text-subtle"><Globe className="h-3 w-3" aria-hidden /> app.votre-entreprise.com</span>
        </div>
        <div className="grid grid-cols-[52px_1fr] sm:grid-cols-[170px_1fr]">
          <aside className="space-y-1 border-r border-line bg-night p-2 text-white/70 sm:p-3">
            {[[LayoutDashboard, "Tableau de bord"], [Users, "Clients"], [FileText, "Commandes"], [Bot, "Agents IA"], [BarChart3, "Rapports"], [Settings, "Paramètres"]].map(([I, l], i) => {
              const Ico = I as typeof Users;
              return (
                <div key={l as string} className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px]", i === 0 && "bg-brand-500 text-white")}>
                  <Ico className="h-3.5 w-3.5 shrink-0" aria-hidden /> <span className="hidden sm:inline">{l as string}</span>
                </div>
              );
            })}
          </aside>
          <div className="space-y-3 p-3 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">Vue d&apos;ensemble</p>
              <div className="flex gap-1.5">
                <span className="flex h-7 items-center gap-1 rounded-lg border border-line px-2 text-[10px] text-muted"><Search className="h-3 w-3" aria-hidden /> Rechercher</span>
                <span className="hidden h-7 items-center gap-1 rounded-lg border border-line px-2 text-[10px] text-muted sm:flex"><Filter className="h-3 w-3" aria-hidden /> Filtres</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[["Demandes", "bg-brand-500"], ["Commandes", "bg-sky-500"], ["Rendez-vous", "bg-indigo-deep"]].map(([l, c]) => (
                <div key={l} className="rounded-xl border border-line p-2.5">
                  <p className="flex items-center gap-1.5 text-[10px] text-muted"><span className={cn("h-1.5 w-1.5 rounded-full", c)} />{l}</p>
                  <div className="mt-2 h-3 w-2/3 rounded bg-ink/85" />
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-surface-2"><div className={cn("grow-bar h-1.5 rounded-full", c)} /></div>
                </div>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr]">
              <div className="rounded-xl border border-line p-3">
                <p className="text-[11px] font-semibold">Activité</p>
                <div className="mt-2 flex h-24 items-end gap-1">
                  {bars.map((h, i) => <div key={i} className="bar-rise flex-1 rounded-t bg-gradient-to-t from-brand-500 to-sky-400" style={{ height: `${h}%`, ["--fd" as string]: `${300 + i * 60}ms` }} />)}
                </div>
              </div>
              <div className="hidden rounded-xl border border-line p-3 sm:block">
                <p className="text-[11px] font-semibold">Répartition</p>
                <div className="mx-auto mt-2 h-20 w-20 rounded-full bg-[conic-gradient(var(--color-brand-500)_0_45%,var(--color-sky-400)_45%_75%,var(--color-indigo-deep)_75%_100%)] p-3">
                  <div className="h-full w-full rounded-full bg-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Mobile */}
      <div className="float-in absolute -right-2 -bottom-2 hidden w-[160px] rounded-[1.8rem] bg-night p-2 shadow-[0_25px_50px_-15px_rgb(10_18_48/0.5)] sm:block lg:-right-8" style={{ ["--fd" as string]: "700ms" }}>
        <div className="overflow-hidden rounded-[1.4rem] bg-white">
          <div className="flex items-center justify-between bg-brand-500 px-3 pt-5 pb-2 text-white">
            <p className="text-[11px] font-semibold">Clients</p>
            <MoreVertical className="h-3.5 w-3.5" aria-hidden />
          </div>
          <ul className="divide-y divide-line">
            {["bg-brand-100", "bg-sky-400/30", "bg-indigo-deep/20", "bg-success/20"].map((c, i) => (
              <li key={i} className="flex items-center gap-2 px-2.5 py-2">
                <span className={cn("h-6 w-6 shrink-0 rounded-full", c)} />
                <span className="flex-1 space-y-1"><span className="block h-1.5 w-3/4 rounded bg-ink/70" /><span className="block h-1.5 w-1/2 rounded bg-line-strong" /></span>
                <UserCheck className="h-3 w-3 text-success" aria-hidden />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
