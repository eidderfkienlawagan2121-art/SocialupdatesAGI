// PERMANENT. Deletes every account except the Demo Developer, with their posts, comments, likes and events.
//   npx tsx prisma/reset-accounts.ts --yes
import { PrismaClient } from "@prisma/client";
import { promises as fs } from "fs";
import path from "path";

const db = new PrismaClient();
const KEEP = "developer@atlanticgrains.com";

async function main() {
  if (!process.argv.includes("--yes")) throw new Error("Add --yes to confirm the deletion.");
  const keep = await db.user.findUnique({ where: { email: KEEP } });
  if (!keep) throw new Error(`${KEEP} not found. Nothing was deleted.`);

  const others = { not: keep.id };
  const media = await db.postMedia.findMany({ where: { post: { authorId: others } }, select: { storageKey: true } });

  const results = await db.$transaction([
    db.comment.deleteMany({ where: { authorId: others } }),
    db.event.deleteMany({ where: { createdById: others } }),
    db.post.deleteMany({ where: { authorId: others } }),
    db.seenItem.deleteMany({ where: { userId: others } }),
    db.user.deleteMany({ where: { id: others } }),
  ]);

  const dir = path.resolve(process.cwd(), process.env.UPLOAD_DIR ?? "./storage/uploads");
  await Promise.all(media.map((m) => fs.unlink(path.join(dir, m.storageKey)).catch(() => {})));
  console.log(`Deleted ${results[4].count} accounts and ${results[2].count} posts. Kept ${KEEP}.`);
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
