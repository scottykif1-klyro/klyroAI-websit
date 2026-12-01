import type { Metadata } from "next";
import { FolderOpen } from "lucide-react";
import { EmptyState, PageHero } from "@/components/ui/section";
import { ProjectCard } from "@/components/cards";
import { CtaBand } from "@/components/cta-band";
import { getProjects } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { localizeMetadata } from "@/lib/i18n-metadata";

export async function generateMetadata(): Promise<Metadata> {
  return localizeMetadata(pageMetadata({
  title: "Réalisations — Projets livrés par KlyroIA",
  description: "Découvrez les projets réalisés par KlyroIA : agents IA, automatisation, plateformes web et solutions numériques pour nos clients.",
  path: "/realisations",
  }));
}

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <PageHero
        eyebrow="Réalisations"
        title={<>Nos projets, <span className="text-gradient">en toute transparence</span></>}
        intro="Cette page présente uniquement des projets réellement livrés par KlyroIA, publiés avec l'accord de nos clients."
      />
      <section className="container-x py-20 lg:py-24">
        {projects.length > 0 ? (
          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
            {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        ) : (
          <EmptyState icon={<FolderOpen className="h-7 w-7" aria-hidden />} title="Études de cas en cours de publication">
            <p>KlyroIA accompagne déjà ses premiers clients. Les présentations détaillées de nos réalisations seront publiées ici très prochainement.</p>
          </EmptyState>
        )}
      </section>
      <CtaBand title="Votre projet pourrait être le prochain" />
    </>
  );
}
