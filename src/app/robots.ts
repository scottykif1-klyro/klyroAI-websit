import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Robots d'entraînement d'IA et aspirateurs de contenu : interdits.
 * (Ils sont aussi refusés directement par le serveur, voir src/proxy.ts.)
 * Les moteurs de recherche restent autorisés pour le référencement.
 */
const BLOCKED = [
  "GPTBot", "CCBot", "ClaudeBot", "Claude-Web", "anthropic-ai", "Google-Extended", "Applebot-Extended",
  "Bytespider", "Amazonbot", "meta-externalagent", "FacebookBot", "Diffbot", "omgili", "ImagesiftBot",
  "cohere-ai", "PetalBot", "Timpibot", "webzio-extended", "AhrefsBot", "SemrushBot", "MJ12bot", "DotBot",
  "BLEXBot", "DataForSeoBot", "HTTrack", "SiteSucker", "WebCopier", "WebZIP", "Teleport", "Scrapy",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
      { userAgent: BLOCKED, disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
