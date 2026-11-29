import type { Metadata } from "next";
import { PageHero } from "@/components/ui/section";
import { getSettings } from "@/lib/settings";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Politique de confidentialité",
  description: "Comment KlyroIA collecte, utilise et protège les informations transmises via le site klyroia.com.",
  path: "/confidentialite",
});

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="Informations légales" title="Politique de confidentialité" />
      <section className="container-x max-w-3xl! py-16">
        <div className="prose-klyro">
          <p>
            Le site klyroia.com est édité par KlyroIA, entreprise technologique basée à {s["company.address"]}. Cette page explique comment nous traitons les
            informations que vous nous transmettez.
          </p>
          <h2>Données collectées</h2>
          <p>
            Lorsque vous utilisez le formulaire de contact, nous collectons les informations que vous saisissez : nom, adresse e-mail, téléphone, nom de
            l&apos;entreprise, type de service recherché et description du projet. Pour protéger le formulaire contre les abus, une empreinte non réversible
            de votre adresse IP et l&apos;identifiant de votre navigateur sont également enregistrés.
          </p>
          <h2>Utilisation</h2>
          <p>
            Ces informations sont utilisées exclusivement pour répondre à votre demande et assurer le suivi de notre échange. Elles ne sont ni vendues ni
            cédées à des tiers. Elles sont transmises par e-mail à l&apos;équipe KlyroIA et conservées dans notre espace d&apos;administration sécurisé.
          </p>
          <h2>Cookies</h2>
          <p>
            Le site public n&apos;utilise pas de cookies publicitaires ni de traceurs tiers. Un cookie technique est utilisé uniquement pour la connexion des
            membres de l&apos;équipe à l&apos;espace d&apos;administration.
          </p>
          <h2>Vos droits</h2>
          <p>
            Vous pouvez demander à consulter, corriger ou supprimer les informations vous concernant en écrivant à{" "}
            <a href={`mailto:${s["company.email"]}`}>{s["company.email"]}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
