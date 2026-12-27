-- CreateEnum
CREATE TYPE "EnumUserAttributeKey" AS ENUM ('not_comfirmed_email', 'agree_to_proc_personal_data', 'agree_to_receive_promo');

-- CreateTable
CREATE TABLE "user_attributes" (
    "user_id" INTEGER NOT NULL,
    "key" "EnumUserAttributeKey" NOT NULL,
    "value" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_attributes_pkey" PRIMARY KEY ("user_id", "key")
);

-- AddForeignKey
ALTER TABLE "user_attributes" ADD CONSTRAINT "user_attributes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
