import { ArrowRight } from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/icon";
import { getSettings, whatsappLink } from "@/lib/settings";

export async function CtaBand({
  title = "Prêt à faire travailler l'intelligence artificielle pour votre entreprise ?",
  text = "Présentez-nous votre activité et vos objectifs. Nous identifierons ensemble les solutions les plus utiles pour votre organisation.",
}: {
  title?: string;
  text?: string;
}) {
  const settings = await getSettings();
  return (
    <section className="container-x py-20 sm:py-24">
      <div className="relative overflow-hidden rounded-3xl bg-night px-6 py-14 text-center sm:px-12 sm:py-20" data-reveal>
        <div className="bg-grid-night absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden />
        <div className="absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-brand-500/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl leading-tight font-bold text-white sm:text-4xl">{title}</h2>
          <p className="mt-5 text-lg text-white/70">{text}</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <LinkButton href="/contact" size="lg">
              Parlons de votre projet <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </LinkButton>
            <LinkButton href={whatsappLink(settings, "Bonjour KlyroIA, je souhaite échanger sur un projet.")} variant="outline-night" size="lg" external>
              <WhatsAppIcon className="h-5 w-5" /> Écrire sur WhatsApp
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
