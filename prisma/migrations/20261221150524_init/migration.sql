-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "EnumUserAttributeKey" AS ENUM ('not_comfirmed_email', 'agree_to_proc_personal_data', 'agree_to_receive_promo');

-- CreateEnum
CREATE TYPE "EnumDiaryEntryType" AS ENUM ('MEAL', 'HUNGER', 'THOUGHT');

-- CreateEnum
CREATE TYPE "EnumMealType" AS ENUM ('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK');

-- CreateTable
CREATE TABLE "admins" (
    "id" SERIAL NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "middle_name" TEXT,
    "photo" TEXT,
    "phone" TEXT,
    "telegram_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT,
    "middle_name" TEXT,
    "photo" TEXT,
    "phone" TEXT,
    "telegram_id" TEXT,
    "max_id" TEXT,
    "birth_date" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_attributes" (
    "user_id" INTEGER NOT NULL,
    "key" "EnumUserAttributeKey" NOT NULL,
    "value" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_attributes_pkey" PRIMARY KEY ("user_id","key")
);

-- CreateTable
CREATE TABLE "user_email_confirmations" (
    "user_id" INTEGER NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_email_confirmations_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "user_passwords" (
    "user_id" INTEGER NOT NULL,
    "password_hash" TEXT NOT NULL,

    CONSTRAINT "user_passwords_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "user_auth_sessions" (
    "token_hash" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_auth_sessions_pkey" PRIMARY KEY ("token_hash")
);

-- CreateTable
CREATE TABLE "user_indicators" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "date" DATE NOT NULL,
    "type" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "comment" TEXT,

    CONSTRAINT "user_indicators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_diary_entries" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" "EnumDiaryEntryType" NOT NULL,
    "datetime" TIMESTAMPTZ(3) NOT NULL,
    "comment" TEXT,

    CONSTRAINT "user_diary_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_diary_meals" (
    "entry_id" INTEGER NOT NULL,
    "meal_type" "EnumMealType" NOT NULL,
    "food" TEXT NOT NULL,
    "photo" TEXT,
    "hunger_level_before" SMALLINT,
    "fullness_level_after" SMALLINT,
    "context" JSONB,

    CONSTRAINT "user_diary_meals_pkey" PRIMARY KEY ("entry_id")
);

-- CreateTable
CREATE TABLE "user_diary_hungers" (
    "entry_id" INTEGER NOT NULL,
    "hunger_level" SMALLINT NOT NULL,
    "reasons" JSONB,

    CONSTRAINT "user_diary_hungers_pkey" PRIMARY KEY ("entry_id")
);

-- CreateTable
CREATE TABLE "user_diary_thoughts" (
    "entry_id" INTEGER NOT NULL,
    "mood" TEXT,
    "comment" TEXT NOT NULL,

    CONSTRAINT "user_diary_thoughts_pkey" PRIMARY KEY ("entry_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_email_confirmations_token_hash_key" ON "user_email_confirmations"("token_hash");

-- CreateIndex
CREATE INDEX "user_auth_sessions_user_id_expires_at_idx" ON "user_auth_sessions"("user_id", "expires_at");

-- CreateIndex
CREATE INDEX "user_indicators_user_id_type_created_at_idx" ON "user_indicators"("user_id", "type", "created_at");

-- CreateIndex
CREATE INDEX "user_diary_entries_user_id_datetime_idx" ON "user_diary_entries"("user_id", "datetime");

-- AddForeignKey
ALTER TABLE "user_attributes" ADD CONSTRAINT "user_attributes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_email_confirmations" ADD CONSTRAINT "user_email_confirmations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_passwords" ADD CONSTRAINT "user_passwords_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_auth_sessions" ADD CONSTRAINT "user_auth_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_indicators" ADD CONSTRAINT "user_indicators_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_diary_entries" ADD CONSTRAINT "user_diary_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_diary_meals" ADD CONSTRAINT "user_diary_meals_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "user_diary_entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_diary_hungers" ADD CONSTRAINT "user_diary_hungers_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "user_diary_entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_diary_thoughts" ADD CONSTRAINT "user_diary_thoughts_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "user_diary_entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;
