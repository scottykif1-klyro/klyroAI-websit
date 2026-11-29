import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { RevealObserver } from "@/components/ui/reveal";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "KlyroIA — Intelligence artificielle, agents IA et automatisation pour les entreprises",
    template: "%s | KlyroIA",
  },
  description:
    "KlyroIA conçoit des agents IA, des systèmes d'automatisation et des solutions numériques pour les entreprises en République démocratique du Congo, en Afrique et à l'international.",
  applicationName: "KlyroIA",
  authors: [{ name: "KlyroIA" }],
  creator: "KlyroIA",
  publisher: "KlyroIA",
  keywords: [
    "intelligence artificielle",
    "agents IA",
    "automatisation des entreprises",
    "agent IA WhatsApp",
    "transformation numérique",
    "développement logiciel",
    "création de sites web",
    "Kinshasa",
    "RDC",
    "Afrique",
  ],
  formatDetection: { telephone: false },
  openGraph: { siteName: "KlyroIA", locale: "fr_FR", type: "website" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        {children}
        <RevealObserver />
      </body>
    </html>
  );
}
