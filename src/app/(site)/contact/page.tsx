import type { Metadata } from "next";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/ui/section";
import { FacebookIcon, LinkedInIcon, WhatsAppIcon } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/button";
import { getServices } from "@/lib/queries";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import { pageMetadata } from "@/lib/seo";
import { localizeMetadata } from "@/lib/i18n-metadata";
import { ContactForm } from "./contact-form";

export async function generateMetadata(): Promise<Metadata> {
  return localizeMetadata(pageMetadata({
  title: "Contact — Parlons de votre projet",
  description: "Contactez KlyroIA à Kinshasa : formulaire, e-mail support@klyroia.com, téléphone et WhatsApp +243 812 622 804.",
  path: "/contact",
  }));
}

type Props = { searchParams: Promise<{ service?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const [{ service }, settings, services] = await Promise.all([searchParams, getSettings(), getServices()]);
  const options = [...services.map((s) => s.title), "Démonstration d'un produit KlyroIA", "Partenariat", "Autre demande"];
  const defaultService = service?.slice(0, 160);

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={<>Parlons de <span className="text-gradient">votre projet</span></>}
        intro="Décrivez-nous vos besoins : notre équipe vous recontacte pour échanger sur les solutions les plus adaptées à votre organisation."
      />
      <section className="container-x grid gap-10 py-16 lg:grid-cols-[1.5fr_1fr] lg:gap-14 lg:py-20">
        <div data-reveal>
          <ContactForm services={options} defaultService={defaultService} />
        </div>
        <aside className="space-y-6" data-reveal style={{ ["--reveal-delay" as string]: "100ms" }}>
          <div className="rounded-2xl bg-night p-7 text-white/80">
            <h2 className="text-xl font-bold text-white">Coordonnées officielles</h2>
            <ul className="mt-6 space-y-5">
              <li className="flex gap-4">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" aria-hidden />
                <div><p className="text-sm text-white/50">E-mail</p><a href={`mailto:${settings["company.email"]}`} className="font-medium text-white hover:underline">{settings["company.email"]}</a></div>
              </li>
              <li className="flex gap-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" aria-hidden />
                <div><p className="text-sm text-white/50">Téléphone</p><a href={telLink(settings)} className="font-medium text-white hover:underline">{settings["company.phone"]}</a></div>
              </li>
              <li className="flex gap-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" aria-hidden />
                <div><p className="text-sm text-white/50">Localisation</p><p className="font-medium text-white">{settings["company.address"]}</p></div>
              </li>
              <li className="flex gap-4">
                <Globe className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" aria-hidden />
                <div><p className="text-sm text-white/50">Zone d&apos;intervention</p><p className="font-medium text-white">En RDC, en Afrique et à l&apos;international</p></div>
              </li>
            </ul>
            <LinkButton href={whatsappLink(settings, "Bonjour KlyroIA, je souhaite échanger sur un projet.")} external className="mt-8 w-full bg-none! bg-[#0e7a3f]! text-white shadow-none hover:bg-[#0b6534]!">
              <WhatsAppIcon className="h-5 w-5" /> Discuter sur WhatsApp
            </LinkButton>
          </div>
          <div className="card p-7">
            <h2 className="text-lg font-bold">Suivez KlyroIA</h2>
            <div className="mt-5 flex flex-col gap-3">
              <a href={settings["social.linkedin"]} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-line p-3.5 font-medium transition hover:border-brand-300 hover:bg-surface">
                <LinkedInIcon className="h-5 w-5 text-[#0A66C2]" /> LinkedIn
              </a>
              <a href={settings["social.facebook"]} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-line p-3.5 font-medium transition hover:border-brand-300 hover:bg-surface">
                <FacebookIcon className="h-5 w-5 text-[#1877F2]" /> Facebook
              </a>
              <a href={settings["social.whatsappChannel"]} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-line p-3.5 font-medium transition hover:border-brand-300 hover:bg-surface">
                <WhatsAppIcon className="h-5 w-5 text-[#25D366]" /> Chaîne WhatsApp KlyroIA
              </a>
              <a href={settings["social.whatsappChannelFounder"]} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-line p-3.5 font-medium transition hover:border-brand-300 hover:bg-surface">
                <WhatsAppIcon className="h-5 w-5 text-[#25D366]" /> Chaîne WhatsApp du fondateur
              </a>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
