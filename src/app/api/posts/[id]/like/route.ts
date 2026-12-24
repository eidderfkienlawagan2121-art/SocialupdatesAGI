import { visiblePost } from "@/lib/post-access";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, readJson, withApi } from "@/lib/api";
import { db } from "@/lib/db";
import { REACTIONS } from "@/lib/post-meta";
import { requireUser } from "@/lib/guards";
import { assertSameOrigin } from "@/lib/security";

type Ctx = { params: Promise<{ id: string }> };

// Set, change or remove a reaction. Any signed-in user can react, one like per person.
export const POST = withApi<Ctx>(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id: postId } = await ctx.params;
  const { reaction } = z.object({ reaction: z.enum(REACTIONS).nullable() }).parse(await readJson(req));

  const post = await db.post.findFirst({ where: { id: postId, deletedAt: null, status: "APPROVED", ...visiblePost(user) }, select: { id: true } });
  if (!post) throw new ApiError(404, "Post not found.");

  if (reaction) {
    // One reaction per person: choosing another one replaces it.
    await db.postLike.upsert({
      where: { postId_userId: { postId, userId: user.id } },
      create: { postId, userId: user.id, reaction },
      update: { reaction },
    });
  } else {
    await db.postLike.deleteMany({ where: { postId, userId: user.id } });
  }
  return NextResponse.json({ ok: true });
});
