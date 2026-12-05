"use server";

import bcrypt from "bcryptjs";
import { and, count, eq, gt, lt, ne, or } from "drizzle-orm";
import { sendLoginAlert } from "@/lib/mail";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { getEntity, type Field } from "@/lib/admin/entities";
import { ICON_NAMES } from "@/components/ui/icon";
import { SETTINGS_GROUPS } from "@/content/defaults";
import { rateLimit } from "@/lib/rate-limit";
import { getClientInfo } from "@/lib/request";
import { slugify } from "@/lib/utils";

let dummyHash: string | null = null;
const getDummyHash = async () => (dummyHash ??= await bcrypt.hash("klyroia-dummy-password", 12));

export type FormState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; email?: string };

/* ───────────────────────── Authentification ───────────────────────── */

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const { ipHash, userAgent } = await getClientInfo();
  const locked = { email, error: "Trop de tentatives de connexion. Par sécurité, l'accès est bloqué pendant 15 minutes." };
  if (!rateLimit(`login:${ipHash}`, 8, 15 * 60 * 1000).ok || !rateLimit(`login:${email}`, 8, 15 * 60 * 1000).ok) return locked;
  if (!email || !password) return { email, error: "Saisissez votre e-mail et votre mot de passe." };

  // Blocage enregistré en base (valable sur tous les serveurs) : 5 échecs en 15 minutes,
  // pour ce compte ou depuis cette adresse, bloquent la connexion pendant 15 minutes.
  try {
    const since = new Date(Date.now() - 15 * 60 * 1000);
    const [{ n }] = await db
      .select({ n: count() })
      .from(schema.loginAttempts)
      .where(and(eq(schema.loginAttempts.success, false), gt(schema.loginAttempts.createdAt, since), or(eq(schema.loginAttempts.email, email), eq(schema.loginAttempts.ipHash, ipHash))));
    if (Number(n) >= 5) return locked;
  } catch (err) {
    console.error("[login] contrôle des tentatives impossible", err);
  }

  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  // Comparaison systématique pour ne pas révéler l'existence du compte par le temps de réponse.
  const valid = await bcrypt.compare(password, user?.passwordHash ?? (await getDummyHash()));
  const success = Boolean(user && valid && user.active);
  await db
    .insert(schema.loginAttempts)
    .values({ email: email.slice(0, 160), ipHash, success })
    .catch((err) => console.error("[login] tentative non enregistrée", err));
  if (Math.random() < 0.02) await db.delete(schema.loginAttempts).where(lt(schema.loginAttempts.createdAt, new Date(Date.now() - 30 * 864e5))).catch(() => {});
  if (!user || !valid || !user.active) return { email, error: "Identifiants incorrects." };

  const now = new Date();
  await db.update(schema.users).set({ lastLoginAt: now }).where(eq(schema.users.id, user.id));
  // Alerte au titulaire du compte (non bloquante pour la connexion).
  await sendLoginAlert({ name: user.name, email: user.email }, now, describeDevice(userAgent)).catch((err) =>
    console.error("[login] alerte de connexion non envoyée", err),
  );
  await createSession({ sub: user.id, email: user.email, name: user.name, role: user.role });
  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

/** Description lisible de l'appareil (navigateur et système), sans donnée identifiante. */
function describeDevice(ua: string) {
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Navigateur inconnu";
  const os = /iPhone|iPad/.test(ua) ? "iPhone / iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "système inconnu";
  return `${browser} sur ${os}`;
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ───────────────────────── Contenus génériques ───────────────────────── */

function parseField(field: Field, raw: FormDataEntryValue | null): { value?: unknown; error?: string } {
  const str = typeof raw === "string" ? raw.trim() : "";
  switch (field.type) {
    case "boolean":
      return { value: raw === "on" };
    case "number": {
      if (!str) return { value: field.name === "year" ? null : 0 };
      const n = Number(str);
      if (!Number.isInteger(n) || n < -100000 || n > 100000) return { error: "Nombre entier attendu." };
      return { value: n };
    }
    case "list":
    case "images": {
      const items = str.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 60);
      if (field.type === "images") {
        const bad = items.find((u) => !/^(https:\/\/|\/media\/|\/brand\/)/.test(u));
        if (bad) return { error: `Adresse d'image invalide : ${bad}` };
      }
      return { value: items };
    }
    case "url":
    case "image":
      if (str && !/^(https?:\/\/|\/)/.test(str)) return { error: "Adresse invalide (doit commencer par https:// ou /)." };
      if (str.length > 500) return { error: "Adresse trop longue." };
      return { value: str };
    case "icon":
      return { value: ICON_NAMES.includes(str) ? str : "spark" };
    case "select":
      if (str && field.options && !field.options.includes(str)) return { error: "Valeur non autorisée." };
      return { value: str };
    default: {
      if (field.required && !str) return { error: "Champ obligatoire." };
      const max = field.max ?? (field.type === "markdown" ? 50000 : field.type === "textarea" ? 5000 : 300);
      if (str.length > max) return { error: `${max} caractères maximum.` };
      return { value: str };
    }
  }
}

export async function saveEntity(entityKey: string, id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const entity = getEntity(entityKey);
  if (!entity) return { error: "Type de contenu inconnu." };

  const values: Record<string, unknown> = {};
  const fieldErrors: Record<string, string> = {};
  for (const field of entity.fields) {
    if (field.type === "slug") continue;
    const { value, error } = parseField(field, formData.get(field.name));
    if (error) fieldErrors[field.name] = error;
    else values[field.name] = value;
  }
  const slug = slugify(String(formData.get("slug") ?? "") || String(values[entity.titleField] ?? ""));
  if (!slug) fieldErrors.slug = "Adresse invalide.";
  if (Object.keys(fieldErrors).length) return { error: "Merci de corriger les champs indiqués.", fieldErrors };
  values.slug = slug;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = entity.table as any;
  const clash = await db
    .select({ id: table.id })
    .from(table)
    .where(id ? and(eq(table.slug, slug), ne(table.id, id)) : eq(table.slug, slug))
    .limit(1);
  if (clash.length) return { error: "Cette adresse (slug) est déjà utilisée.", fieldErrors: { slug: "Déjà utilisée." } };

  if (entityKey === "blog") {
    const [current] = id ? await db.select({ publishedAt: table.publishedAt }).from(table).where(eq(table.id, id)) : [];
    if (values.published && !current?.publishedAt) values.publishedAt = new Date();
  }

  try {
    if (id) await db.update(table).set(values).where(eq(table.id, id));
    else await db.insert(table).values(values);
  } catch (err) {
    console.error("[admin] enregistrement", err);
    return { error: "Enregistrement impossible. Vérifiez les informations saisies." };
  }
  revalidatePath("/", "layout");
  redirect(`/admin/contenus/${entityKey}?ok=1`);
}

export async function deleteEntity(entityKey: string, id: string) {
  await requireUser();
  const entity = getEntity(entityKey);
  if (!entity) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = entity.table as any;
  await db.delete(table).where(eq(table.id, id));
  revalidatePath("/", "layout");
  redirect(`/admin/contenus/${entityKey}?supprime=1`);
}

export async function togglePublished(entityKey: string, id: string, published: boolean) {
  await requireUser();
  const entity = getEntity(entityKey);
  if (!entity) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = entity.table as any;
  const values: Record<string, unknown> = { published };
  if (entityKey === "blog" && published) {
    const [row] = await db.select({ publishedAt: table.publishedAt }).from(table).where(eq(table.id, id));
    if (!row?.publishedAt) values.publishedAt = new Date();
  }
  await db.update(table).set(values).where(eq(table.id, id));
  revalidatePath("/", "layout");
}

/* ───────────────────────── Demandes de contact ───────────────────────── */

const statusSchema = z.enum(["NEW", "IN_PROGRESS", "DONE", "ARCHIVED"]);

export async function updateRequest(id: string, formData: FormData) {
  await requireUser();
  const status = statusSchema.safeParse(formData.get("status"));
  const notes = String(formData.get("notes") ?? "").slice(0, 5000);
  await db
    .update(schema.contactRequests)
    .set({ ...(status.success ? { status: status.data } : {}), notes })
    .where(eq(schema.contactRequests.id, id));
  revalidatePath("/admin", "layout");
  redirect(`/admin/demandes/${id}?ok=1`);
}

export async function markRequestRead(id: string) {
  await requireUser();
  await db
    .update(schema.contactRequests)
    .set({ status: "IN_PROGRESS" })
    .where(and(eq(schema.contactRequests.id, id), eq(schema.contactRequests.status, "NEW")));
}

export async function deleteRequest(id: string) {
  await requireUser("ADMIN");
  await db.delete(schema.contactRequests).where(eq(schema.contactRequests.id, id));
  revalidatePath("/admin", "layout");
  redirect("/admin/demandes?supprime=1");
}

/* ───────────────────────── Paramètres ───────────────────────── */

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser("ADMIN");
  const keys = SETTINGS_GROUPS.flatMap((g) => g.keys.map((k) => k.key));
  const rows = keys.map((key) => ({ key, value: String(formData.get(key) ?? "").trim().slice(0, 5000) }));
  for (const r of rows) {
    if (r.key.startsWith("social.") && r.value && !/^https:\/\//.test(r.value)) return { error: `Lien invalide pour ${r.key} (https:// requis).` };
    if (r.key === "company.email" && r.value && !z.string().email().safeParse(r.value).success) return { error: "Adresse e-mail invalide." };
    if (r.key === "company.whatsapp") r.value = r.value.replace(/\D/g, "");
    if (r.key === "about.founderPhoto" && r.value && !/^(\/media\/|\/images\/|https:\/\/)/.test(r.value)) return { error: "Photo du fondateur : adresse /media/…, /images/… ou https://… attendue." };
  }
  for (const r of rows) {
    await db.insert(schema.settings).values(r).onConflictDoUpdate({ target: schema.settings.key, set: { value: r.value } });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/* ───────────────────────── Utilisateurs ───────────────────────── */

const passwordSchema = z.string().min(12, "Le mot de passe doit contenir au moins 12 caractères.").max(200);

export async function createUser(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser("ADMIN");
  const parsed = z
    .object({
      name: z.string().trim().min(2, "Nom requis.").max(100),
      email: z.string().trim().toLowerCase().email("E-mail invalide."),
      role: z.enum(["ADMIN", "EDITOR"]),
      password: passwordSchema,
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const exists = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, parsed.data.email));
  if (exists.length) return { error: "Un compte existe déjà avec cet e-mail." };
  await db.insert(schema.users).values({
    name: parsed.data.name,
    email: parsed.data.email,
    role: parsed.data.role,
    passwordHash: await bcrypt.hash(parsed.data.password, 12),
  });
  revalidatePath("/admin/utilisateurs");
  return { ok: true };
}

export async function updateUser(id: string, formData: FormData) {
  const me = await requireUser("ADMIN");
  const role = z.enum(["ADMIN", "EDITOR"]).safeParse(formData.get("role"));
  const active = formData.get("active") === "on";
  if (id === me.id && (!active || (role.success && role.data !== "ADMIN"))) {
    redirect("/admin/utilisateurs?erreur=soi-meme");
  }
  await db
    .update(schema.users)
    .set({ active, ...(role.success ? { role: role.data } : {}) })
    .where(eq(schema.users.id, id));
  revalidatePath("/admin/utilisateurs");
  redirect("/admin/utilisateurs?ok=1");
}

export async function resetUserPassword(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser("ADMIN");
  const pw = passwordSchema.safeParse(formData.get("password"));
  if (!pw.success) return { error: pw.error.issues[0].message };
  await db.update(schema.users).set({ passwordHash: await bcrypt.hash(pw.data, 12) }).where(eq(schema.users.id, id));
  return { ok: true };
}

export async function changeOwnPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireUser();
  const current = String(formData.get("current") ?? "");
  const next = passwordSchema.safeParse(formData.get("password"));
  if (!next.success) return { error: next.error.issues[0].message };
  if (formData.get("password") !== formData.get("confirm")) return { error: "Les deux mots de passe ne correspondent pas." };
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, me.id));
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return { error: "Mot de passe actuel incorrect." };
  await db.update(schema.users).set({ passwordHash: await bcrypt.hash(next.data, 12) }).where(eq(schema.users.id, me.id));
  return { ok: true };
}

/* ───────────────────────── Médiathèque ───────────────────────── */

const ALLOWED_MIME = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];
const MAX_BYTES = 4 * 1024 * 1024; // par envoi (limite des fonctions Vercel : 4,5 Mo par requête)

function sniffMime(buf: Buffer) {
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "image/webp";
  if (buf.subarray(0, 3).toString() === "GIF") return "image/gif";
  if (buf.subarray(4, 12).toString().startsWith("ftypavi")) return "image/avif";
  return null;
}

export async function uploadMedia(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { error: "Sélectionnez au moins une image." };
  const total = files.reduce((n, f) => n + f.size, 0);
  if (total > MAX_BYTES) return { error: "Les images dépassent 4 Mo au total. Envoyez-les en plusieurs fois ou réduisez leur taille." };
  for (const file of files.slice(0, 10)) {
    if (file.size > MAX_BYTES) return { error: `${file.name} dépasse 4 Mo.` };
    const buf = Buffer.from(await file.arrayBuffer());
    const mime = sniffMime(buf);
    if (!mime || !ALLOWED_MIME.includes(mime)) return { error: `${file.name} : format non pris en charge (PNG, JPEG, WebP, GIF, AVIF).` };
    await db.insert(schema.media).values({ filename: file.name.slice(0, 200), mimeType: mime, size: buf.length, data: buf });
  }
  revalidatePath("/admin/medias");
  return { ok: true };
}

export async function deleteMedia(id: string) {
  await requireUser();
  await db.delete(schema.media).where(eq(schema.media.id, id));
  revalidatePath("/admin/medias");
}

/* ───────────────────────── Assistant IA : test réel de connexion ───────────────────────── */

export type AgentTestState = FormState & {
  model?: string;
  requestId?: string;
  reply?: string;
  inputTokens?: number;
  outputTokens?: number;
  durationMs?: number;
};

export async function testAgentConnection(_prev: AgentTestState): Promise<AgentTestState> {
  await requireUser("ADMIN");
  const { AGENT_MODEL, classifyAgentError, errorRequestId, logAgentCall, ERROR_LABELS } = await import("@/lib/agent/usage");
  if (!process.env.ANTHROPIC_API_KEY) {
    await logAgentCall({ source: "test-admin", status: "error", errorType: "not_configured" });
    return { error: "La variable ANTHROPIC_API_KEY n'est pas configurée sur le serveur." };
  }
  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic();
  const started = Date.now();
  try {
    const { data: msg, request_id } = await client.messages
      .create({
        model: AGENT_MODEL,
        max_tokens: 1000,
        output_config: { effort: "low" },
        messages: [{ role: "user", content: "Test de connexion du site KlyroIA. Réponds en une phrase courte, en français, pour confirmer que tu fonctionnes." }],
      })
      .withResponse();
    const reply = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    await logAgentCall({
      source: "test-admin",
      status: msg.stop_reason === "refusal" ? "refusal" : "ok",
      model: msg.model,
      requestId: request_id ?? "",
      inputTokens: msg.usage.input_tokens,
      outputTokens: msg.usage.output_tokens,
      cacheReadTokens: msg.usage.cache_read_input_tokens ?? 0,
      cacheWriteTokens: msg.usage.cache_creation_input_tokens ?? 0,
      durationMs: Date.now() - started,
      stopReason: msg.stop_reason ?? "",
      turns: 1,
    });
    revalidatePath("/admin/assistant");
    return { ok: true, model: msg.model, requestId: request_id ?? "", reply, inputTokens: msg.usage.input_tokens, outputTokens: msg.usage.output_tokens, durationMs: Date.now() - started };
  } catch (err) {
    const { type, status } = classifyAgentError(err);
    await logAgentCall({ source: "test-admin", status: "error", requestId: errorRequestId(err), errorType: type, errorStatus: status, durationMs: Date.now() - started, turns: 1 });
    revalidatePath("/admin/assistant");
    return { error: `${ERROR_LABELS[type] ?? type}${status ? ` (code ${status})` : ""}.` };
  }
}
