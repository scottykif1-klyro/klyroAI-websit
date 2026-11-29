import type { Metadata } from "next";
import { absoluteUrl, SITE_URL } from "./site";
import { DEFAULT_SETTINGS } from "@/content/defaults";

export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
}): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url, languages: { "fr-CD": url, "x-default": url } },
    openGraph: {
      title,
      description,
      url,
      type,
      siteName: "KlyroIA",
      locale: "fr_FR",
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, ...(image ? { images: [image] } : {}) },
  };
}

export function organizationJsonLd(s: Record<string, string> = DEFAULT_SETTINGS) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "KlyroIA",
    url: SITE_URL,
    logo: absoluteUrl("/brand/klyroia-mark.png"),
    slogan: s["company.tagline"],
    description:
      "Entreprise technologique spécialisée en intelligence artificielle, agents IA, automatisation des entreprises et développement de solutions numériques.",
    foundingDate: "2026-01-13",
    founder: { "@type": "Person", name: s["company.founder"] },
    email: s["company.email"],
    telephone: s["company.phone"].replace(/\s/g, ""),
    address: { "@type": "PostalAddress", addressLocality: "Kinshasa", addressCountry: "CD" },
    areaServed: ["CD", "Africa", "Worldwide"],
    sameAs: [s["social.linkedin"], s["social.facebook"]].filter(Boolean),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: s["company.email"],
      telephone: s["company.phone"].replace(/\s/g, ""),
      availableLanguage: ["French", "English"],
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
