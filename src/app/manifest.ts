import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KlyroIA",
    short_name: "KlyroIA",
    description: "L'intelligence au service de vos ambitions.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f0e8",
    theme_color: "#1d1d1d",
    lang: "fr",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
