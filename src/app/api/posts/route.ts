import { NextResponse } from "next/server";
import { ApiError, withApi } from "@/lib/api";
import { logActivity } from "@/lib/audit";
import { requirePermission } from "@/lib/guards";
import { removeUploads, saveUploads } from "@/lib/media";
import { notifyAll } from "@/lib/notifications";
import { can } from "@/lib/permissions";
import { notifyApprovers } from "@/lib/post-access";
import { createPostSchema, listPosts, parseCategory, parseType, postInclude, toDTO } from "@/lib/posts";
import { db } from "@/lib/db";
import { assertSameOrigin, clientIp } from "@/lib/security";

const MAX_REQUEST_BYTES = 130 * 1024 * 1024;

// Feed pages for "Load more".
export const GET = withApi(async (req) => {
  const user = await requirePermission("post:view");
  const url = new URL(req.url);
  const result = await listPosts({
    user,
    category: parseCategory(url.searchParams.get("category")),
    type: parseType(url.searchParams.get("type")),
    departmentOnly: url.searchParams.get("scope") === "department",
    cursor: url.searchParams.get("cursor") ?? undefined,
    pinned: url.searchParams.get("excludePinned") === "1" ? "exclude" : "any",
  });
  return NextResponse.json(result);
});

// Create a post. Sent as multipart/form-data so photos and videos can be attached.
export const POST = withApi(async (req) => {
  assertSameOrigin(req);
  const user = await requirePermission("post:create");

  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_REQUEST_BYTES) throw new ApiError(413, "The upload is too large.");

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    throw new ApiError(400, "Invalid form data.");
  }

  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > 0 && !can(user, "media:upload")) {
    throw new ApiError(403, "You do not have permission to upload files.");
  }

  const text = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" && v !== "" ? v : undefined;
  };
  const input = createPostSchema.parse({
    type: text("type"),
    category: text("category"),
    title: text("title"),
    body: text("body") ?? "",
    isImportant: text("isImportant") === "true",
  });

  const canApprove = can(user, "post:approve");
  if (!canApprove && input.type !== "POST") throw new ApiError(403, "You can only submit regular posts.");

  const departmentId = Number(form.get("departmentId") || 0) || null;
  if (departmentId) {
    if (!can(user, "post:approve") && departmentId !== user.departmentId) throw new ApiError(403, "You can only post to your own department.");
    if (!(await db.department.findUnique({ where: { id: departmentId } }))) throw new ApiError(400, "Unknown department.");
  }

  // Posts to the author's own department publish right away. Posts for everyone still need approval.
  const needsApproval = !canApprove && !(departmentId && departmentId === user.departmentId);

  const category = input.category ?? (input.type === "POST" ? undefined : "GENERAL");
  const saved = await saveUploads(files);
  let row;
  try {
    row = await db.post.create({
      data: {
        authorId: user.id,
        departmentId,
        status: needsApproval ? "PENDING" : "APPROVED",
        type: input.type,
        category,
        title: input.title,
        body: input.body,
        isImportant: input.type === "POST" ? false : input.isImportant,
        media: { create: saved },
      },
      include: postInclude,
    });
  } catch (e) {
    await removeUploads(saved.map((s) => s.storageKey));
    throw e;
  }

  await logActivity({
    actorId: user.id,
    action: "post.create",
    entityType: "post",
    entityId: row.id,
    metadata: { type: row.type, category: row.category, files: saved.length },
    ipAddress: clientIp(req),
  });
  if (needsApproval) await notifyApprovers(user.id, row.id, row.body);
  // Plain posts do not notify anyone. Announcements and updates do; "important" ones are flagged as such.
  if (row.type !== "POST") {
    const label = row.type === "ANNOUNCEMENT" ? "New announcement" : "New update";
    await notifyAll({
      actorId: user.id,
      type: row.isImportant ? "IMPORTANT_UPDATE" : row.type === "ANNOUNCEMENT" ? "ANNOUNCEMENT_PUBLISHED" : "UPDATE_POSTED",
      title: row.isImportant ? `Important: ${row.title}` : `${label}: ${row.title}`,
      body: row.body,
      postId: row.id,
      departmentId: row.departmentId,
    });
  }
  return NextResponse.json({ post: toDTO(row, user) }, { status: 201 });
});
