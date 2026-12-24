import { NextResponse } from "next/server";
import { ApiError, readJson, withApi } from "@/lib/api";
import { logActivity } from "@/lib/audit";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/guards";
import { removeUploads } from "@/lib/media";
import { can } from "@/lib/permissions";
import { notifyApprovers, onlyOwnDepartment } from "@/lib/post-access";
import { postInclude, toDTO, updatePostSchema } from "@/lib/posts";
import { assertSameOrigin, clientIp } from "@/lib/security";

type Ctx = { params: Promise<{ id: string }> };

async function loadPost(id: string) {
  const post = await db.post.findFirst({ where: { id, deletedAt: null }, include: { media: true, departments: true } });
  if (!post) throw new ApiError(404, "Post not found.");
  return post;
}

// Edit: Developer any post, Admin own posts only (decided by can() inside requirePermission).
export const PATCH = withApi<Ctx>(async (req, ctx) => {
  assertSameOrigin(req);
  const { id } = await ctx.params;
  const existing = await loadPost(id);
  const user = await requirePermission("post:edit", { ownerId: existing.authorId });

  const input = updatePostSchema.parse(await readJson(req));
  const title = input.title === undefined ? existing.title : input.title || null;
  if (existing.type !== "POST" && !title) {
    throw new ApiError(400, "Announcements and updates need a title.", { title: ["Add a title."] });
  }

  const row = await db.post.update({
    where: { id },
    data: {
      title,
      body: input.body,
      // An edit by someone who cannot approve goes back to the queue, unless only their own department sees it.
      ...(can(user, "post:approve") || onlyOwnDepartment(user, existing.departments.map((d) => d.departmentId)) ? {} : { status: "PENDING" as const, rejectReason: null, pinnedAt: null, pinnedById: null }),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.isImportant !== undefined && existing.type !== "POST" ? { isImportant: input.isImportant } : {}),
    },
    include: postInclude,
  });
  if (row.status === "PENDING" && existing.status !== "PENDING") await notifyApprovers(user.id, id, row.body);
  await logActivity({ actorId: user.id, action: "post.update", entityType: "post", entityId: id, ipAddress: clientIp(req) });
  return NextResponse.json({ post: toDTO(row, user) });
});

// Delete is a soft delete, so moderation keeps a trail. Uploaded files are removed from disk.
export const DELETE = withApi<Ctx>(async (req, ctx) => {
  assertSameOrigin(req);
  const { id } = await ctx.params;
  const existing = await loadPost(id);
  const user = await requirePermission("post:delete", { ownerId: existing.authorId });

  await db.post.update({ where: { id }, data: { deletedAt: new Date(), pinnedAt: null, pinnedById: null } });
  await removeUploads(existing.media.map((m) => m.storageKey));
  await logActivity({
    actorId: user.id,
    action: "post.delete",
    entityType: "post",
    entityId: id,
    metadata: { authorId: existing.authorId },
    ipAddress: clientIp(req),
  });
  return NextResponse.json({ ok: true });
});
