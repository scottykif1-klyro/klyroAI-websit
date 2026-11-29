import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KlyroIA",
    short_name: "KlyroIA",
    description: "L'intelligence au service de vos ambitions.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2f63ff",
    lang: "fr",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
