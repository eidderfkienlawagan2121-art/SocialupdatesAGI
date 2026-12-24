import { visiblePost } from "@/lib/post-access";
import Link from "next/link";
import { notFound } from "next/navigation";
import PostCard from "@/components/feed/PostCard";
import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/guards";
import { postInclude, toDTO } from "@/lib/posts";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser();
  const { id } = await params;
  const row = await db.post.findFirst({ where: { id, deletedAt: null, ...visiblePost(user) }, include: postInclude });
  if (!row) notFound();
  // Opening the post clears its red dot.
  await db.seenItem.createMany({ data: [{ userId: user.id, itemId: row.id }], skipDuplicates: true });

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/home" className="text-sm text-emerald-700 hover:underline">← Back to feed</Link>
      <PostCard post={toDTO(row, user)} defaultShowComments />
    </div>
  );
}
