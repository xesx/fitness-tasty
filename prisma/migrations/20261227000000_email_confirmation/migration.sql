BEGIN;

ALTER TABLE "users" ALTER COLUMN "email" DROP NOT NULL;

-- Для регистраций, созданных до разделения подтверждённых и ожидающих адресов.
UPDATE "users" AS u
SET "email" = NULL
FROM "user_attributes" AS a
WHERE a."user_id" = u."id" AND a."key" = 'not_comfirmed_email' AND a."value" = to_jsonb(u."email");

CREATE UNIQUE INDEX "user_attributes_pending_email_key"
    ON "user_attributes" ("value") WHERE "key" = 'not_comfirmed_email';

CREATE TABLE "user_email_confirmations" (
    "user_id" INTEGER PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "token_hash" TEXT NOT NULL UNIQUE,
    "expires_at" TIMESTAMP(3) NOT NULL
);

COMMIT;
