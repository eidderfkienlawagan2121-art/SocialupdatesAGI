import { NextResponse } from "next/server";
import { ApiError, withApi } from "@/lib/api";
import { logActivity } from "@/lib/audit";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/guards";
import { removeUploads, saveUploads, sniff } from "@/lib/media";
import { assertSameOrigin, clientIp } from "@/lib/security";

export const runtime = "nodejs";
const MAX_BYTES = 2 * 1024 * 1024;

// Everyone can change their own picture only: the user id comes from the session, never from the request.
async function setAvatar(req: Request, userId: string, avatarKey: string | null) {
  const old = await db.user.findUniqueOrThrow({ where: { id: userId }, select: { avatarKey: true } });
  await db.user.update({ where: { id: userId }, data: { avatarKey } });
  if (old.avatarKey) await removeUploads([old.avatarKey]);
  await logActivity({ actorId: userId, action: "profile.update", entityType: "user", entityId: userId, metadata: { avatar: avatarKey ? "changed" : "removed" }, ipAddress: clientIp(req) });
  return NextResponse.json({ ok: true });
}

export const POST = withApi(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 64 * 1024) throw new ApiError(413, "The picture can be up to 2 MB.");
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) throw new ApiError(400, "Choose a picture.");
  if (file.size > MAX_BYTES) throw new ApiError(413, "The picture can be up to 2 MB.");
  const info = sniff(Buffer.from(await file.arrayBuffer()));
  if (!info || info.kind !== "IMAGE") throw new ApiError(400, "Use a JPG, PNG, GIF or WebP picture.");
  const [saved] = await saveUploads([file]);
  return setAvatar(req, user.id, saved!.storageKey);
});

export const DELETE = withApi(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  return setAvatar(req, user.id, null);
});
