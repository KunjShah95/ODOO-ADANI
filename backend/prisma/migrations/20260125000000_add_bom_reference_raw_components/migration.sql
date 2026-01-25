ALTER TABLE "boms" ADD COLUMN IF NOT EXISTS "reference" TEXT;
ALTER TABLE "boms" ADD COLUMN IF NOT EXISTS "rawComponents" JSONB;

WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt") AS rn
  FROM "boms"
)
UPDATE "boms" b
SET "reference" = 'BOM-' || LPAD(n.rn::text, 3, '0')
FROM numbered n
WHERE b.id = n.id AND (b."reference" IS NULL OR b."reference" = '');

ALTER TABLE "boms" ALTER COLUMN "reference" SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "boms_reference_key" ON "boms"("reference");
CREATE INDEX IF NOT EXISTS "boms_reference_idx" ON "boms"("reference");