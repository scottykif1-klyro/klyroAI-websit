import "server-only";
import { db, schema } from "@/db";

type Level = "info" | "warn" | "error";

/** Journalise dans la console (logs de l'hébergeur) et en base (consultable dans l'administration). */
export async function logEvent(level: Level, source: string, message: string, meta: Record<string, unknown> = {}) {
  const line = `[${source}] ${message}`;
  if (level === "error") console.error(line, meta);
  else if (level === "warn") console.warn(line, meta);
  else console.log(line);
  try {
    await db.insert(schema.systemLogs).values({ level, source, message: message.slice(0, 2000), meta: JSON.parse(JSON.stringify(meta)) });
  } catch (err) {
    console.error("[logger] écriture du journal impossible", err);
  }
}

export function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : String(err);
}
