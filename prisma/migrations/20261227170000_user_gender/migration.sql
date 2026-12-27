CREATE TYPE "EnumUserGender" AS ENUM ('male', 'female');

ALTER TABLE "users" ADD COLUMN "gender" "EnumUserGender";
