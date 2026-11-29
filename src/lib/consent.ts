/** Consentement aux cookies : partagé entre le serveur et le navigateur. */
export const CONSENT_COOKIE = "klyroia_consent";
export const CONSENT_VERSION = 1;
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 180; // 6 mois, puis nouvelle demande

export type ConsentChoices = { analytics: boolean; marketing: boolean };
export type Consent = ConsentChoices & { v: number; necessary: true; date: string };

export const CONSENT_EVENT = "klyroia:consent-change";
export const OPEN_CONSENT_EVENT = "klyroia:open-consent";

export function parseConsent(raw: string | undefined | null): Consent | null {
  if (!raw) return null;
  try {
    const c = JSON.parse(decodeURIComponent(raw));
    if (c?.v !== CONSENT_VERSION) return null;
    return { v: CONSENT_VERSION, necessary: true, analytics: c.analytics === true, marketing: c.marketing === true, date: String(c.date ?? "") };
  } catch {
    return null;
  }
}
