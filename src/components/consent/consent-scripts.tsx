"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { CONSENT_EVENT, type Consent } from "@/lib/consent";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

/**
 * Charge les outils tiers UNIQUEMENT après consentement explicite.
 * Mesure d'audience : Google Analytics 4 (si NEXT_PUBLIC_GA_MEASUREMENT_ID est défini).
 * Marketing : pixel Meta (si NEXT_PUBLIC_META_PIXEL_ID est défini).
 */
export function ConsentScripts({ initial, nonce }: { initial: Consent | null; nonce?: string }) {
  const [consent, setConsent] = useState(initial);
  useEffect(() => {
    const on = (e: Event) => setConsent((e as CustomEvent<Consent>).detail);
    window.addEventListener(CONSENT_EVENT, on);
    return () => window.removeEventListener(CONSENT_EVENT, on);
  }, []);

  return (
    <>
      {consent?.analytics && GA_ID && /^G-[A-Z0-9]+$/.test(GA_ID) && (
        <>
          <Script nonce={nonce} src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script nonce={nonce} id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {consent?.marketing && META_PIXEL_ID && /^\d+$/.test(META_PIXEL_ID) && (
        <Script nonce={nonce} id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
