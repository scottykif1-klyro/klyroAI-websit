export const dynamic = "force-dynamic";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFloat } from "@/components/layout/whatsapp-float";
import { getSettings, whatsappLink } from "@/lib/settings";
import { getServices } from "@/lib/queries";
import { JsonLd, organizationJsonLd } from "@/lib/seo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getServices().catch(() => [])]);
  const nav = services.map(({ slug, title, icon, summary }) => ({ slug, title, icon, summary }));
  return (
    <>
      <JsonLd data={organizationJsonLd(settings)} />
      <Header services={nav} />
      <main id="contenu">{children}</main>
      <Footer settings={settings} services={nav} />
      <WhatsAppFloat href={whatsappLink(settings, "Bonjour KlyroIA, je souhaite échanger sur un projet.")} />
    </>
  );
}
