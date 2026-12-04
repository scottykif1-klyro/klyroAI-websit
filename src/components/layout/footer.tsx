import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { FacebookIcon, LinkedInIcon, WhatsAppIcon } from "@/components/ui/icon";
import { CookieSettingsButton } from "@/components/consent/cookie-consent";
import { telLink, whatsappLink, type SiteSettings } from "@/lib/settings";

export function Footer({ settings, services }: { settings: SiteSettings; services: { slug: string; title: string }[] }) {
  const year = new Date().getFullYear();
  const cols = [
    {
      title: "Entreprise",
      links: [
        { href: "/a-propos", label: "À propos" },
        { href: "/solutions", label: "Solutions technologiques" },
        { href: "/secteurs", label: "Secteurs d'activité" },
        { href: "/realisations", label: "Réalisations" },
        { href: "/blog", label: "Blog et actualités" },
        { href: "/contact", label: "Contact" },
      ],
    },
    { title: "Services", links: services.map((s) => ({ href: `/services/${s.slug}`, label: s.title })) },
  ];

  return (
    <footer className="edge-glow relative overflow-hidden bg-night text-white/75">
      <div className="orb orb-blue -top-32 -left-24 h-80 w-80" aria-hidden />
      <div className="orb orb-gold -right-24 bottom-0 h-72 w-72" aria-hidden />
      <div className="bg-grid-night absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
      <div className="container-x relative grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12 lg:py-20">
        <div className="sm:col-span-2 lg:col-span-4">
          <Logo variant="light" />
          <p className="mt-5 max-w-sm leading-relaxed">{settings["company.tagline"]}</p>
          <p className="mt-3 max-w-sm text-sm text-white/50">
            Entreprise technologique spécialisée en intelligence artificielle, automatisation et solutions numériques, basée à Kinshasa.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {[
              { href: settings["social.linkedin"], label: "KlyroIA sur LinkedIn", icon: LinkedInIcon },
              { href: settings["social.facebook"], label: "KlyroIA sur Facebook", icon: FacebookIcon },
              { href: whatsappLink(settings), label: "Écrire à KlyroIA sur WhatsApp", icon: WhatsAppIcon },
            ].map(({ href, label, icon: I }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-200/25 text-white/85 transition duration-300 hover:-translate-y-0.5 hover:border-gold-200 hover:bg-gradient-to-br hover:from-brand-500 hover:to-brand-700 hover:text-white"
              >
                <I className="h-4 w-4" />
              </a>
            ))}
          </div>
          <div className="mt-6 space-y-2">
            <p className="text-xs font-semibold tracking-wide text-gold-200/80 uppercase">Nos chaînes WhatsApp</p>
            <div className="flex flex-wrap gap-2">
              {[
                { href: settings["social.whatsappChannel"], label: "Chaîne KlyroIA" },
                { href: settings["social.whatsappChannelFounder"], label: "Chaîne du fondateur" },
              ].map((c) => (
                <a key={c.label} href={c.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line-night px-3.5 py-2 text-sm text-white/80 transition hover:border-[#0e7a3f] hover:bg-[#0e7a3f] hover:text-white">
                  <WhatsAppIcon className="h-4 w-4" /> {c.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {cols.map((col) => (
          <div key={col.title} className={col.title === "Services" ? "lg:col-span-3" : "lg:col-span-2"}>
            <h2 className="text-sm font-semibold tracking-wide text-gold-200 uppercase">{col.title}</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-block transition duration-200 hover:translate-x-0.5 hover:text-gold-200">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="lg:col-span-3">
          <h2 className="text-sm font-semibold tracking-wide text-gold-200 uppercase">Contact</h2>
          <ul className="mt-5 space-y-4 text-[15px]">
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" aria-hidden />
              <a href={`mailto:${settings["company.email"]}`} className="hover:text-white">{settings["company.email"]}</a>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" aria-hidden />
              <a href={telLink(settings)} className="hover:text-white">{settings["company.phone"]}</a>
            </li>
            <li className="flex gap-3">
              <WhatsAppIcon className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <a href={whatsappLink(settings)} target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp : {settings["company.phone"]}</a>
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" aria-hidden />
              <span>{settings["company.address"]}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-line-night">
        <div className="container-x flex flex-col gap-3 py-6 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} KlyroIA. Tous droits réservés.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/confidentialite" className="hover:text-white">Confidentialité</Link>
            <Link href="/conditions-generales" className="hover:text-white">Conditions générales</Link>
            <CookieSettingsButton className="hover:text-white" />
            <Link href="/contact" className="hover:text-white">Nous contacter</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
