import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { translateTexts, TRANSLATION_MODEL } from "@/i18n/translate-core";

export { TRANSLATION_MODEL };

/** Traduit un lot de textes (administration). */
export async function translateBatch(locale: string, sources: string[]): Promise<Map<number, string>> {
  return translateTexts(new Anthropic(), locale, sources);
}
