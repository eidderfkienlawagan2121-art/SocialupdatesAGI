import { visiblePost } from "@/lib/post-access";
import { NextResponse } from "next/server";
import { ApiError, readJson, withApi } from "@/lib/api";
import { logActivity } from "@/lib/audit";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/guards";
import { notifyAll } from "@/lib/notifications";
import { pinSchema, postInclude, toDTO } from "@/lib/posts";
import { assertSameOrigin, clientIp } from "@/lib/security";

type Ctx = { params: Promise<{ id: string }> };

// Pin or unpin an announcement. Developer and Admin can pin any announcement.
export const POST = withApi<Ctx>(async (req, ctx) => {
  assertSameOrigin(req);
  const user = await requirePermission("post:pin");
  const { id } = await ctx.params;
  const { pinned } = pinSchema.parse(await readJson(req));

  const post = await db.post.findFirst({ where: { id, deletedAt: null, status: "APPROVED", ...visiblePost(user) } });
  if (!post) throw new ApiError(404, "Post not found.");
  if (post.type !== "ANNOUNCEMENT") throw new ApiError(400, "Only announcements can be pinned.");

  const row = await db.post.update({
    where: { id },
    data: pinned ? { pinnedAt: new Date(), pinnedById: user.id } : { pinnedAt: null, pinnedById: null },
    include: postInclude,
  });
  await logActivity({
    actorId: user.id,
    action: pinned ? "post.pin" : "post.unpin",
    entityType: "post",
    entityId: id,
    ipAddress: clientIp(req),
  });
  if (pinned && !post.pinnedAt) {
    await notifyAll({ actorId: user.id, type: "ANNOUNCEMENT_PINNED", title: `Pinned: ${row.title}`, body: row.body, postId: row.id, departmentIds: row.departments.map((d) => d.departmentId) });
  }
  return NextResponse.json({ post: toDTO(row, user) });
});
