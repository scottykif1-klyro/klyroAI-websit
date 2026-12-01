"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_LOCALE, localizePath, normalizeText, splitLocale } from "@/i18n/locales";
import { setI18nState } from "@/i18n/client";

declare global {
  interface Window {
    __klyroiaDict?: Promise<{ dict: Record<string, string> } | null>;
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
 * Applique la langue choisie à toute l'interface : textes, attributs accessibles et liens internes.
 * Les pages sont rendues en français par le serveur ; la traduction est appliquée juste après
 * l'hydratation (le contenu reste masqué pendant ce court instant) puis maintenue à chaque
 * mise à jour de l'interface (menus, formulaires, assistant, bandeau cookies…).
 */
export function I18nRuntime({ locale, version }: { locale: string; version: string }) {
  const router = useRouter();

  useEffect(() => {
    if (locale === DEFAULT_LOCALE) {
      setI18nState({ locale, dict: {}, ready: true });
      return;
    }
    setI18nState({ locale, ready: false });
    let dict: Record<string, string> = {};
    let observer: MutationObserver | null = null;
    let cancelled = false;
    const applied = new WeakMap<Node, string>();
    const appliedAttrs = new WeakMap<Element, Map<string, string>>();

    const translateTextNode = (node: Text) => {
      const raw = node.nodeValue;
      if (!raw || applied.get(node) === raw) return;
      const parent = node.parentElement;
      if (!parent || parent.closest(SKIP)) return;
      const tr = dict[normalizeText(raw)];
      if (tr === undefined) return;
      const next = (raw.match(/^\s*/)?.[0] ?? "") + tr + (raw.match(/\s*$/)?.[0] ?? "");
      applied.set(node, next);
      if (next !== raw) node.nodeValue = next;
    };

    const translateAttr = (el: Element, name: string) => {
      const raw = el.getAttribute(name);
      if (!raw) return;
      let done = appliedAttrs.get(el);
      if (done?.get(name) === raw) return;
      if (name === "href") {
        if (!isInternalPage(raw) || el.tagName !== "A") return;
        const next = localizeHref(raw, locale);
        if (!done) appliedAttrs.set(el, (done = new Map()));
        done.set(name, next);
        if (next !== raw) el.setAttribute("href", next);
        return;
      }
      if (el.closest(ATTR_SKIP)) return;
      const tr = dict[normalizeText(raw)];
      if (tr === undefined) return;
      if (!done) appliedAttrs.set(el, (done = new Map()));
      done.set(name, tr);
      if (tr !== raw) el.setAttribute(name, tr);
    };

    const walk = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) return translateTextNode(root as Text);
      if (!(root instanceof Element) && root !== document) return;
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = tw.nextNode())) translateTextNode(n as Text);
      const scope = root instanceof Element ? root : document.documentElement;
      const els = [scope, ...Array.from(scope.querySelectorAll("[placeholder],[aria-label],[alt],[title],a[href]"))];
      for (const el of els) {
        for (const a of ATTRS) if (el.hasAttribute(a)) translateAttr(el, a);
        if (el.tagName === "A") translateAttr(el, "href");
      }
    };

    const reveal = () => document.documentElement.classList.remove("i18n-pending");

    const start = async () => {
      try {
        const data = await (window.__klyroiaDict ?? fetch(`/api/i18n/${locale}?v=${version}`).then((r) => (r.ok ? r.json() : null)));
        dict = data?.dict ?? {};
      } catch {
        dict = {};
      }
      if (cancelled) return;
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
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: [...ATTRS, "href"],
      });
    };
    start();

    // Les liens internes restent dans la langue choisie (y compris ceux gérés par le routeur).
    const onClick = (e: MouseEvent) => {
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
