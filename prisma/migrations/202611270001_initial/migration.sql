CREATE TYPE "FlockStatus" AS ENUM ('ACTIVE', 'CLOSED');
CREATE TYPE "EggCategory" AS ENUM ('UTUH', 'PECAH', 'REJECT');

CREATE TABLE "farms" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" VARCHAR(150) NOT NULL,
  "code" VARCHAR(60) NOT NULL UNIQUE,
  "timezone" VARCHAR(80) NOT NULL DEFAULT 'Asia/Jakarta',
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "users" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "farm_id" UUID NOT NULL UNIQUE REFERENCES "farms"("id") ON DELETE RESTRICT,
  "name" VARCHAR(100) NOT NULL,
  "email" VARCHAR(320) NOT NULL UNIQUE,
  "password_hash" TEXT NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "sessions" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "token_hash" CHAR(64) NOT NULL UNIQUE,
  "user_agent" VARCHAR(500),
  "expires_at" TIMESTAMPTZ(3) NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "sessions_user_id_idx" ON "sessions"("user_id");
CREATE INDEX "sessions_expires_at_idx" ON "sessions"("expires_at");

CREATE TABLE "auth_login_attempts" (
  "key_hash" CHAR(64) PRIMARY KEY,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "last_attempt_at" TIMESTAMPTZ(3) NOT NULL,
  "locked_until" TIMESTAMPTZ(3)
);
CREATE INDEX "auth_login_attempts_locked_until_idx" ON "auth_login_attempts"("locked_until");

CREATE TABLE "character_profiles" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
  "display_name" VARCHAR(32) NOT NULL,
  "skin_tone" VARCHAR(30) NOT NULL DEFAULT 'warm',
  "hair_style" VARCHAR(30) NOT NULL DEFAULT 'short',
  "hair_color" VARCHAR(30) NOT NULL DEFAULT 'black',
  "top_color" VARCHAR(30) NOT NULL DEFAULT 'forest',
  "trouser_color" VARCHAR(30) NOT NULL DEFAULT 'navy',
  "boot_color" VARCHAR(30) NOT NULL DEFAULT 'brown',
  "headwear" VARCHAR(30) NOT NULL DEFAULT 'straw-hat',
  "catalog_version" INTEGER NOT NULL DEFAULT 1,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "character_display_name_length" CHECK (char_length(btrim("display_name")) BETWEEN 2 AND 32)
);

CREATE TABLE "poultry_flocks" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "farm_id" UUID NOT NULL REFERENCES "farms"("id") ON DELETE RESTRICT,
  "code" VARCHAR(60) NOT NULL,
  "name" VARCHAR(150) NOT NULL,
  "start_date" DATE NOT NULL,
  "initial_population" BIGINT NOT NULL,
  "arrival_age_week" INTEGER NOT NULL DEFAULT 13,
  "location" VARCHAR(255) NOT NULL,
  "status" "FlockStatus" NOT NULL DEFAULT 'ACTIVE',
  "closed_at" DATE,
  "closure_reason" TEXT,
  "notes" TEXT,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "poultry_flocks_population" CHECK ("initial_population" > 0),
  CONSTRAINT "poultry_flocks_arrival_age" CHECK ("arrival_age_week" BETWEEN 0 AND 200),
  CONSTRAINT "poultry_flocks_closure" CHECK (("status" = 'ACTIVE' AND "closed_at" IS NULL) OR ("status" = 'CLOSED' AND "closed_at" IS NOT NULL)),
  UNIQUE ("farm_id", "code"),
  UNIQUE ("id", "farm_id")
);
CREATE INDEX "poultry_flocks_farm_id_status_idx" ON "poultry_flocks"("farm_id", "status");

CREATE TABLE "feed_types" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "farm_id" UUID NOT NULL REFERENCES "farms"("id") ON DELETE RESTRICT,
  "code" VARCHAR(60) NOT NULL,
  "name" VARCHAR(150) NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("farm_id", "code"),
  UNIQUE ("farm_id", "name"),
  UNIQUE ("id", "farm_id")
);
CREATE INDEX "feed_types_farm_id_is_active_idx" ON "feed_types"("farm_id", "is_active");

CREATE TABLE "daily_records" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "farm_id" UUID NOT NULL REFERENCES "farms"("id") ON DELETE RESTRICT,
  "flock_id" UUID NOT NULL,
  "record_date" DATE NOT NULL,
  "mortality" BIGINT NOT NULL DEFAULT 0,
  "notes" TEXT,
  "created_by" UUID NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "daily_records_mortality" CHECK ("mortality" >= 0),
  FOREIGN KEY ("flock_id", "farm_id") REFERENCES "poultry_flocks"("id", "farm_id") ON DELETE RESTRICT,
  UNIQUE ("flock_id", "record_date"),
  UNIQUE ("id", "farm_id")
);
CREATE INDEX "daily_records_farm_id_record_date_idx" ON "daily_records"("farm_id", "record_date");

CREATE TABLE "feed_usages" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "farm_id" UUID NOT NULL REFERENCES "farms"("id") ON DELETE RESTRICT,
  "daily_record_id" UUID NOT NULL,
  "feed_type_id" UUID NOT NULL,
  "morning_kg" DECIMAL(14,3) NOT NULL DEFAULT 0,
  "noon_kg" DECIMAL(14,3) NOT NULL DEFAULT 0,
  "evening_kg" DECIMAL(14,3) NOT NULL DEFAULT 0,
  "quantity_kg" DECIMAL(14,3) NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "feed_usages_quantities" CHECK ("morning_kg" >= 0 AND "noon_kg" >= 0 AND "evening_kg" = 0 AND "quantity_kg" = "morning_kg" + "noon_kg" + "evening_kg"),
  FOREIGN KEY ("daily_record_id", "farm_id") REFERENCES "daily_records"("id", "farm_id") ON DELETE CASCADE,
  FOREIGN KEY ("feed_type_id", "farm_id") REFERENCES "feed_types"("id", "farm_id") ON DELETE RESTRICT,
  UNIQUE ("daily_record_id", "feed_type_id")
);
CREATE INDEX "feed_usages_farm_id_idx" ON "feed_usages"("farm_id");

CREATE TABLE "egg_harvests" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "farm_id" UUID NOT NULL REFERENCES "farms"("id") ON DELETE RESTRICT,
  "daily_record_id" UUID NOT NULL,
  "egg_category" "EggCategory" NOT NULL,
  "weight_kg" DECIMAL(14,3) NOT NULL DEFAULT 0,
  "quantity_pieces" BIGINT NOT NULL DEFAULT 0,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "egg_harvests_quantities" CHECK ("weight_kg" >= 0 AND "quantity_pieces" >= 0),
  FOREIGN KEY ("daily_record_id", "farm_id") REFERENCES "daily_records"("id", "farm_id") ON DELETE CASCADE,
  UNIQUE ("daily_record_id", "egg_category")
);
CREATE INDEX "egg_harvests_farm_id_idx" ON "egg_harvests"("farm_id");
