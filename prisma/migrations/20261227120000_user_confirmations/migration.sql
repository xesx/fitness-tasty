BEGIN;

CREATE TYPE "EnumUserConfirmationType" AS ENUM ('email');

ALTER TABLE "user_email_confirmations" RENAME TO "user_confirmations";
ALTER TABLE "user_confirmations" RENAME CONSTRAINT "user_email_confirmations_user_id_fkey" TO "user_confirmations_user_id_fkey";
ALTER INDEX "user_email_confirmations_token_hash_key" RENAME TO "user_confirmations_token_hash_key";

ALTER TABLE "user_confirmations"
    ADD COLUMN "type" "EnumUserConfirmationType" NOT NULL DEFAULT 'email',
    DROP CONSTRAINT "user_email_confirmations_pkey",
    ADD CONSTRAINT "user_confirmations_pkey" PRIMARY KEY ("user_id", "type");

ALTER TABLE "user_confirmations" ALTER COLUMN "type" DROP DEFAULT;

COMMIT;
