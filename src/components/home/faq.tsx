import { Plus } from "lucide-react";
import { SectionHeading } from "@/components/ui/section";
import { JsonLd } from "@/lib/seo";
export { HOME_FAQ } from "./faq-data";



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
