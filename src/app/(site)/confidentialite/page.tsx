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
          <h2>Assistant IA</h2>
          <p>
            L&apos;assistant disponible en bas à droite du site répond automatiquement à vos questions sur KlyroIA. Les messages que vous lui écrivez
            sont transmis au fournisseur du modèle d&apos;intelligence artificielle (Anthropic) uniquement pour générer la réponse ; ils ne sont pas
            enregistrés dans notre base de données. La conversation est conservée dans votre navigateur pendant votre visite. N&apos;y indiquez pas
            d&apos;informations sensibles.
          </p>
          <h2>Service client WhatsApp</h2>
          <p>
            Lorsque vous écrivez à KlyroIA sur WhatsApp, un agent d&apos;intelligence artificielle peut vous répondre, sous la supervision de notre
            équipe, qui peut reprendre la conversation à tout moment ou à votre demande. Votre numéro, votre nom de profil WhatsApp, vos messages et
            les informations utiles à votre projet sont enregistrés dans notre espace d&apos;administration sécurisé, accessible uniquement aux membres
            habilités de l&apos;équipe, afin d&apos;assurer le suivi de votre demande. Les messages sont transmis via la plateforme officielle WhatsApp
            Business de Meta et, pour générer les réponses automatiques, au fournisseur du modèle d&apos;intelligence artificielle (Anthropic). Vous
            pouvez demander à tout moment à parler à un conseiller humain ou la suppression de vos données.
          </p>
          <h2>Cookies</h2>
          <p>
            Lors de votre première visite, nous vous demandons votre accord avant tout dépôt de cookie non indispensable. Vous pouvez tout accepter,
            tout refuser ou personnaliser vos choix par catégorie. Votre choix est conservé six mois, puis vous est de nouveau demandé. Vous pouvez le
            modifier à tout moment grâce au lien « Gérer les cookies » en bas de chaque page.
          </p>
          <ul>
            <li><strong>Cookies strictement nécessaires</strong> (toujours actifs) : mémorisation de votre choix de cookies et cookie de session sécurisé de l&apos;espace d&apos;administration, réservé à l&apos;équipe KlyroIA.</li>
            <li><strong>Mesure d&apos;audience</strong> (avec votre accord) : statistiques de fréquentation, par exemple via Google Analytics, pour améliorer le site.</li>
            <li><strong>Marketing et réseaux sociaux</strong> (avec votre accord) : mesure de l&apos;efficacité de nos campagnes, par exemple via le pixel Meta (Facebook et Instagram).</li>
          </ul>
          <p>Si vous refusez, aucun outil de mesure d&apos;audience ni de marketing n&apos;est chargé, et vous accédez au site normalement.</p>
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
