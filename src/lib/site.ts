/** Constantes du site, indépendantes de la base de données. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.klyroia.com").replace(/\/$/, "");
export const DEFAULT_LOCALE = "fr";
/** Langues prévues. L'anglais pourra être activé en ajoutant un segment /en et ses dictionnaires. */
export const LOCALES = ["fr"] as const;

export const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/solutions", label: "Solutions" },
  { href: "/secteurs", label: "Secteurs" },
  { href: "/realisations", label: "Réalisations" },
  { href: "/blog", label: "Blog" },
  { href: "/a-propos", label: "À propos" },
] as const;

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export const BLOG_CATEGORIES = [
  "Actualités KlyroIA",
  "Innovations en IA",
  "Conseils technologiques",
  "Automatisation des entreprises",
  "Transformation numérique",
  "Études et analyses",
  "Guides pratiques",
];
