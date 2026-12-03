/**
 * Traduction automatique des textes du site par Claude Haiku 5.5.
 * Module sans dépendance au serveur Next : utilisé par l'administration et par le script
 * de génération exécuté à chaque déploiement de production.
 */
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { localeInfo } from "./locales";

export const TRANSLATION_MODEL = "claude-haiku-5-5";
/** Modèle plus capable, utilisé pour reprendre les textes mal traduits (langues moins courantes). */
export const REVIEW_MODEL = "claude-opus-5-5";

const Output = z.object({
  translations: z.array(z.object({ i: z.number().int(), t: z.string() })),
});

export function translationPrompt(locale: string) {
  const l = localeInfo(locale);
  return [
    `Tu es traducteur professionnel. Tu traduis du français vers : ${l.french} (${l.native}, code ${l.hreflang}).`,
    "Les textes proviennent du site web officiel de KlyroIA, entreprise technologique de Kinshasa (RDC) spécialisée en intelligence artificielle, agents IA, automatisation, sites web, logiciels, marketing digital et formation.",
    "Règles :",
    "- Traduction naturelle, fluide et professionnelle, adaptée à un site d'entreprise ; pas de traduction mot à mot.",
    "- Chaque texte DOIT être traduit dans la langue cible, sauf s'il s'agit uniquement d'un nom propre ou d'une marque.",
    "- Ne traduis jamais les noms propres et marques : KlyroIA, Scotty Kif, WhatsApp, Facebook, Instagram, TikTok, LinkedIn, ChatGPT, Claude, Gemini, Google, etc.",
    "- Conserve tels quels les adresses e-mail, numéros de téléphone, liens, chiffres, dates, émojis et marqueurs comme **gras**, {name}, « … ».",
    "- Garde les termes techniques usuels (IA → l'équivalent courant dans la langue cible, CRM, API, SEO…).",
    "- Certains éléments sont des fragments d'une même phrase (mots isolés, débuts ou fins de phrase) : traduis-les de façon cohérente avec leurs voisins, en conservant la ponctuation de début et de fin.",
    "- Respecte la casse d'origine (titre, majuscule initiale, MAJUSCULES) quand la langue cible l'utilise.",
    `- Écris dans l'écriture standard de la langue cible${l.dir === "rtl" ? " (de droite à gauche)" : ""}.`,
    "Réponds uniquement avec l'objet JSON demandé : une entrée { i, t } par texte reçu, avec le même i.",
  ].join("\n");
}

/** Traduit un lot de textes. Retourne les traductions par index d'origine. */
export async function translateTexts(
  client: Anthropic,
  locale: string,
  sources: string[],
  opts: { model?: string; review?: boolean } = {},
): Promise<Map<number, string>> {
  const payload = sources.map((text, i) => ({ i, text }));
  const response = await client.messages.parse({
    model: opts.model ?? TRANSLATION_MODEL,
    max_tokens: 16000,
    output_config: { effort: "low", format: zodOutputFormat(Output) },
    system: opts.review
      ? `${translationPrompt(locale)}\nATTENTION : une première traduction de ces textes était restée en français ou incorrecte. Traduis-les impérativement en ${localeInfo(locale).french} ; ne recopie jamais le texte français (sauf noms propres et marques).`
      : translationPrompt(locale),
    messages: [{ role: "user", content: `Textes à traduire (JSON) :\n${JSON.stringify(payload)}` }],
  });
  if (response.stop_reason === "refusal") throw new Error("Traduction refusée par le modèle pour ce lot.");
  if (response.stop_reason === "max_tokens") throw new Error("Réponse tronquée (lot trop long).");
  const parsed = response.parsed_output;
  if (!parsed) throw new Error("Réponse de traduction illisible.");
  const out = new Map<number, string>();
  for (const { i, t } of parsed.translations) {
    if (Number.isInteger(i) && i >= 0 && i < sources.length && t.trim()) out.set(i, t.trim());
  }
  return out;
}
