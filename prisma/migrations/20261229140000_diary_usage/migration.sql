CREATE TABLE "user_diary_usage" (
    "user_id" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "entries" INTEGER NOT NULL,
    "photo_bytes" INTEGER NOT NULL,

    CONSTRAINT "user_diary_usage_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "user_diary_usage_user_id_fkey" FOREIGN KEY ("user_id")
        REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- В старых записях хранится только ссылка на фото, без размера файла.
INSERT INTO "user_diary_usage" ("user_id", "date", "entries", "photo_bytes")
SELECT "user_id", (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')::date, COUNT(*)::integer, 0
FROM "user_diary_entries"
WHERE "created_at" >= date_trunc('day', CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
GROUP BY "user_id";
