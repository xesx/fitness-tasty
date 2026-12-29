BEGIN;

ALTER TABLE "user_diary_usage"
    DROP COLUMN "date",
    DROP COLUMN "entries",
    DROP COLUMN "photo_bytes",
    ADD COLUMN "creations" TIMESTAMPTZ(3)[] NOT NULL DEFAULT '{}';

-- Время создания записей хранится в UTC. Дату, выбранную в дневнике, не учитываем.
WITH recent AS (
    SELECT "user_id", "created_at",
           ROW_NUMBER() OVER (PARTITION BY "user_id" ORDER BY "created_at" DESC) AS position
    FROM "user_diary_entries"
    WHERE "created_at" > (CURRENT_TIMESTAMP AT TIME ZONE 'UTC') - INTERVAL '24 hours'
)
INSERT INTO "user_diary_usage" ("user_id", "creations")
SELECT "user_id", array_agg("created_at" AT TIME ZONE 'UTC' ORDER BY "created_at" DESC)
FROM recent
WHERE position <= 15
GROUP BY "user_id"
ON CONFLICT ("user_id") DO UPDATE SET "creations" = EXCLUDED."creations";

ALTER TABLE "user_diary_usage" ALTER COLUMN "creations" DROP DEFAULT;

COMMIT;
