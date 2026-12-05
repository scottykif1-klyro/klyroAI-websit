export const dynamic = "force-dynamic";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { AiAgent } from "@/components/agent/ai-agent";
import { getSettings } from "@/lib/settings";
import { getServices } from "@/lib/queries";
import { JsonLd, organizationJsonLd, professionalServiceJsonLd, websiteJsonLd } from "@/lib/seo";
import { cookies, headers } from "next/headers";
import { CONSENT_COOKIE, parseConsent } from "@/lib/consent";
import { CookieConsent } from "@/components/consent/cookie-consent";
import { ConsentScripts } from "@/components/consent/consent-scripts";
import { getAvailableLocales, getLocale } from "@/lib/i18n";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services, cookieStore, locale, locales] = await Promise.all([getSettings(), getServices().catch(() => []), cookies(), getLocale(), getAvailableLocales()]);
  const consent = parseConsent(cookieStore.get(CONSENT_COOKIE)?.value);
  const nav = services.map(({ slug, title, icon, summary }) => ({ slug, title, icon, summary }));
  return (
    <>
      <JsonLd data={[organizationJsonLd(settings), websiteJsonLd(), professionalServiceJsonLd(settings)]} />
      <Header services={nav} locale={locale} locales={locales} />
      <main id="contenu">{children}</main>
      <Footer settings={settings} services={nav} />
      <CookieConsent initial={consent} />
      <ConsentScripts initial={consent} nonce={(await headers()).get("x-nonce") ?? undefined} />
      <PageViewTracker />
      <AiAgent whatsappNumber={(settings["company.whatsapp"] || "").replace(/\D/g, "")} />
    </>
  );
}
