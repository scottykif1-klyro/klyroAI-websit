import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KlyroIA",
    short_name: "KlyroIA",
    description: "L'intelligence au service de vos ambitions.",
    start_url: "/",
    display: "standalone",
    background_color: "#02060e",
    theme_color: "#02060e",
    lang: "fr",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
