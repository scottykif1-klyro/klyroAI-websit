import { sql } from "drizzle-orm";
import {
  pgTable,
  uniqueIndex,
  text,
  integer,
  boolean,
  timestamp,
  uuid,
  jsonb,
  pgEnum,
  index,
  customType,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

export const roleEnum = pgEnum("role", ["ADMIN", "EDITOR", "AGENT"]);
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
  ...timestamps,
});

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

/* ═══════════════════════ Agent IA WhatsApp ═══════════════════════ */

/**
 * Configuration des intégrations (WhatsApp Cloud API, Anthropic, agent, notifications).
 * Les valeurs secrètes sont chiffrées (AES-256-GCM) : `value` contient alors le texte chiffré.
 */
export const appConfig = pgTable("app_config", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  secret: boolean("secret").notNull().default(false),
  updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
});

/** Contacts WhatsApp (un par numéro). */
export const waContacts = pgTable("wa_contacts", {
  id: uuid("id").defaultRandom().primaryKey(),
  waId: text("wa_id").notNull().unique(), // numéro au format international, chiffres uniquement
  profileName: text("profile_name").notNull().default(""),
  name: text("name").notNull().default(""), // nom confirmé (CRM / équipe)
  language: text("language").notNull().default(""),
  blocked: boolean("blocked").notNull().default(false),
  lastInboundAt: timestamp("last_inbound_at", { withTimezone: true }),
  ...timestamps,
});

export const conversationStatusEnum = pgEnum("conversation_status", ["ACTIVE", "HANDOFF", "HUMAN", "CLOSED"]);
export const priorityEnum = pgEnum("priority", ["LOW", "NORMAL", "HIGH", "URGENT"]);

/**
 * Conversations. Une seule conversation ouverte par contact.
 * ACTIVE : l'IA répond · HANDOFF : transférée, en attente d'un conseiller (IA en pause)
 * HUMAN : prise en charge par un conseiller (IA en pause) · CLOSED : terminée.
 */
export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    contactId: uuid("contact_id").notNull().references(() => waContacts.id, { onDelete: "cascade" }),
    status: conversationStatusEnum("status").notNull().default("ACTIVE"),
    assignedToId: uuid("assigned_to_id").references(() => users.id, { onDelete: "set null" }),
    handoffReason: text("handoff_reason").notNull().default(""),
    handoffCategory: text("handoff_category").notNull().default(""),
    handoffPriority: priorityEnum("handoff_priority").notNull().default("NORMAL"),
    handoffSummary: text("handoff_summary").notNull().default(""),
    handoffAt: timestamp("handoff_at", { withTimezone: true }),
    humanTakenAt: timestamp("human_taken_at", { withTimezone: true }),
    firstHumanReplyAt: timestamp("first_human_reply_at", { withTimezone: true }),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }).defaultNow().notNull(),
    lastInboundAt: timestamp("last_inbound_at", { withTimezone: true }),
    lastMessagePreview: text("last_message_preview").notNull().default(""),
    unread: integer("unread").notNull().default(0),
    rating: integer("rating"),
    ratingNote: text("rating_note").notNull().default(""),
    ratedById: uuid("rated_by_id").references(() => users.id, { onDelete: "set null" }),
    aiLockUntil: timestamp("ai_lock_until", { withTimezone: true }),
    aiHandledUntil: timestamp("ai_handled_until", { withTimezone: true }),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("conversations_contact_idx").on(t.contactId, t.createdAt),
    // Garantit une seule conversation ouverte par contact, même en cas de messages simultanés.
    uniqueIndex("conversations_open_contact_unique").on(t.contactId).where(sql`${t.status} <> 'CLOSED'`),
    index("conversations_status_idx").on(t.status, t.lastMessageAt),
    index("conversations_assigned_idx").on(t.assignedToId),
  ],
);

export const messageDirectionEnum = pgEnum("message_direction", ["IN", "OUT"]);
export const messageSenderEnum = pgEnum("message_sender", ["CUSTOMER", "AI", "HUMAN", "SYSTEM"]);

/** Messages échangés (entrants et sortants) et événements internes. */
export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
    direction: messageDirectionEnum("direction").notNull(),
    sender: messageSenderEnum("sender").notNull(),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    waMessageId: text("wa_message_id"),
    type: text("type").notNull().default("text"),
    body: text("body").notNull().default(""),
    mediaId: text("media_id").notNull().default(""),
    mediaMime: text("media_mime").notNull().default(""),
    status: text("status").notNull().default("received"), // received | pending | sent | delivered | read | failed | internal
    error: text("error").notNull().default(""),
    latencyMs: integer("latency_ms"),
    flagged: boolean("flagged").notNull().default(false),
    flagNote: text("flag_note").notNull().default(""),
    flaggedById: uuid("flagged_by_id").references(() => users.id, { onDelete: "set null" }),
    waTimestamp: timestamp("wa_timestamp", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("messages_wa_id_unique").on(t.waMessageId),
    index("messages_conversation_idx").on(t.conversationId, t.createdAt),
    index("messages_flagged_idx").on(t.flagged),
  ],
);

export const leadStageEnum = pgEnum("lead_stage", ["NEW", "QUALIFIED", "QUOTE_REQUESTED", "POTENTIAL", "CUSTOMER", "SUPPORT"]);
export const interestEnum = pgEnum("interest_level", ["UNKNOWN", "LOW", "MEDIUM", "HIGH"]);

/** Mini-CRM : une fiche prospect par contact WhatsApp. */
export const leads = pgTable(
  "leads",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    contactId: uuid("contact_id").notNull().unique().references(() => waContacts.id, { onDelete: "cascade" }),
    name: text("name").notNull().default(""),
    email: text("email").notNull().default(""),
    company: text("company").notNull().default(""),
    sector: text("sector").notNull().default(""),
    service: text("service").notNull().default(""),
    budget: text("budget").notNull().default(""),
    interest: interestEnum("interest").notNull().default("UNKNOWN"),
    need: text("need").notNull().default(""),
    stage: leadStageEnum("stage").notNull().default("NEW"),
    notes: text("notes").notNull().default(""),
    ownerId: uuid("owner_id").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [index("leads_stage_idx").on(t.stage, t.updatedAt)],
);

/** Base de connaissances administrable utilisée par l'agent IA. */
export const knowledgeEntries = pgTable(
  "knowledge_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    category: text("category").notNull().default("GENERAL"),
    content: text("content").notNull(),
    source: text("source").notNull().default(""),
    active: boolean("active").notNull().default(true),
    position: integer("position").notNull().default(0),
    updatedById: uuid("updated_by_id").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [index("knowledge_active_idx").on(t.active, t.category)],
);

/** Notifications de l'équipe (transferts, nouveaux prospects, attributions, erreurs). */
export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    type: text("type").notNull(), // HANDOFF | ASSIGNED | NEW_LEAD | ERROR
    title: text("title").notNull(),
    body: text("body").notNull().default(""),
    priority: priorityEnum("priority").notNull().default("NORMAL"),
    conversationId: uuid("conversation_id").references(() => conversations.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }), // null = toute l'équipe
    readBy: jsonb("read_by").$type<string[]>().notNull().default([]),
    emailSent: boolean("email_sent").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("notifications_created_idx").on(t.createdAt)],
);

/** Journal technique (webhook, envois, IA) consultable dans les paramètres. */
export const systemLogs = pgTable(
  "system_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    level: text("level").notNull().default("info"), // info | warn | error
    source: text("source").notNull(),
    message: text("message").notNull(),
    meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("system_logs_created_idx").on(t.createdAt)],
);

export type User = typeof users.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Sector = typeof sectors.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type ContactRequest = typeof contactRequests.$inferSelect;
export type WaContact = typeof waContacts.$inferSelect;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type KnowledgeEntry = typeof knowledgeEntries.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
