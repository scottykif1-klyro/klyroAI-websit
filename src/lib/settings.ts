import "server-only";
import { cache } from "react";
import { db, schema } from "@/db";
import { DEFAULT_SETTINGS } from "@/content/defaults";

export type SiteSettings = typeof DEFAULT_SETTINGS & Record<string, string>;

/** Paramètres du site : base de données, avec repli sur les valeurs officielles. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const merged: Record<string, string> = { ...DEFAULT_SETTINGS };
  try {
    const rows = await db.select().from(schema.settings);
    for (const row of rows) if (row.value.trim()) merged[row.key] = row.value;
  } catch (err) {
    console.error("[settings] lecture impossible, valeurs par défaut utilisées", err);
  }
  return merged as SiteSettings;
});

export function whatsappLink(settings: Record<string, string>, text?: string) {
  const number = (settings["company.whatsapp"] || "").replace(/\D/g, "");
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${number}${query}`;
}

export function telLink(settings: Record<string, string>) {
  return `tel:${(settings["company.phone"] || "").replace(/[^\d+]/g, "")}`;
}
