import { NextResponse } from "next/server";
import { ApiError, withApi } from "@/lib/api";
import { db } from "@/lib/db";
import { requirePermission, requireUser } from "@/lib/guards";
import { visiblePost } from "@/lib/post-access";

type Ctx = { params: Promise<{ id: string }> };

// Who reacted: only the post's author, Developers and Admins.
export const GET = withApi<Ctx>(async (_req, ctx) => {
  const viewer = await requireUser();
  const { id } = await ctx.params;
  const post = await db.post.findFirst({ where: { id, deletedAt: null, status: "APPROVED", ...visiblePost(viewer) }, select: { authorId: true } });
  if (!post) throw new ApiError(404, "Post not found.");
  await requirePermission("reaction:list", { ownerId: post.authorId });

  const rows = await db.postLike.findMany({
    where: { postId: id },
    select: { reaction: true, user: { select: { id: true, fullName: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reactors: rows.map((r) => ({ id: r.user.id, fullName: r.user.fullName, reaction: r.reaction })) });
});
