"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_LOCALE, normalizeText } from "./locales";

/** État partagé côté navigateur : langue active et dictionnaire chargé. */
type State = { locale: string; dict: Record<string, string>; ready: boolean };

let state: State = { locale: DEFAULT_LOCALE, dict: {}, ready: true };
const listeners = new Set<() => void>();

export function setI18nState(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function getI18nState() {
  return state;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Traduit un texte source français avec le dictionnaire actif (repli : texte d'origine). */
export function translate(source: string, vars?: Record<string, string>) {
  let out = state.dict[normalizeText(source)] ?? source;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
  return out;
}

const serverSnapshot: State = { locale: DEFAULT_LOCALE, dict: {}, ready: true };

/** Hook pour les composants clients : langue active et fonction de traduction. */
export function useI18n() {
  const s = useSyncExternalStore(subscribe, () => state, () => serverSnapshot);
  return {
    locale: s.locale,
    ready: s.ready,
    t: (source: string, vars?: Record<string, string>) => {
      let out = s.dict[normalizeText(source)] ?? source;
      if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
      return out;
    },
  };
}

/** Découpe en mots (avec l'espace qui suit), y compris pour les langues écrites sans espaces. */
export function splitWords(text: string, locale: string): string[] {
  if (/\s/.test(text.trim()) || typeof Intl === "undefined" || !("Segmenter" in Intl)) return text.split(" ").map((w) => `${w} `);
  const seg = new Intl.Segmenter(locale, { granularity: "word" });
  return Array.from(seg.segment(text), (s) => s.segment);
}
