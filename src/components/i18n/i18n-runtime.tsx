"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_LOCALE, localizePath, normalizeText, splitLocale } from "@/i18n/locales";
import { setI18nState } from "@/i18n/client";

declare global {
  interface Window {
    __klyroiaDict?: Promise<{ dict: Record<string, string> } | null>;
    __klyroiaDictLocale?: string;
  }
}

const ATTRS = ["placeholder", "aria-label", "alt", "title"] as const;
const SKIP = 'script,style,noscript,textarea,code,pre,[translate="no"]:not(html),[data-no-translate],.notranslate';
/** Pour les attributs (placeholder…), un champ de saisie reste traduisible. */
const ATTR_SKIP = 'script,style,noscript,[translate="no"]:not(html),[data-no-translate],.notranslate';
const EXCLUDED_PATHS = /^\/(api|admin|media|_next|brand|images|videos)(\/|$)/;

function isInternalPage(href: string | null): href is string {
  if (!href || !href.startsWith("/") || href.startsWith("//")) return false;
  const path = href.split(/[?#]/)[0];
  if (EXCLUDED_PATHS.test(path)) return false;
  if (/\.[a-z0-9]{2,5}$/i.test(path)) return false; // fichiers (sitemap.xml, pdf…)
  return true;
}

function localizeHref(href: string, locale: string) {
  const m = href.match(/^([^?#]*)(.*)$/)!;
  return localizePath(m[1] || "/", locale) + m[2];
}

/**
 * Textes d'origine (français) des éléments traduits à l'écran. Conservés d'une langue à
 * l'autre : changer de langue repart toujours du texte français, sans recharger la page.
 */
const textOrigin = new Map<Text, { src: string; applied: string }>();
const attrOrigin = new Map<Element, Map<string, { src: string; applied: string }>>();
const dictCache = new Map<string, Record<string, string>>();

/** Remet tout le texte de la page dans sa version d'origine (français). */
function restoreOriginals() {
  for (const [node, rec] of textOrigin) {
    if (node.isConnected && node.nodeValue === rec.applied) node.nodeValue = rec.src;
  }
  textOrigin.clear();
  for (const [el, attrs] of attrOrigin) {
    if (!el.isConnected) continue;
    for (const [name, rec] of attrs) if (el.getAttribute(name) === rec.applied) el.setAttribute(name, rec.src);
  }
  attrOrigin.clear();
}

async function loadDictionary(locale: string, version: string): Promise<Record<string, string>> {
  const cached = dictCache.get(locale);
  if (cached) return cached;
  let data: { dict?: Record<string, string> } | null = null;
  try {
    data =
      window.__klyroiaDict && window.__klyroiaDictLocale === locale
        ? await window.__klyroiaDict
        : await fetch(`/api/i18n/${locale}?v=${version}`).then((r) => (r.ok ? r.json() : null));
  } catch {
    data = null;
  }
  const dict = data?.dict ?? {};
  if (Object.keys(dict).length) dictCache.set(locale, dict);
  return dict;
}

/**
 * Applique la langue choisie à toute l'interface : textes, attributs accessibles et liens internes.
 * Les pages sont rendues en français par le serveur ; la traduction est appliquée juste après
 * l'hydratation, puis maintenue à chaque mise à jour de l'interface (menus, formulaires,
 * assistant, bandeau cookies…). Un changement de langue retraduit la page sur place.
 */
export function I18nRuntime({ locale, version }: { locale: string; version: string }) {
  const router = useRouter();

  // Après un changement de langue : les saisies en cours des formulaires sont restaurées.
  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem("klyroia_form_draft");
      sessionStorage.removeItem("klyroia_form_draft");
    } catch {
      return;
    }
    if (!raw) return;
    const t = setTimeout(() => {
      try {
        const { path, values } = JSON.parse(raw!) as { path: string; values: Record<string, string> };
        if (path !== splitLocale(window.location.pathname).path) return;
        for (const [name, value] of Object.entries(values)) {
          document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`main form [name="${CSS.escape(name)}"]`).forEach((el) => {
            if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) el.checked = value === "__checked__";
            else if (!el.value) el.value = value;
          });
        }
      } catch {
        /* brouillon illisible : ignoré */
      }
    }, 300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    let observer: MutationObserver | null = null;
    let cancelled = false;
    let dict: Record<string, string> = {};
    const reveal = () => root.classList.remove("i18n-pending");

    const translateTextNode = (node: Text) => {
      const raw = node.nodeValue;
      if (!raw) return;
      const rec = textOrigin.get(node);
      if (rec && rec.applied === raw) return;
      const parent = node.parentElement;
      if (!parent || parent.closest(SKIP)) return;
      const tr = dict[normalizeText(raw)];
      if (tr === undefined) {
        if (rec) textOrigin.delete(node);
        return;
      }
      const next = (raw.match(/^\s*/)?.[0] ?? "") + tr + (raw.match(/\s*$/)?.[0] ?? "");
      textOrigin.set(node, { src: raw, applied: next });
      if (next !== raw) node.nodeValue = next;
    };

    const remember = (el: Element, name: string, src: string, applied: string) => {
      let m = attrOrigin.get(el);
      if (!m) attrOrigin.set(el, (m = new Map()));
      m.set(name, { src, applied });
    };

    const translateAttr = (el: Element, name: string) => {
      const raw = el.getAttribute(name);
      if (!raw) return;
      if (attrOrigin.get(el)?.get(name)?.applied === raw) return;
      if (name === "href") {
        if (!isInternalPage(raw) || el.tagName !== "A") return;
        const next = localizeHref(raw, locale);
        remember(el, name, raw, next);
        if (next !== raw) el.setAttribute("href", next);
        return;
      }
      if (el.closest(ATTR_SKIP)) return;
      const tr = dict[normalizeText(raw)];
      if (tr === undefined) return;
      remember(el, name, raw, tr);
      if (tr !== raw) el.setAttribute(name, tr);
    };

    const walk = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) return translateTextNode(node as Text);
      if (!(node instanceof Element)) return;
      const tw = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = tw.nextNode())) translateTextNode(n as Text);
      for (const el of [node, ...Array.from(node.querySelectorAll("[placeholder],[aria-label],[alt],[title],a[href]"))]) {
        for (const a of ATTRS) if (el.hasAttribute(a)) translateAttr(el, a);
        if (el.tagName === "A") translateAttr(el, "href");
      }
    };

    const start = async () => {
      if (locale === DEFAULT_LOCALE) {
        restoreOriginals();
        setI18nState({ locale, dict: {}, ready: true });
        reveal();
        return;
      }
      setI18nState({ locale, ready: false });
      dict = await loadDictionary(locale, version);
      if (cancelled) return;
      // Repart du français puis applique la nouvelle langue dans la même image (aucun clignotement).
      restoreOriginals();
      setI18nState({ locale, dict, ready: true });
      walk(document.body);
      const meta = document.querySelector('meta[name="description"]');
      if (meta) translateAttr(meta, "content");
      reveal();
      observer = new MutationObserver((records) => {
        for (const r of records) {
          if (r.type === "characterData") translateTextNode(r.target as Text);
          else if (r.type === "attributes" && r.attributeName) translateAttr(r.target as Element, r.attributeName);
          else r.addedNodes.forEach((n) => walk(n));
        }
      });
      observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS, "href"] });
    };
    start();

    // Les liens internes restent dans la langue choisie (y compris ceux gérés par le routeur).
    const onClick = (e: MouseEvent) => {
      if (locale === DEFAULT_LOCALE) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.getAttribute("target") && a.getAttribute("target") !== "_self") || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!isInternalPage(href)) return;
      const target = localizeHref(href, locale);
      const here = window.location.pathname + window.location.search;
      e.preventDefault();
      if (target.split("#")[0] === here && target.includes("#")) {
        window.location.hash = target.split("#")[1];
        return;
      }
      router.push(target);
    };
    document.addEventListener("click", onClick, true);

    return () => {
      cancelled = true;
      observer?.disconnect();
      document.removeEventListener("click", onClick, true);
    };
  }, [locale, version, router]);

  return null;
}

/** Chemin courant sans préfixe de langue (utile aux composants qui comparent des chemins). */
export function stripLocale(pathname: string) {
  return splitLocale(pathname).path;
}
