-- DropIndex
DROP INDEX IF EXISTS "categories_name_key";

CREATE UNIQUE INDEX "categories_name_active_key"
ON "categories" ("name")
WHERE "deleted_at" IS NULL;
