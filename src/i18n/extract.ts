import { isTranslatable, normalizeText } from "./locales";

/** Mêmes exclusions que la traduction à l'écran (i18n-runtime). */
const SKIP = 'script,style,noscript,textarea,code,pre,template,[translate="no"]:not(html),[data-no-translate],.notranslate';

/**
 * Extrait d'un document HTML tous les textes traduisibles, exactement comme le navigateur
 * les découpe (nœuds texte), plus les attributs accessibles et les métadonnées.
 */
export function extractTexts(doc: Document): string[] {
  const out = new Set<string>();
  const add = (v: string | null | undefined) => {
    if (!v) return;
    const s = normalizeText(v);
    if (isTranslatable(s)) out.add(s);
  };
  const tw = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = tw.nextNode())) {
    const parent = (n as Text).parentElement;
    if (!parent || parent.closest(SKIP)) continue;
    add(n.nodeValue);
  }
  doc.body.querySelectorAll("[placeholder],[aria-label],[alt],[title]").forEach((el) => {
    if (el.closest('script,style,noscript,template,[translate="no"]:not(html),[data-no-translate],.notranslate')) return;
    for (const a of ["placeholder", "aria-label", "alt", "title"]) add(el.getAttribute(a));
  });
  // Textes traduits d'un bloc par le composant lui-même (ex. phrase animée mot à mot)
  doc.body.querySelectorAll("[data-i18n-source]").forEach((el) => add(el.getAttribute("data-i18n-source")));
  // Métadonnées (titre de page, description, réseaux sociaux)
  add(doc.querySelector('meta[property="og:title"]')?.getAttribute("content"));
  add(doc.querySelector('meta[name="description"]')?.getAttribute("content"));
  add(doc.querySelector('meta[property="og:description"]')?.getAttribute("content"));
  const title = doc.title.replace(/\s*\|\s*KlyroIA\s*$/, "");
  add(title);
  return [...out];
}
