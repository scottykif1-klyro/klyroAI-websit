import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, LOCALE_HEADER, localizePath, splitLocale } from "@/i18n/locales";

/* ───────────── Sécurité ───────────── */

/**
 * Robots aspirateurs de sites et robots d'entraînement d'IA : accès refusé.
 * Les moteurs de recherche (Google, Bing…) et les aperçus de réseaux sociaux restent autorisés.
 */
const BLOCKED_BOTS =
  /(GPTBot|CCBot|ClaudeBot|Claude-Web|anthropic-ai|Bytespider|Amazonbot|meta-externalagent|Diffbot|omgili|ImagesiftBot|cohere-ai|PetalBot|Timpibot|webzio|AhrefsBot|SemrushBot|MJ12bot|DotBot|BLEXBot|DataForSeoBot|HTTrack|SiteSucker|WebCopier|WebZIP|Offline Explorer|Teleport|Scrapy|wget|WebReaper|Website Downloader|grab-site)/i;

/**
 * Politique de sécurité du contenu (CSP) : seul le code du site, marqué d'un jeton unique
 * renouvelé à chaque page (nonce), peut s'exécuter. Un script injecté par un pirate est bloqué.
 */
const security = new WeakMap<NextRequest, { nonce: string; csp: string }>();
function securityFor(request: NextRequest) {
  let s = security.get(request);
  if (!s) {
    const nonce = btoa(crypto.randomUUID());
    const dev = process.env.NODE_ENV === "development";
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https:${dev ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "media-src 'self' blob:",
      "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.facebook.com https://connect.facebook.net",
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "manifest-src 'self'",
      "worker-src 'self' blob:",
      dev ? "" : "upgrade-insecure-requests",
    ]
      .filter(Boolean)
      .join("; ");
    s = { nonce, csp };
    security.set(request, s);
  }
  return s;
}

/** En-têtes transmis à la page : jeton de sécurité (nonce) et politique CSP. */
function secureRequestHeaders(request: NextRequest) {
  const { nonce, csp } = securityFor(request);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  return headers;
}


/** Protège l'espace d'administration : toute page /admin exige une session valide. */
async function adminGuard(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Pages publiques de l'administration : connexion et mot de passe oublié.
  if (pathname === "/admin/login" || pathname === "/admin/mot-de-passe-oublie") {
    const res = NextResponse.next({ request: { headers: secureRequestHeaders(request) } });
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    const url = new URL("/admin/login", request.url);
    if (pathname !== "/admin") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  const res = NextResponse.next({ request: { headers: secureRequestHeaders(request) } });
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

/**
 * Site public multilingue :
 * - /en/…, /es/…, /ar/… : la page française est servie avec la langue transmise aux pages ;
 * - /fr/… redirige vers l'adresse sans préfixe (le français est la langue par défaut) ;
 * - sans préfixe : français, sauf si le visiteur a choisi une autre langue (cookie).
 */
/** Langues réellement traduites, lues auprès du site (mises en cache 2 minutes par instance). */
let available: { at: number; locales: Set<string> } | null = null;
async function availableLocales(request: NextRequest): Promise<Set<string> | null> {
  if (available && Date.now() - available.at < 120_000) return available.locales;
  try {
    const res = await fetch(new URL("/api/i18n/available", request.url), { signal: AbortSignal.timeout(2500), headers: { "x-klyroia-internal": "1" } });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { locales: string[] };
    available = { at: Date.now(), locales: new Set(data.locales) };
    return available.locales;
  } catch {
    return available?.locales ?? null; // inconnu : on ne bloque rien
  }
}

async function localeRouting(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const avail = await availableLocales(request);
  const usable = (l: string | null | undefined): l is string => isLocale(l) && (!avail || avail.has(l));

  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const { locale, path } = splitLocale(pathname);
  // Langue pas encore traduite : la page française est affichée (jamais de page à moitié traduite).
  if (locale !== DEFAULT_LOCALE && !usable(locale)) {
    const url = request.nextUrl.clone();
    url.pathname = path;
    const res = NextResponse.redirect(url, 307);
    if (request.cookies.get(LOCALE_COOKIE)?.value === locale) res.cookies.delete(LOCALE_COOKIE);
    return res;
  }
  // La langue choisie par le visiteur (cookie) l'emporte toujours : une ancienne adresse
  // (favori, historique, lien partagé) dans une autre langue ne peut pas le bloquer.
  const picked = request.cookies.get(LOCALE_COOKIE)?.value;
  const topLevel =
    request.method === "GET" && !request.headers.get("rsc") && !request.headers.get("next-router-prefetch") && !request.headers.get("next-action");
  if (locale !== DEFAULT_LOCALE && topLevel && usable(picked) && picked !== locale) {
    const url = request.nextUrl.clone();
    url.pathname = localizePath(path, picked);
    const res = NextResponse.redirect(url, 307);
    res.headers.set("Vary", "Cookie");
    res.headers.set("Cache-Control", "no-store");
    return res;
  }
  if (locale !== DEFAULT_LOCALE) {
    const headers = secureRequestHeaders(request);
    headers.set(LOCALE_HEADER, locale);
    const url = request.nextUrl.clone();
    url.pathname = path;
    return NextResponse.rewrite(url, { request: { headers } });
  }

  // Requêtes internes de Next (préchargement, composants serveur) : jamais de redirection.
  const isNavigation =
    request.method === "GET" && !request.headers.get("rsc") && !request.headers.get("next-router-prefetch") && !request.headers.get("next-action");
  // Le français est la langue par défaut : seule une langue CHOISIE par le visiteur (cookie)
  // le redirige vers une autre langue. La langue du navigateur ou du téléphone est ignorée.
  const chosen = request.cookies.get(LOCALE_COOKIE)?.value;
  const target: string | null = usable(chosen) ? chosen : null;

  const canRedirect = (request.method === "GET" || request.method === "HEAD") && !request.headers.get("next-action");
  if (target && target !== DEFAULT_LOCALE && canRedirect && (isNavigation || usable(chosen))) {
    const url = request.nextUrl.clone();
    url.pathname = localizePath(path, target);
    url.search = search;
    const res = NextResponse.redirect(url, 307);
    res.headers.set("Vary", "Cookie");
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  const headers = secureRequestHeaders(request);
  headers.set(LOCALE_HEADER, DEFAULT_LOCALE);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("Vary", "Cookie");
  return res;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (BLOCKED_BOTS.test(request.headers.get("user-agent") || "")) {
    return new NextResponse("Accès refusé.", { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" } });
  }
  const res = pathname === "/admin" || pathname.startsWith("/admin/") ? await adminGuard(request) : await localeRouting(request);
  // La politique de sécurité accompagne chaque page affichée (pas les redirections).
  if (!res.headers.get("location")) res.headers.set("Content-Security-Policy", securityFor(request).csp);
  return res;
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    // Pages publiques : tout sauf les ressources techniques et les fichiers.
    "/((?!api|_next|media|admin|brand|images|videos|favicon|icon|apple-icon|opengraph-image|manifest|robots.txt|sitemap.xml|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
