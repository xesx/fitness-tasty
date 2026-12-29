BEGIN;

LOCK TABLE "user_indicators" IN SHARE ROW EXCLUSIVE MODE;

-- Оставляем значение, которое API показывал за день до миграции.
WITH ranked AS (
    SELECT "id", ROW_NUMBER() OVER (
        PARTITION BY "user_id", "type", "date"
        ORDER BY "created_at" DESC, "id" DESC
    ) AS position
    FROM "user_indicators"
)
DELETE FROM "user_indicators" AS indicators
USING ranked
WHERE indicators."id" = ranked."id" AND ranked.position > 1;

CREATE UNIQUE INDEX "user_indicators_user_id_type_date_key"
    ON "user_indicators"("user_id", "type", "date");

DROP INDEX "user_indicators_user_id_type_created_at_idx";

COMMIT;
