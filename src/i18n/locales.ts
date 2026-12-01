/**
 * Langues prises en charge par le site. Code isomorphe (serveur, proxy et navigateur).
 *
 * Ajouter une langue : ajouter une entrée ci-dessous, puis lancer la génération des
 * traductions depuis l'administration (Administration → Traductions).
 */
export type LocaleInfo = {
  /** Code utilisé dans les URL (/en/…, /zh-cn/…). */
  code: string;
  /** Nom de la langue dans la langue elle-même. */
  native: string;
  /** Nom français (administration). */
  french: string;
  /** Code BCP 47 utilisé pour <html lang> et hreflang. */
  hreflang: string;
  /** Locale Open Graph. */
  og: string;
  dir: "ltr" | "rtl";
};

export const LOCALE_LIST: LocaleInfo[] = [
  { code: "fr", native: "Français", french: "Français", hreflang: "fr", og: "fr_FR", dir: "ltr" },
  { code: "en", native: "English", french: "Anglais", hreflang: "en", og: "en_US", dir: "ltr" },
  { code: "es", native: "Español", french: "Espagnol", hreflang: "es", og: "es_ES", dir: "ltr" },
  { code: "pt", native: "Português", french: "Portugais", hreflang: "pt", og: "pt_PT", dir: "ltr" },
  { code: "de", native: "Deutsch", french: "Allemand", hreflang: "de", og: "de_DE", dir: "ltr" },
  { code: "it", native: "Italiano", french: "Italien", hreflang: "it", og: "it_IT", dir: "ltr" },
  { code: "nl", native: "Nederlands", french: "Néerlandais", hreflang: "nl", og: "nl_NL", dir: "ltr" },
  { code: "zh-cn", native: "简体中文", french: "Chinois simplifié", hreflang: "zh-Hans", og: "zh_CN", dir: "ltr" },
  { code: "zh-tw", native: "繁體中文", french: "Chinois traditionnel", hreflang: "zh-Hant", og: "zh_TW", dir: "ltr" },
  { code: "ja", native: "日本語", french: "Japonais", hreflang: "ja", og: "ja_JP", dir: "ltr" },
  { code: "ko", native: "한국어", french: "Coréen", hreflang: "ko", og: "ko_KR", dir: "ltr" },
  { code: "hi", native: "हिन्दी", french: "Hindi", hreflang: "hi", og: "hi_IN", dir: "ltr" },
  { code: "ar", native: "العربية", french: "Arabe", hreflang: "ar", og: "ar_AR", dir: "rtl" },
  { code: "ru", native: "Русский", french: "Russe", hreflang: "ru", og: "ru_RU", dir: "ltr" },
  { code: "tr", native: "Türkçe", french: "Turc", hreflang: "tr", og: "tr_TR", dir: "ltr" },
  { code: "sw", native: "Kiswahili", french: "Swahili", hreflang: "sw", og: "sw_KE", dir: "ltr" },
  { code: "ln", native: "Lingála", french: "Lingala", hreflang: "ln", og: "ln_CD", dir: "ltr" },
  { code: "wo", native: "Wolof", french: "Wolof", hreflang: "wo", og: "wo_SN", dir: "ltr" },
  { code: "id", native: "Bahasa Indonesia", french: "Indonésien", hreflang: "id", og: "id_ID", dir: "ltr" },
  { code: "bn", native: "বাংলা", french: "Bengali", hreflang: "bn", og: "bn_BD", dir: "ltr" },
  { code: "ur", native: "اردو", french: "Ourdou", hreflang: "ur", og: "ur_PK", dir: "rtl" },
  { code: "he", native: "עברית", french: "Hébreu", hreflang: "he", og: "he_IL", dir: "rtl" },
  { code: "fa", native: "فارسی", french: "Persan", hreflang: "fa", og: "fa_IR", dir: "rtl" },
  { code: "pl", native: "Polski", french: "Polonais", hreflang: "pl", og: "pl_PL", dir: "ltr" },
  { code: "uk", native: "Українська", french: "Ukrainien", hreflang: "uk", og: "uk_UA", dir: "ltr" },
  { code: "vi", native: "Tiếng Việt", french: "Vietnamien", hreflang: "vi", og: "vi_VN", dir: "ltr" },
  { code: "th", native: "ไทย", french: "Thaï", hreflang: "th", og: "th_TH", dir: "ltr" },
  { code: "ro", native: "Română", french: "Roumain", hreflang: "ro", og: "ro_RO", dir: "ltr" },
  { code: "el", native: "Ελληνικά", french: "Grec", hreflang: "el", og: "el_GR", dir: "ltr" },
  { code: "sv", native: "Svenska", french: "Suédois", hreflang: "sv", og: "sv_SE", dir: "ltr" },
  { code: "am", native: "አማርኛ", french: "Amharique", hreflang: "am", og: "am_ET", dir: "ltr" },
  { code: "ha", native: "Hausa", french: "Haoussa", hreflang: "ha", og: "ha_NG", dir: "ltr" },
  { code: "yo", native: "Yorùbá", french: "Yoruba", hreflang: "yo", og: "yo_NG", dir: "ltr" },
];

export const DEFAULT_LOCALE = "fr";
/** Cookie mémorisant le choix manuel du visiteur (prioritaire sur la détection). */
export const LOCALE_COOKIE = "klyroia_lang";
/** En-tête interne transmis par le proxy aux pages. */
export const LOCALE_HEADER = "x-klyroia-locale";

const BY_CODE = new Map(LOCALE_LIST.map((l) => [l.code, l]));
export const LOCALE_CODES = LOCALE_LIST.map((l) => l.code);

export function isLocale(code: string | null | undefined): code is string {
  return !!code && BY_CODE.has(code);
}

export function localeInfo(code: string | null | undefined): LocaleInfo {
  return BY_CODE.get(code || "") ?? BY_CODE.get(DEFAULT_LOCALE)!;
}

/** Sépare le préfixe de langue d'un chemin : « /en/services » → { locale: "en", path: "/services" }. */
export function splitLocale(pathname: string): { locale: string; path: string } {
  const m = pathname.match(/^\/([a-z]{2}(?:-[a-z]{2})?)(?=\/|$)(.*)$/);
  if (m && isLocale(m[1]) && m[1] !== DEFAULT_LOCALE) return { locale: m[1], path: m[2] || "/" };
  return { locale: DEFAULT_LOCALE, path: pathname || "/" };
}

/** Chemin public d'une page dans une langue : « /services » + en → « /en/services ». */
export function localizePath(path: string, locale: string): string {
  const clean = splitLocale(path.startsWith("/") ? path : `/${path}`).path;
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Choisit la meilleure langue prise en charge à partir de l'en-tête Accept-Language. */
export function matchAcceptLanguage(header: string | null | undefined): string | null {
  if (!header) return null;
  const prefs = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { tag: tag.trim(), q: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .filter((p) => p.tag && p.tag !== "*" && p.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of prefs) {
    if (tag.startsWith("zh")) {
      return /(-tw|-hk|-mo|-hant)/.test(tag) ? "zh-tw" : "zh-cn";
    }
    if (BY_CODE.has(tag)) return tag;
    const base = tag.split("-")[0];
    if (base === "iw") return "he";
    if (BY_CODE.has(base)) return base;
  }
  return null;
}

/** Normalisation commune des textes (clé de dictionnaire). */
export function normalizeText(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

/** Un texte mérite-t-il une traduction ? (au moins une lettre, hors URL/e-mail seuls) */
export function isTranslatable(s: string): boolean {
  if (s.length < 2 || s.length > 4000) return false;
  if (!/\p{L}/u.test(s)) return false;
  if (/^(https?:\/\/|www\.)\S+$/i.test(s) || /^\S+@\S+\.\S+$/.test(s)) return false;
  return true;
}
