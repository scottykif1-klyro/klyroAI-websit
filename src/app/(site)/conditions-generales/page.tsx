import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/section";
import { getSettings } from "@/lib/settings";
import { pageMetadata } from "@/lib/seo";
import { localizeMetadata } from "@/lib/i18n-metadata";

export async function generateMetadata(): Promise<Metadata> {
  return localizeMetadata(pageMetadata({
    title: "Conditions générales d'utilisation",
    description: "Conditions générales d'utilisation du site klyroia.com : accès au site, informations publiées, assistant IA, propriété intellectuelle et responsabilités.",
    path: "/conditions-generales",
  }));
}

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="Informations légales" title="Conditions générales d'utilisation" />
      <section className="container-x max-w-3xl! py-16">
        <div className="prose-klyro">
          <p>Dernière mise à jour : 4 décembre 2026.</p>
          <h2>Objet</h2>
          <p>
            Les présentes conditions générales d&apos;utilisation encadrent l&apos;accès au site klyroia.com et son utilisation. En naviguant sur le site, vous
            acceptez ces conditions.
          </p>
          <h2>Éditeur du site</h2>
          <p>
            Le site klyroia.com est édité par KlyroIA, entreprise technologique spécialisée en intelligence artificielle, automatisation et solutions
            numériques, fondée par Scotty Kif.
          </p>
          <ul>
            <li>Localisation : {s["company.address"]}</li>
            <li>E-mail : <a href={`mailto:${s["company.email"]}`}>{s["company.email"]}</a></li>
            <li>Téléphone et WhatsApp : <span translate="no">{s["company.phone"]}</span></li>
          </ul>
          <h2>Accès au site</h2>
          <p>
            Le site est accessible gratuitement, à tout moment, sauf interruption pour maintenance ou en cas de force majeure. KlyroIA s&apos;efforce
            d&apos;assurer la disponibilité et la sécurité du site, sans pouvoir garantir l&apos;absence totale d&apos;interruption ou d&apos;erreur.
          </p>
          <h2>Informations publiées</h2>
          <p>
            Les contenus du site présentent les activités, les services et les solutions de KlyroIA à titre d&apos;information. Ils ne constituent pas une
            offre contractuelle : chaque prestation fait l&apos;objet d&apos;un échange préalable puis d&apos;une proposition ou d&apos;un devis adapté à
            votre projet.
          </p>
          <h2>Assistant IA</h2>
          <p>
            L&apos;assistant disponible sur le site répond automatiquement à vos questions grâce à l&apos;intelligence artificielle. Ses réponses sont
            données à titre indicatif et doivent être confirmées par l&apos;équipe KlyroIA. Elles n&apos;engagent pas KlyroIA, notamment en matière de
            prix, de délais ou de conditions de prestation.
          </p>
          <h2>Formulaire de contact</h2>
          <p>
            En utilisant le formulaire de contact, vous vous engagez à fournir des informations exactes et à ne pas envoyer de contenu illicite, abusif ou
            publicitaire non sollicité. Les informations transmises sont traitées conformément à notre politique de confidentialité.
          </p>
          <h2>Propriété intellectuelle</h2>
          <p>
            Le nom KlyroIA, le logo, les textes, les visuels et l&apos;ensemble des éléments du site sont protégés. Toute reproduction ou utilisation sans
            l&apos;accord écrit de KlyroIA est interdite. Les marques et logos de tiers cités sur le site appartiennent à leurs propriétaires respectifs et
            ne signifient pas un partenariat.
          </p>
          <h2>Liens vers d&apos;autres sites</h2>
          <p>
            Le site contient des liens vers des services externes (WhatsApp, Facebook, LinkedIn…). KlyroIA n&apos;est pas responsable du contenu ni du
            fonctionnement de ces sites.
          </p>
          <h2>Responsabilité</h2>
          <p>
            KlyroIA ne saurait être tenue responsable des dommages résultant d&apos;une utilisation du site non conforme aux présentes conditions, ni des
            difficultés liées à votre connexion internet ou à votre équipement.
          </p>
          <h2>Données personnelles et cookies</h2>
          <p>
            Le traitement de vos données personnelles et l&apos;utilisation des cookies sont décrits dans notre <Link href="/confidentialite">politique de confidentialité</Link>.
          </p>
          <h2>Modification des conditions</h2>
          <p>
            KlyroIA peut modifier les présentes conditions à tout moment, notamment pour tenir compte de l&apos;évolution du site ou de la réglementation.
            La version applicable est celle publiée sur cette page.
          </p>
          <h2>Droit applicable</h2>
          <p>
            Les présentes conditions sont soumises au droit de la République démocratique du Congo. En cas de différend, une solution amiable sera
            recherchée en priorité.
          </p>
          <h2>Contact</h2>
          <p>
            Pour toute question sur ces conditions, écrivez-nous à <a href={`mailto:${s["company.email"]}`}>{s["company.email"]}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
