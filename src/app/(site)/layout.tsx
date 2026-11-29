export const dynamic = "force-dynamic";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFloat } from "@/components/layout/whatsapp-float";
import { getSettings, whatsappLink } from "@/lib/settings";
import { getServices } from "@/lib/queries";
import { JsonLd, organizationJsonLd, professionalServiceJsonLd, websiteJsonLd } from "@/lib/seo";
import { cookies } from "next/headers";
import { CONSENT_COOKIE, parseConsent } from "@/lib/consent";
import { CookieConsent } from "@/components/consent/cookie-consent";
import { ConsentScripts } from "@/components/consent/consent-scripts";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services, cookieStore] = await Promise.all([getSettings(), getServices().catch(() => []), cookies()]);
  const consent = parseConsent(cookieStore.get(CONSENT_COOKIE)?.value);
  const nav = services.map(({ slug, title, icon, summary }) => ({ slug, title, icon, summary }));
  return (
    <>
      <JsonLd data={[organizationJsonLd(settings), websiteJsonLd(), professionalServiceJsonLd(settings)]} />
      <Header services={nav} />
      <main id="contenu">{children}</main>
      <Footer settings={settings} services={nav} />
      <CookieConsent initial={consent} />
      <ConsentScripts initial={consent} />
      <WhatsAppFloat href={whatsappLink(settings, "Bonjour KlyroIA, je souhaite échanger sur un projet.")} />
    </>
  );
}
