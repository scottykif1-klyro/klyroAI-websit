CREATE TABLE "agent_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"source" text DEFAULT 'site' NOT NULL,
	"status" text NOT NULL,
	"model" text DEFAULT '' NOT NULL,
	"request_id" text DEFAULT '' NOT NULL,
	"input_tokens" integer DEFAULT 0 NOT NULL,
	"output_tokens" integer DEFAULT 0 NOT NULL,
	"cache_read_tokens" integer DEFAULT 0 NOT NULL,
	"cache_write_tokens" integer DEFAULT 0 NOT NULL,
	"duration_ms" integer DEFAULT 0 NOT NULL,
	"stop_reason" text DEFAULT '' NOT NULL,
	"error_type" text DEFAULT '' NOT NULL,
	"error_status" integer,
	"turns" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX "agent_logs_created_idx" ON "agent_logs" USING btree ("created_at");