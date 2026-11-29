import { Plus } from "lucide-react";
import { SectionHeading } from "@/components/ui/section";
import { JsonLd } from "@/lib/seo";

export const HOME_FAQ = [
  {
    q: "Que fait KlyroIA ?",
    a: "KlyroIA est une entreprise technologique basée à Kinshasa, spécialisée dans l'intelligence artificielle. Nous concevons des agents IA, des systèmes d'automatisation, des sites web, des plateformes et des logiciels sur mesure, et nous proposons de la formation et du conseil en transformation numérique.",
  },
  {
    q: "Qu'est-ce qu'un agent IA pour WhatsApp ?",
    a: "C'est un assistant intelligent connecté à votre numéro WhatsApp professionnel. Il répond aux questions de vos clients, qualifie les demandes, prend des rendez-vous ou des réservations et transmet les dossiers à votre équipe, à toute heure.",
  },
  {
    q: "Quelles tâches de mon entreprise peuvent être automatisées ?",
    a: "Les tâches répétitives sont les meilleures candidates : traitement des demandes clients, relances par e-mail ou WhatsApp, saisie dans un CRM, gestion des commandes, rapports et opérations administratives. Un audit de vos processus permet d'identifier les gains les plus utiles.",
  },
  {
    q: "Travaillez-vous uniquement en République démocratique du Congo ?",
    a: "Non. KlyroIA est basée à Kinshasa et accompagne des entreprises et organisations en RDC, en Afrique et à l'international. La majorité de nos échanges peuvent se faire à distance.",
  },
  {
    q: "Proposez-vous des formations en intelligence artificielle ?",
    a: "Oui. Nous formons les professionnels, entrepreneurs et équipes à l'utilisation des outils IA, à la création d'agents IA, à l'automatisation et à l'IA appliquée au marketing et à la gestion.",
  },
  {
    q: "Comment démarrer un projet avec KlyroIA ?",
    a: "Remplissez le formulaire de contact ou écrivez-nous sur WhatsApp au +243 812 622 804. Nous échangeons sur vos objectifs, analysons vos besoins puis vous proposons une solution adaptée.",
  },
];

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <section className="container-x py-24 lg:py-32" aria-labelledby="faq-title">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
        }}
      />
      <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div>
          <SectionHeading align="left" eyebrow="Questions fréquentes" title={<span id="faq-title">Tout savoir sur l&apos;IA pour votre entreprise</span>} intro="Les réponses aux questions que nous posent le plus souvent les dirigeants et entrepreneurs." />
        </div>
        <div className="divide-y divide-line border-y border-line" data-reveal>
          {items.map((i) => (
            <details key={i.q} className="group py-2 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 font-display text-lg font-semibold text-ink transition hover:text-brand-600">
                <h3 className="text-lg font-semibold">{i.q}</h3>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line transition duration-300 group-open:rotate-45 group-open:border-brand-500 group-open:bg-brand-500 group-open:text-white">
                  <Plus className="h-4 w-4" aria-hidden />
                </span>
              </summary>
              <p className="pr-12 pb-5 leading-relaxed text-muted">{i.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
