-- A post can now be visible to several departments.
CREATE TABLE "post_departments" (
    "postId" TEXT NOT NULL,
    "departmentId" INTEGER NOT NULL,
    CONSTRAINT "post_departments_pkey" PRIMARY KEY ("postId","departmentId")
);
CREATE INDEX "post_departments_departmentId_idx" ON "post_departments"("departmentId");
ALTER TABLE "post_departments" ADD CONSTRAINT "post_departments_postId_fkey" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "post_departments" ADD CONSTRAINT "post_departments_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Keep the audience of existing department posts before removing the old column.
INSERT INTO "post_departments" ("postId", "departmentId")
SELECT "id", "departmentId" FROM "posts" WHERE "departmentId" IS NOT NULL;

ALTER TABLE "posts" DROP CONSTRAINT "posts_departmentId_fkey";
DROP INDEX "posts_departmentId_idx";
ALTER TABLE "posts" DROP COLUMN "departmentId";
