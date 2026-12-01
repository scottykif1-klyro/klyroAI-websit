import Image from "next/image";
import { BarChart3, Bot, Database, Globe, Mail, MessageCircle, Phone, Settings2, Share2, Sparkles, Workflow, Zap } from "lucide-react";
import { SectionHeading } from "@/components/ui/section";
import { WhatsAppIcon, FacebookIcon, LinkedInIcon } from "@/components/ui/icon";

const columns = [
  {
    title: "Capter",
    text: "Chaque demande, quel que soit le canal, arrive au bon endroit.",
    icons: [
      { el: <WhatsAppIcon className="h-5 w-5" />, label: "WhatsApp", bg: "bg-[#25D366]" },
      { el: <Globe className="h-5 w-5" />, label: "Site web", bg: "bg-brand-500" },
      { el: <FacebookIcon className="h-5 w-5" />, label: "Facebook", bg: "bg-[#1877F2]" },
      { el: <LinkedInIcon className="h-5 w-5" />, label: "LinkedIn", bg: "bg-[#0A66C2]" },
      { el: <Mail className="h-5 w-5" />, label: "E-mail", bg: "bg-gold-600" },
      { el: <Phone className="h-5 w-5" />, label: "Téléphone", bg: "bg-indigo-deep" },
    ],
  },
  {
    title: "Automatiser",
    text: "Des agents IA et des workflows qui traitent, répondent et relancent.",
    icons: [
      { el: <Bot className="h-5 w-5" />, label: "Agents IA", bg: "bg-brand-500" },
      { el: <Workflow className="h-5 w-5" />, label: "Workflows", bg: "bg-gold-600" },
      { el: <Zap className="h-5 w-5" />, label: "Déclencheurs", bg: "bg-indigo-deep" },
      { el: <MessageCircle className="h-5 w-5" />, label: "Relances", bg: "bg-brand-700" },
      { el: <Share2 className="h-5 w-5" />, label: "Intégrations", bg: "bg-gold-700" },
    ],
  },
  {
    title: "Piloter",
    text: "Des plateformes et tableaux de bord pour décider avec clarté.",
    icons: [
      { el: <Database className="h-5 w-5" />, label: "CRM", bg: "bg-brand-500" },
      { el: <BarChart3 className="h-5 w-5" />, label: "Tableaux de bord", bg: "bg-gold-600" },
      { el: <Settings2 className="h-5 w-5" />, label: "Logiciels métier", bg: "bg-indigo-deep" },
      { el: <Sparkles className="h-5 w-5" />, label: "Analyse IA", bg: "bg-brand-700" },
    ],
  },
];

/** Section sombre : KlyroIA au centre, reliée par des flux lumineux à trois piliers. */
export function Ecosystem() {
  return (
    <section className="edge-glow relative overflow-hidden bg-night py-24 text-white lg:py-32" aria-labelledby="eco-title">
      <div className="bg-grid-night absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden />
      <div className="orb orb-blue top-1/4 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2" aria-hidden />
      <div className="orb orb-gold right-[8%] bottom-10 h-72 w-72" aria-hidden />
      <div className="container-x relative">
        <SectionHeading night eyebrow="L'écosystème KlyroIA" title={<span id="eco-title">Une seule intelligence qui relie tous vos outils</span>} intro="Vos canaux de communication, vos processus et vos données, connectés et orchestrés par l'intelligence artificielle." />

        {/* Noyau lumineux */}
        <div className="relative mx-auto mt-16 flex justify-center" data-reveal>
          <div className="eco-core relative flex h-28 w-28 items-center justify-center rounded-[2rem] bg-gradient-to-br from-white to-gold-200/10 shadow-[0_0_80px_10px_rgb(3_86_197/0.55)] ring-2 ring-gold-200/60">
            <Image src="/brand/klyroia-mark.png" alt="KlyroIA" width={72} height={72} />
          </div>
        </div>

        {/* Flux animés (bureau) */}
        <svg className="mx-auto hidden h-32 w-full max-w-5xl lg:block" viewBox="0 0 1000 130" fill="none" aria-hidden>
          <defs>
            <linearGradient id="eco-g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffeb97" />
              <stop offset="1" stopColor="#0356c5" stopOpacity="0.5" />
            </linearGradient>
          </defs>
          {["M500 0 C500 70 165 50 165 130", "M500 0 L500 130", "M500 0 C500 70 835 50 835 130"].map((d) => (
            <g key={d}>
              <path d={d} stroke="url(#eco-g)" strokeOpacity="0.35" strokeWidth="2" />
              <path d={d} stroke="#ffeb97" strokeWidth="2.5" strokeLinecap="round" className="eco-flow" />
            </g>
          ))}
        </svg>
        <div className="mx-auto h-10 w-px bg-gradient-to-b from-gold-200 to-transparent lg:hidden" aria-hidden />

        <div className="grid gap-5 lg:grid-cols-3">
          {columns.map((c, i) => (
            <div
              key={c.title}
              className="group relative overflow-hidden rounded-3xl border border-line-night bg-gradient-to-b from-night-2 to-night p-7 transition duration-500 hover:-translate-y-1 hover:border-gold-300/50 hover:shadow-[0_20px_50px_-25px_rgb(217_176_92/0.45)]"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}
            >
              <div className="absolute -top-20 -right-20 h-40 w-40 rounded-full bg-gold-300/20 opacity-0 blur-3xl transition duration-500 group-hover:opacity-100" aria-hidden />
              <h3 className="text-2xl font-bold text-white">{c.title}</h3>
              <p className="mt-2 text-white/60">{c.text}</p>
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {c.icons.map((ic) => (
                  <li key={ic.label} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1.5 pr-3.5 pl-1.5 text-sm text-white/85 backdrop-blur transition hover:bg-white/10">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-white ${ic.bg}`}>{ic.el}</span>
                    {ic.label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
