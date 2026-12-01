import type { Metadata } from "next";
import { BrainCircuit, Layers, Rocket } from "lucide-react";
import { EmptyState, PageHero, SectionHeading } from "@/components/ui/section";
import { ProductCard } from "@/components/cards";
import { CtaBand } from "@/components/cta-band";
import { getProducts } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { localizeMetadata } from "@/lib/i18n-metadata";

export async function generateMetadata(): Promise<Metadata> {
  return localizeMetadata(pageMetadata({
  title: "Nos solutions technologiques — Produits et plateformes KlyroIA",
  description: "Découvrez les produits, logiciels, applications et plateformes basés sur l'intelligence artificielle développés par KlyroIA.",
  path: "/solutions",
  }));
}

export default async function SolutionsPage() {
  const products = await getProducts();
  return (
    <>
      <PageHero
        eyebrow="Nos solutions technologiques"
        title={<>Des produits conçus pour <span className="text-gradient">l&apos;entreprise intelligente</span></>}
        intro="Au-delà de nos prestations sur mesure, KlyroIA conçoit et développe ses propres logiciels, applications et plateformes basés sur l'intelligence artificielle."
      />
      <section className="container-x py-20 lg:py-24">
        {products.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <EmptyState icon={<Rocket className="h-7 w-7" aria-hidden />} title="Nos premiers produits arrivent bientôt">
            <p>
              Nos solutions technologiques propriétaires sont en préparation. Chacune sera présentée ici lors de sa publication officielle, avec ses
              fonctionnalités, ses captures d&apos;écran et la possibilité de demander une démonstration.
            </p>
          </EmptyState>
        )}
      </section>
      <section className="bg-surface py-20 lg:py-24">
        <div className="container-x">
          <SectionHeading align="left" eyebrow="Notre démarche produit" title="Comment nous concevons nos solutions" />
          <ol className="mt-12 grid gap-x-12 md:grid-cols-3">
            {[
              { t: "L'IA là où elle est utile", d: "Nous intégrons l'intelligence artificielle aux étapes où elle fait réellement gagner du temps ou de la qualité." },
              { t: "Une architecture évolutive", d: "Nos produits reposent sur des fondations modernes, sécurisées et pensées pour évoluer avec leurs utilisateurs." },
              { t: "Conçus avec le terrain", d: "Chaque solution s'appuie sur les besoins concrets observés auprès des entreprises que nous accompagnons." },
            ].map((c, i) => (
              <li key={c.t} className="border-t border-ink/15 pt-6 pb-8 transition-colors duration-500 hover:border-ink" data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
                <span className="font-serif text-3xl text-brand-500 italic">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-xl">{c.t}</h3>
                <p className="mt-2 leading-relaxed text-muted">{c.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <CtaBand title="Besoin d'une solution sur mesure dès aujourd'hui ?" />
    </>
  );
}
