/** Visuels officiels fournis par KlyroIA, avec leur description (texte alternatif et légende). */
export type Visual = { src: string; alt: string; caption: string };

export const SERVICE_VISUALS: Record<string, Visual> = {
  "agents-ia": {
    src: "/images/visuels/equipe-ia.webp",
    alt: "Un dirigeant entouré d'une équipe d'agents IA holographiques spécialisés",
    caption: "Une équipe d'agents IA spécialisés travaille aux côtés de vos collaborateurs : stratégie, technique, marketing, juridique et relation client.",
  },
  automatisation: {
    src: "/images/visuels/automatisation-workflow.webp",
    alt: "Une professionnelle organise des tâches numériques en un workflow automatisé jusqu'à la validation",
    caption: "Les tâches dispersées deviennent un workflow automatisé : chaque demande suit un parcours clair, de la réception à la validation.",
  },
  "sites-web-plateformes": {
    src: "/images/visuels/bureau-agents-ia.webp",
    alt: "Bureau moderne avec plateformes web, tableaux de bord et assistants IA affichés sur des écrans holographiques",
    caption: "Sites web, plateformes et tableaux de bord qui centralisent vos clients, vos demandes et vos indicateurs.",
  },
  "developpement-logiciel": {
    src: "/images/visuels/analyse-donnees.webp",
    alt: "Ordinateur portable avec graphiques et analyses de données projetés en hologramme",
    caption: "Logiciels métier et tableaux de bord : vos données deviennent des indicateurs clairs pour décider plus vite.",
  },
  "marketing-digital": {
    src: "/images/visuels/marketing-digital.webp",
    alt: "Stratégie digitale sur ordinateur portable entourée des icônes des réseaux sociaux et de graphiques de conversion",
    caption: "Stratégie digitale pilotée par les données : réseaux sociaux, campagnes et conversions suivis en temps réel.",
  },
  "formation-ia": {
    src: "/images/visuels/ia-analyse-robot.webp",
    alt: "Une professionnelle accompagnée d'un petit robot devant des tableaux de données et du code",
    caption: "Apprendre à travailler avec l'IA : outils, assistants et analyse de données au service de votre métier.",
  },
  "conseil-transformation-numerique": {
    src: "/images/visuels/ia-systemes-intelligents.webp",
    alt: "Une consultante manipule des schémas de systèmes, de données et d'algorithmes en hologramme",
    caption: "Cartographier vos systèmes, vos données et vos processus pour bâtir une stratégie IA réaliste et sur mesure.",
  },
};

export const MISSION_VISUALS: { key: "mission" | "vision" | "objective"; title: string; visual: Visual }[] = [
  {
    key: "mission",
    title: "Notre mission",
    visual: {
      src: "/images/visuels/humain-et-ia.webp",
      alt: "Une main humaine et une main robotique se rejoignent dans une étincelle de lumière",
      caption: "L'humain et l'intelligence artificielle, réunis pour accomplir davantage.",
    },
  },
  {
    key: "vision",
    title: "Notre vision",
    visual: {
      src: "/images/visuels/mobile-international.webp",
      alt: "Smartphone transparent affichant une carte du monde et des données lumineuses",
      caption: "Depuis Kinshasa, des solutions connectées à l'Afrique et au monde.",
    },
  },
  {
    key: "objective",
    title: "Notre objectif",
    visual: {
      src: "/images/visuels/technologies-ia.webp",
      alt: "Tuiles technologiques lumineuses autour d'un cerveau numérique : cloud, données, réseaux et analyse",
      caption: "Bâtir l'infrastructure technologique intelligente des entreprises de demain.",
    },
  },
];

export const SECURITY_VISUAL: Visual = {
  src: "/images/visuels/cybersecurite.webp",
  alt: "Une main active un cadenas lumineux au centre d'une interface de cybersécurité",
  caption: "Sécurité et confidentialité des données au cœur de chaque solution.",
};

/** Visuel d'un service : photo choisie dans l'administration, sinon visuel officiel par défaut. */
export function serviceVisual(s: { slug: string; title: string; imageUrl?: string | null }): Visual | null {
  const def = SERVICE_VISUALS[s.slug];
  if (s.imageUrl) return { src: s.imageUrl, alt: def?.alt ?? s.title, caption: def?.caption ?? s.title };
  return def ?? null;
}
