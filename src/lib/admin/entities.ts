import { schema } from "@/db";

export type FieldType = "text" | "textarea" | "markdown" | "list" | "url" | "image" | "images" | "number" | "boolean" | "icon" | "select" | "slug";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  options?: string[];
  max?: number;
  full?: boolean;
};

export type EntityConfig = {
  key: string;
  table: (typeof schema)[keyof typeof schema];
  label: string;
  singular: string;
  titleField: string;
  publicPath?: string;
  listColumns: { name: string; label: string }[];
  fields: Field[];
  orderBy: "position" | "publishedAt" | "createdAt";
};

const seo: Field[] = [
  { name: "seoTitle", label: "Titre SEO (optionnel)", type: "text", max: 70, help: "60 à 70 caractères recommandés." },
  { name: "seoDescription", label: "Meta description (optionnelle)", type: "textarea", max: 170, help: "150 à 160 caractères recommandés." },
];

export const ENTITIES: Record<string, EntityConfig> = {
  services: {
    key: "services",
    table: schema.services,
    label: "Services",
    singular: "service",
    titleField: "title",
    publicPath: "/services",
    orderBy: "position",
    listColumns: [{ name: "title", label: "Titre" }, { name: "position", label: "Ordre" }],
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, max: 120 },
      { name: "slug", label: "Adresse (slug)", type: "slug", help: "Générée automatiquement à partir du titre si vide." },
      { name: "icon", label: "Icône", type: "icon" },
      { name: "imageUrl", label: "Grande photo du service (sinon, visuel par défaut)", type: "image" },
      { name: "position", label: "Ordre d'affichage", type: "number" },
      { name: "summary", label: "Résumé", type: "textarea", required: true, max: 300, full: true },
      { name: "description", label: "Description détaillée", type: "textarea", max: 3000, full: true },
      { name: "offerings", label: "Prestations (une par ligne)", type: "list", full: true },
      { name: "benefits", label: "Avantages (un par ligne)", type: "list", full: true },
      { name: "useCases", label: "Applications concrètes (une par ligne)", type: "list", full: true },
      ...seo,
      { name: "published", label: "Publié sur le site", type: "boolean" },
    ],
  },
  solutions: {
    key: "solutions",
    table: schema.products,
    label: "Solutions technologiques",
    singular: "produit",
    titleField: "name",
    publicPath: "/solutions",
    orderBy: "position",
    listColumns: [{ name: "name", label: "Nom" }, { name: "status", label: "Statut" }],
    fields: [
      { name: "name", label: "Nom du produit", type: "text", required: true, max: 120 },
      { name: "slug", label: "Adresse (slug)", type: "slug" },
      { name: "logoUrl", label: "Logo", type: "image" },
      { name: "status", label: "Statut affiché", type: "select", options: ["Disponible", "Bientôt disponible", "En version bêta", "Sur demande"] },
      { name: "tagline", label: "Accroche", type: "text", max: 200, full: true },
      { name: "summary", label: "Présentation", type: "textarea", max: 600, full: true },
      { name: "description", label: "Description détaillée (Markdown)", type: "markdown", full: true },
      { name: "features", label: "Fonctionnalités (une par ligne)", type: "list", full: true },
      { name: "benefits", label: "Avantages (un par ligne)", type: "list", full: true },
      { name: "screenshots", label: "Captures d'écran", type: "images", full: true },
      { name: "productUrl", label: "Lien « Découvrir le produit » (optionnel)", type: "url" },
      { name: "position", label: "Ordre d'affichage", type: "number" },
      { name: "published", label: "Publié sur le site", type: "boolean", help: "Laissez décoché tant que les informations ne sont pas validées." },
    ],
  },
  realisations: {
    key: "realisations",
    table: schema.projects,
    label: "Réalisations",
    singular: "réalisation",
    titleField: "title",
    publicPath: "/realisations",
    orderBy: "position",
    listColumns: [{ name: "title", label: "Titre" }, { name: "client", label: "Client" }, { name: "year", label: "Année" }],
    fields: [
      { name: "title", label: "Titre du projet", type: "text", required: true, max: 160 },
      { name: "slug", label: "Adresse (slug)", type: "slug" },
      { name: "client", label: "Client (avec son accord)", type: "text", max: 120 },
      { name: "category", label: "Catégorie", type: "text", max: 80, help: "Ex. : Agent IA, Site web, Automatisation…" },
      { name: "year", label: "Année", type: "number" },
      { name: "position", label: "Ordre d'affichage", type: "number" },
      { name: "summary", label: "Résumé", type: "textarea", max: 400, full: true },
      { name: "content", label: "Présentation détaillée (Markdown)", type: "markdown", full: true },
      { name: "coverUrl", label: "Image de couverture", type: "image" },
      { name: "projectUrl", label: "Lien du projet (optionnel)", type: "url" },
      { name: "technologies", label: "Technologies (une par ligne)", type: "list" },
      { name: "gallery", label: "Galerie", type: "images", full: true },
      { name: "published", label: "Publié sur le site", type: "boolean" },
    ],
  },
  blog: {
    key: "blog",
    table: schema.posts,
    label: "Blog",
    singular: "article",
    titleField: "title",
    publicPath: "/blog",
    orderBy: "publishedAt",
    listColumns: [{ name: "title", label: "Titre" }, { name: "category", label: "Catégorie" }, { name: "publishedAt", label: "Publication" }],
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, max: 180, full: true },
      { name: "slug", label: "Adresse (slug)", type: "slug" },
      {
        name: "category",
        label: "Catégorie",
        type: "select",
        options: ["Actualités KlyroIA", "Innovations en IA", "Conseils technologiques", "Automatisation des entreprises", "Transformation numérique", "Études et analyses", "Guides pratiques"],
      },
      { name: "author", label: "Auteur", type: "text", max: 80 },
      { name: "coverUrl", label: "Image de couverture", type: "image" },
      { name: "excerpt", label: "Chapô / résumé", type: "textarea", max: 400, full: true },
      { name: "content", label: "Contenu (Markdown : ## titre, **gras**, - liste, [lien](url))", type: "markdown", required: true, full: true },
      ...seo,
      { name: "published", label: "Publié sur le site", type: "boolean" },
    ],
  },
  secteurs: {
    key: "secteurs",
    table: schema.sectors,
    label: "Secteurs",
    singular: "secteur",
    titleField: "name",
    publicPath: "/secteurs",
    orderBy: "position",
    listColumns: [{ name: "name", label: "Secteur" }, { name: "position", label: "Ordre" }],
    fields: [
      { name: "name", label: "Nom du secteur", type: "text", required: true, max: 120 },
      { name: "slug", label: "Adresse (slug)", type: "slug" },
      { name: "icon", label: "Icône", type: "icon" },
      { name: "imageUrl", label: "Photo du secteur (église, restaurant, clinique…)", type: "image", help: "Téléversez la photo dans la Médiathèque puis choisissez-la ici." },
      { name: "position", label: "Ordre d'affichage", type: "number" },
      { name: "summary", label: "Résumé", type: "textarea", required: true, max: 300, full: true },
      { name: "useCases", label: "Exemples d'usages (un par ligne)", type: "list", full: true },
      { name: "published", label: "Publié sur le site", type: "boolean" },
    ],
  },
};

export function getEntity(key: string) {
  return Object.hasOwn(ENTITIES, key) ? ENTITIES[key] : undefined;
}
