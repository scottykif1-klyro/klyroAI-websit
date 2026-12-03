"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { splitLocale } from "@/i18n/locales";

/** Envoie une page vue (mesure d'audience interne, sans cookie) à chaque changement de page. */
export function PageViewTracker() {
  const pathname = usePathname();
  const first = useRef(true);
  const last = useRef<string | null>(null);
  useEffect(() => {
    const { locale, path } = splitLocale(pathname);
    // Un simple changement de langue sur la même page n'est pas une nouvelle page vue.
    if (last.current === path) return;
    last.current = path;
    const body = JSON.stringify({ path, locale, referrer: first.current ? document.referrer : "" });
    first.current = false;
    try {
      if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "text/plain" }));
      else fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
    } catch {
      /* mesure facultative : aucune erreur visible */
    }
  }, [pathname]);
  return null;
}
