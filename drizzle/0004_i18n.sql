CREATE TABLE "i18n_sources" (
	"hash" text PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "translations" (
	"locale" text NOT NULL,
	"hash" text NOT NULL,
	"source" text NOT NULL,
	"text" text NOT NULL,
	"origin" text DEFAULT 'ai' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "translations_locale_hash_pk" PRIMARY KEY("locale","hash")
);
--> statement-breakpoint
ALTER TABLE "contact_requests" ADD COLUMN "locale" text DEFAULT 'fr' NOT NULL;