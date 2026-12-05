import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  uuid,
  jsonb,
  pgEnum,
  index,
  customType,
  primaryKey,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

export const roleEnum = pgEnum("role", ["ADMIN", "EDITOR"]);
export const requestStatusEnum = pgEnum("request_status", ["NEW", "IN_PROGRESS", "DONE", "ARCHIVED"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
};

/** Comptes de l'espace d'administration. */
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("EDITOR"),
  active: boolean("active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  /** Date de la dernière réinitialisation : les sessions ouvertes avant sont invalidées. */
  passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }),
  ...timestamps,
});

/**
 * Codes de réinitialisation du mot de passe (« Mot de passe oublié »).
 * Le code n'est jamais stocké en clair : seule son empreinte HMAC est conservée.
 */
export const passwordResets = pgTable(
  "password_resets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull(),
    codeHash: text("code_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    attempts: integer("attempts").notNull().default(0),
    usedAt: timestamp("used_at", { withTimezone: true }),
    ipHash: text("ip_hash").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("password_resets_user_idx").on(t.userId, t.createdAt)],
);

/** Paramètres et textes éditables (clé / valeur). */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
});

/** Les 7 catégories de services. */
export const services = pgTable("services", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  icon: text("icon").notNull().default("spark"),
  imageUrl: text("image_url").notNull().default(""),
  summary: text("summary").notNull(),
  description: text("description").notNull().default(""),
  offerings: jsonb("offerings").$type<string[]>().notNull().default([]),
  benefits: jsonb("benefits").$type<string[]>().notNull().default([]),
  useCases: jsonb("use_cases").$type<string[]>().notNull().default([]),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  position: integer("position").notNull().default(0),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

/** Produits et solutions technologiques développés par KlyroIA. */
export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  logoUrl: text("logo_url").notNull().default(""),
  tagline: text("tagline").notNull().default(""),
  summary: text("summary").notNull().default(""),
  description: text("description").notNull().default(""),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  benefits: jsonb("benefits").$type<string[]>().notNull().default([]),
  screenshots: jsonb("screenshots").$type<string[]>().notNull().default([]),
  productUrl: text("product_url").notNull().default(""),
  status: text("status").notNull().default("Bientôt disponible"),
  position: integer("position").notNull().default(0),
  published: boolean("published").notNull().default(false),
  ...timestamps,
});

/** Secteurs d'activité accompagnés. */
export const sectors = pgTable("sectors", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  icon: text("icon").notNull().default("building"),
  imageUrl: text("image_url").notNull().default(""),
  summary: text("summary").notNull(),
  useCases: jsonb("use_cases").$type<string[]>().notNull().default([]),
  position: integer("position").notNull().default(0),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

/** Réalisations (portfolio) — uniquement des projets réels. */
export const projects = pgTable("projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  client: text("client").notNull().default(""),
  category: text("category").notNull().default(""),
  summary: text("summary").notNull().default(""),
  content: text("content").notNull().default(""),
  coverUrl: text("cover_url").notNull().default(""),
  gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
  technologies: jsonb("technologies").$type<string[]>().notNull().default([]),
  projectUrl: text("project_url").notNull().default(""),
  year: integer("year"),
  position: integer("position").notNull().default(0),
  published: boolean("published").notNull().default(false),
  ...timestamps,
});

/** Articles du blog et actualités. */
export const posts = pgTable(
  "posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    category: text("category").notNull().default("Actualités KlyroIA"),
    excerpt: text("excerpt").notNull().default(""),
    content: text("content").notNull().default(""),
    coverUrl: text("cover_url").notNull().default(""),
    author: text("author").notNull().default("L'équipe KlyroIA"),
    seoTitle: text("seo_title").notNull().default(""),
    seoDescription: text("seo_description").notNull().default(""),
    published: boolean("published").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("posts_published_idx").on(t.published, t.publishedAt)],
);

/** Demandes reçues via le formulaire de contact. */
export const contactRequests = pgTable(
  "contact_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull().default(""),
    company: text("company").notNull().default(""),
    service: text("service").notNull().default(""),
    message: text("message").notNull(),
    status: requestStatusEnum("status").notNull().default("NEW"),
    notes: text("notes").notNull().default(""),
    emailSent: boolean("email_sent").notNull().default(false),
    emailError: text("email_error").notNull().default(""),
    ipHash: text("ip_hash").notNull().default(""),
    locale: text("locale").notNull().default("fr"),
    userAgent: text("user_agent").notNull().default(""),
    ...timestamps,
  },
  (t) => [index("contact_status_idx").on(t.status, t.createdAt)],
);

/** Médiathèque : images téléversées depuis l'administration (servies via /media/:id). */
export const media = pgTable("media", {
  id: uuid("id").defaultRandom().primaryKey(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  data: bytea("data").notNull(),
  alt: text("alt").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Journal de l'assistant IA : une ligne par appel à l'API Anthropic.
 * Aucune donnée personnelle : ni contenu des messages, ni adresse IP.
 */
export const agentLogs = pgTable(
  "agent_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    source: text("source").notNull().default("site"), // site | test-admin
    status: text("status").notNull(), // ok | refusal | error | aborted
    model: text("model").notNull().default(""), // modèle confirmé par la réponse d'Anthropic
    requestId: text("request_id").notNull().default(""),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    cacheReadTokens: integer("cache_read_tokens").notNull().default(0),
    cacheWriteTokens: integer("cache_write_tokens").notNull().default(0),
    durationMs: integer("duration_ms").notNull().default(0),
    stopReason: text("stop_reason").notNull().default(""),
    errorType: text("error_type").notNull().default(""),
    errorStatus: integer("error_status"),
    turns: integer("turns").notNull().default(0), // nombre de messages dans la conversation
  },
  (t) => [index("agent_logs_created_idx").on(t.createdAt)],
);

/**
 * Textes sources du site (français) à traduire, collectés depuis les pages publiques.
 * hash = SHA-1 du texte normalisé.
 */
export const i18nSources = pgTable("i18n_sources", {
  hash: text("hash").primaryKey(),
  source: text("source").notNull(),
  seenAt: timestamp("seen_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Traductions des textes du site, par langue. */
export const translations = pgTable(
  "translations",
  {
    locale: text("locale").notNull(),
    hash: text("hash").notNull(),
    source: text("source").notNull(),
    text: text("text").notNull(),
    origin: text("origin").notNull().default("ai"), // ai | manual
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.locale, t.hash] })],
);

/**
 * Mesure d'audience interne, sans cookie : une ligne par page vue.
 * « visitor » est une empreinte anonyme qui change chaque jour (impossible de suivre
 * une personne d'un jour à l'autre) ; aucune adresse IP n'est conservée.
 */
export const pageViews = pgTable(
  "page_views",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    path: text("path").notNull(),
    locale: text("locale").notNull().default("fr"),
    visitor: text("visitor").notNull(),
    referrer: text("referrer").notNull().default(""),
    device: text("device").notNull().default("ordinateur"), // ordinateur | mobile | tablette
    country: text("country").notNull().default(""),
  },
  (t) => [index("page_views_created_idx").on(t.createdAt), index("page_views_visitor_idx").on(t.visitor, t.createdAt)],
);

/**
 * Tentatives de connexion à l'administration (protection contre les essais de mots de passe).
 * Ni mot de passe ni adresse IP en clair : uniquement une empreinte de l'adresse IP.
 */
export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    ipHash: text("ip_hash").notNull().default(""),
    success: boolean("success").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("login_attempts_email_idx").on(t.email, t.createdAt), index("login_attempts_ip_idx").on(t.ipHash, t.createdAt)],
);

export type User = typeof users.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Sector = typeof sectors.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type ContactRequest = typeof contactRequests.$inferSelect;
