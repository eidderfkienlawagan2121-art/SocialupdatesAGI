CREATE TYPE "ReactionType" AS ENUM ('LIKE', 'HEART', 'HAHA', 'CRY');
ALTER TABLE "post_likes" ADD COLUMN "reaction" "ReactionType" NOT NULL DEFAULT 'LIKE';
